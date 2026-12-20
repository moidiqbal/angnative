//! Desktop host for Market Pulse HTTP requests and JavaScript timers.

use angnative_runtime_bridge::RuntimeBridge;
use serde::Deserialize;
use serde_json::{json, Value};
use std::collections::{BTreeMap, HashMap};
#[cfg(not(target_os = "ios"))]
use std::process::Command;
use std::sync::mpsc::{self, Receiver, Sender};
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};

#[derive(Deserialize)]
#[serde(tag = "kind", rename_all = "camelCase")]
enum Task {
    Fetch {
        id: u64,
        request: String,
    },
    TimerSchedule {
        id: u64,
        #[serde(rename = "delayMs")]
        delay_ms: u64,
        interval: bool,
        generation: u64,
    },
    TimerCancel {
        id: u64,
        generation: u64,
    },
    #[serde(other)]
    Unknown,
}

struct Timer {
    deadline: Instant,
    delay: Duration,
    interval: bool,
    generation: u64,
}

struct FetchResult {
    id: u64,
    status: u16,
    body: String,
}

pub(crate) struct HostTasks {
    timers: HashMap<u64, Timer>,
    sender: Sender<FetchResult>,
    receiver: Receiver<FetchResult>,
}

impl HostTasks {
    pub(crate) fn new() -> Self {
        let (sender, receiver) = mpsc::channel();
        Self {
            timers: HashMap::new(),
            sender,
            receiver,
        }
    }

    pub(crate) fn tick(&mut self, runtime: &mut RuntimeBridge) -> Result<(), String> {
        let tasks: Vec<Task> = serde_json::from_str(&runtime.take_host_tasks())
            .map_err(|error| format!("Invalid desktop host task: {error}"))?;
        let now = Instant::now();
        for task in tasks {
            match task {
                Task::Fetch { id, request } => {
                    let sender = self.sender.clone();
                    std::thread::spawn(move || {
                        let (status, body) = match fetch(&request) {
                            Ok(body) => (200, body),
                            Err(error) => {
                                eprintln!("Market Pulse request failed: {error}");
                                (502, json!({"error": error}).to_string())
                            }
                        };
                        let _ = sender.send(FetchResult { id, status, body });
                    });
                }
                Task::TimerSchedule {
                    id,
                    delay_ms,
                    interval,
                    generation,
                } => {
                    let delay = Duration::from_millis(delay_ms.clamp(1, i32::MAX as u64));
                    self.timers.insert(
                        id,
                        Timer {
                            deadline: now + delay,
                            delay,
                            interval,
                            generation,
                        },
                    );
                }
                Task::TimerCancel { id, generation } => {
                    if self
                        .timers
                        .get(&id)
                        .is_some_and(|timer| timer.generation == generation)
                    {
                        self.timers.remove(&id);
                    }
                }
                Task::Unknown => {}
            }
        }
        let mut due = Vec::new();
        self.timers.retain(|id, timer| {
            if timer.deadline > now {
                return true;
            }
            due.push((*id, timer.generation));
            timer.deadline = now + timer.delay;
            timer.interval
        });
        for (id, generation) in due {
            runtime
                .load_script(&format!("na_onTimerTick({id}, {generation}); 0;"))
                .map_err(|error| error.to_string())?;
        }
        for response in self.receiver.try_iter() {
            runtime
                .load_script(&format!(
                    "na_onFetchResult({}, {}, {}, {}); 0;",
                    response.id,
                    response.status,
                    json!(response.body),
                    json!(r#"{"content-type":"application/json"}"#),
                ))
                .map_err(|error| error.to_string())?;
        }
        Ok(())
    }
}

fn fetch(request: &str) -> Result<String, String> {
    let request: Value = serde_json::from_str(request).map_err(|error| error.to_string())?;
    let url = request["url"]
        .as_str()
        .ok_or("Market Pulse request has no URL")?;
    let url = url.strip_prefix("http://localhost").unwrap_or(url);
    if url == "/marketpulse/quote" {
        let ticker: Value = coinbase("ticker")?;
        let price = ticker["price"]
            .as_str()
            .and_then(|value| value.parse::<f64>().ok())
            .filter(|price| price.is_finite() && *price > 0.0)
            .ok_or("Coinbase ticker returned no price")?;
        let timestamp = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map_err(|e| e.to_string())?;
        return Ok(json!({
            "symbol": "BTC/USD", "feed": "Coinbase Exchange ticker (polled)",
            "fresh": true, "streamState": "polling",
            "bars": [{"t": timestamp.as_millis() as u64, "o": price, "h": price, "l": price, "c": price, "v": 0}]
        }).to_string());
    }
    let timeframe = url
        .strip_prefix("/marketpulse/history?timeframe=")
        .ok_or("Unsupported Market Pulse request")?;
    historical(timeframe)
}

#[cfg(target_os = "ios")]
fn coinbase<T: serde::de::DeserializeOwned>(resource: &str) -> Result<T, String> {
    let agent = ureq::AgentBuilder::new()
        .timeout_connect(Duration::from_secs(5))
        .timeout(Duration::from_secs(12))
        .user_agent("angnative-marketpulse/1")
        .build();
    let body = agent
        .get(&format!("https://api.exchange.coinbase.com/products/BTC-USD/{resource}"))
        .call()
        .map_err(|error| error.to_string())?
        .into_string()
        .map_err(|error| error.to_string())?;
    serde_json::from_str(&body).map_err(|error| error.to_string())
}

#[cfg(not(target_os = "ios"))]
fn coinbase<T: serde::de::DeserializeOwned>(resource: &str) -> Result<T, String> {
    let response = Command::new("curl")
        .args([
            "--disable",
            "--fail",
            "--silent",
            "--show-error",
            "--connect-timeout",
            "5",
            "--max-time",
            "12",
            "--user-agent",
            "angnative-marketpulse/1",
        ])
        .arg(format!(
            "https://api.exchange.coinbase.com/products/BTC-USD/{resource}"
        ))
        .output()
        .map_err(|error| format!("Could not start curl: {error}"))?;
    if !response.status.success() {
        return Err(String::from_utf8_lossy(&response.stderr).trim().to_owned());
    }
    serde_json::from_slice(&response.stdout).map_err(|error| error.to_string())
}

fn historical(timeframe: &str) -> Result<String, String> {
    let (duration, source) = match timeframe {
        "1m" => (60, 60),
        "5m" => (300, 300),
        "15m" => (900, 900),
        "30m" => (1800, 900),
        "1h" => (3600, 3600),
        "6h" => (21600, 21600),
        "12h" => (43200, 21600),
        "1d" => (86400, 86400),
        "1w" => (604800, 86400),
        _ => return Err(format!("Unknown chart timeframe: {timeframe}")),
    };
    let mut candles: Vec<[f64; 6]> = coinbase(&format!("candles?granularity={source}"))?;
    candles.sort_by(|a, b| a[0].total_cmp(&b[0]));
    let mut buckets = BTreeMap::<i64, [f64; 5]>::new();
    // Epoch Thursday plus three days aligns weekly bars to Monday UTC.
    let offset = if timeframe == "1w" { 3 * 86400 } else { 0 };
    for [time, low, high, open, close, volume] in candles {
        let timestamp = (time as i64 + offset).div_euclid(duration) * duration - offset;
        let bar = buckets
            .entry(timestamp)
            .or_insert([open, high, low, close, 0.0]);
        bar[1] = bar[1].max(high);
        bar[2] = bar[2].min(low);
        bar[3] = close;
        bar[4] += volume;
    }
    if buckets.is_empty() {
        return Err("Coinbase returned no historical candles".into());
    }
    let mut bars: Vec<_> = buckets.into_iter().rev().take(10).map(|(time, [o,h,l,c,v])| {
        json!({"t": time * 1000, "o": o, "h": h, "l": l, "c": c, "v": (v * 1000.0).round()})
    }).collect();
    bars.reverse();
    Ok(json!({
        "symbol": "BTC/USD", "timeframe": timeframe,
        "feed": "Coinbase Exchange historical candles", "historical": true, "bars": bars
    })
    .to_string())
}
