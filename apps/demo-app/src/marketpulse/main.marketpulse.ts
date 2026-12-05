/**
 * MarketPulse AOT crypto dashboard — Angular Signals +
 * an RxJS quote stream + the `na-candlestick` contract element.
 *
 * BTC/USD data comes only from the Android host's Coinbase Exchange WebSocket
 * `matches` stream. Kotlin builds 30-minute OHLC bars from executed match
 * prices and sizes; this component never fetches a REST market endpoint and
 * never fabricates history or volume. A real RxJS `interval` asks the host
 * (through the async HttpClient/fetch shim) for the latest socket-derived
 * quote every 30s; the status reports live/last-good honestly and makes no
 * real-time guarantee.
 */
import {
  animate,
  keyframes,
  state,
  style,
  transition,
  trigger,
} from '@angular/animations';
import { HttpClient, provideHttpClient } from '@angular/common/http';
import {
  ChangeDetectorRef,
  Component,
  computed,
  OnDestroy,
  OnInit,
  provideZonelessChangeDetection,
  signal,
  type ApplicationRef,
} from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import {
  NaCandlestickComponent,
  NaButtonComponent,
  NaTextComponent,
  NaViewComponent,
} from '@angnative/common';
import { provideNativeAngular, provideNativeAnimations } from '@angnative/platform';
import { interval, Subject, type Subscription } from 'rxjs';

interface QuoteBar {
  t: number;
  o: number;
  h: number;
  l: number;
  c: number;
  v: number;
}

interface QuotePayload {
  symbol: string;
  feed: string;
  fetchedAt: string;
  bars: QuoteBar[];
  fresh?: boolean;
  streamState?: string;
  error?: string;
}

function priceLabel(value: number | undefined): string {
  if (value === undefined || !Number.isFinite(value)) return '—';
  return '$' + value.toFixed(2).replace(/\B(?=(\d{3})+\.)/g, ',');
}

const EMPTY_QUOTE_JSON =
  '{"symbol":"","feed":"Coinbase Exchange WebSocket · matches · 30m bars from executed matches · volume from match sizes","fetchedAt":"","fresh":false,"streamState":"connecting","bars":[]}';

@Component({
  selector: 'market-pulse-app',
  standalone: true,
  imports: [NaViewComponent, NaTextComponent, NaButtonComponent, NaCandlestickComponent],
  animations: [
    trigger('flash', [
      state('idle', style({ opacity: 1 })),
      state('flash', style({ opacity: 0.55 })),
      transition('idle => flash', [
        animate(
          '100ms',
          keyframes([
            style({ opacity: 1, offset: 0 }),
            style({ opacity: 0.5, offset: 0.5 }),
            style({ opacity: 0.55, offset: 1 }),
          ]),
        ),
      ]),
    ]),
  ],
  template: `
    <na-view [style.width]="viewport().width + 'px'" [style.flexDirection]="'column'" [style.gap]="'14px'">
      <na-view
        [style.flexDirection]="'column'"
        [style.padding]="'18px'"
        [style.gap]="'4px'"
        [style.borderRadius]="'18px'"
        [style.backgroundColor]="'#163B32'"
      >
        <na-text fontSize="12px" fontWeight="bold" color="#A9D7C4" [style.minHeight]="textHeight(12)"
          [text]="'MARKETPULSE  ·  SPOT MARKETS'"></na-text>
        <na-text fontSize="17px" fontWeight="bold" color="#FFFFFF" [style.minHeight]="textHeight(17)"
          [text]="'Bitcoin · BTC/USD'"></na-text>
        <na-view [@flash]="flashState()" (@flash.done)="onFlashDone()">
          <na-text [style.fontSize]="priceSize() + 'px'" fontWeight="bold" color="#FFFFFF"
            [style.width]="(viewport().width - 36) + 'px'"
            [style.minHeight]="textHeight(priceSize())" [text]="lastPrice()"></na-text>
        </na-view>
        <na-text fontSize="13px" fontWeight="bold" color="#D9F1E5" [style.minHeight]="textHeight(13)"
          [attr.aria-live]="'polite'" [text]="connectionLabel()"></na-text>
      </na-view>

      <na-view [style.flexDirection]="wide() ? 'row' : 'column'" [style.alignItems]="'stretch'"
        [style.gap]="'14px'">
        <na-view [style.width]="chartWidth() + 'px'" [style.minWidth]="'0px'"
          [style.flexShrink]="'1'" [style.flexDirection]="'column'"
          [style.padding]="'14px'" [style.gap]="'6px'"
          [style.borderRadius]="'16px'" [style.backgroundColor]="'#FFFFFF'">
          <na-text fontSize="17px" fontWeight="bold" color="#172E27"
            [style.minHeight]="textHeight(17)" [text]="'Price chart'"></na-text>
          <na-text fontSize="13px" color="#4E655D" [style.minHeight]="textHeight(13)"
            [text]="chartLabel()"></na-text>
          <na-candlestick [attr.bars]="quoteJson()" [style.width]="(chartWidth() - 28) + 'px'"
            [style.height]="chartHeight()" [style.flexShrink]="'0'"></na-candlestick>
          <na-view [style.flexDirection]="'row'" [style.justifyContent]="'space-between'">
            <na-text fontSize="12px" color="#4E655D" [style.minHeight]="textHeight(12)"
              [text]="sampleActive() ? 'Sample data · simulated' : 'Coinbase Exchange · 30m'"></na-text>
          </na-view>
        </na-view>

        <na-view [style.width]="detailWidth() + 'px'" [style.minWidth]="'0px'"
          [style.flexShrink]="'1'" [style.flexDirection]="'column'" [style.gap]="'10px'">
          <na-view [style.flexDirection]="largeText() ? 'column' : 'row'" [style.gap]="'8px'">
            <na-button data-action="refresh" (click)="onRefreshClick()" text="Refresh live"
              [style.width]="actionWidth() + 'px'"
              [style.minHeight]="buttonHeight()" [style.fontSize]="'14px'"
              [style.backgroundColor]="'#17604D'" [style.borderRadius]="'12px'"></na-button>
            <na-button data-action="demo-bars" (click)="onDemoBarsClick()" text="Sample data"
              [style.width]="actionWidth() + 'px'"
              [style.minHeight]="buttonHeight()" [style.fontSize]="'14px'" [style.color]="'#21453A'"
              [style.backgroundColor]="'#DCECE4'" [style.borderRadius]="'12px'"></na-button>
          </na-view>
          <na-view [style.flexDirection]="'column'" [style.padding]="'14px'" [style.gap]="'8px'"
            [style.borderRadius]="'16px'" [style.backgroundColor]="'#FFFFFF'">
            <na-view [style.flexDirection]="'column'" [style.gap]="'2px'">
              <na-text fontSize="17px" fontWeight="bold" color="#172E27"
                [style.minHeight]="textHeight(17)" [text]="'Session overview'"></na-text>
              <na-text fontSize="12px" color="#60766D" [style.minHeight]="textHeight(12)"
                [text]="'Observed since this session began · not 24h data'"></na-text>
            </na-view>
            @for (row of overviewRows(); track $index) {
              <na-view [style.flexDirection]="largeText() ? 'column' : 'row'" [style.gap]="'8px'">
                @for (metric of row; track metric.key) {
                  <na-view [style.flexDirection]="'column'" [style.width]="metricWidth() + 'px'"
                    [style.padding]="'8px'"
                    [style.borderRadius]="'10px'" [style.backgroundColor]="'#F1F6F3'">
                    <na-text fontSize="12px" color="#4E655D" [style.minHeight]="textHeight(12)"
                      [text]="metric.label"></na-text>
                    <na-text fontSize="15px" fontWeight="bold" [style.color]="metric.color"
                      [style.minHeight]="textHeight(15)" [text]="metric.value"></na-text>
                  </na-view>
                }
              </na-view>
            }
          </na-view>
        </na-view>
      </na-view>
    </na-view>
  `,
})
export class MarketPulseAppComponent implements OnInit, OnDestroy {
  readonly viewport = signal({ width: 360, height: 720, fontScale: 1 });
  private readonly liveQuote = signal<QuotePayload | null>(null);
  private readonly sampleQuote = signal<QuotePayload | null>(null);
  private readonly quote = computed(() => this.sampleQuote() ?? this.liveQuote());
  private readonly refreshFailed = signal(false);
  readonly status = signal('Waiting for Coinbase Exchange');
  readonly flashState = signal('idle');
  readonly streamEvents = signal(0);
  readonly wide = computed(() => this.viewport().width >= 640 && !this.largeText());
  readonly largeText = computed(() => this.viewport().fontScale > 1.25);
  readonly priceSize = computed(() => {
    const { width, fontScale } = this.viewport();
    return Math.max(18, Math.min(34, Math.floor((width - 36) / (7 * fontScale))));
  });
  readonly chartWidth = computed(() => this.wide() ? Math.floor((this.viewport().width - 14) * 0.57) : this.viewport().width);
  readonly detailWidth = computed(() => this.wide() ? this.viewport().width - 14 - this.chartWidth() : this.viewport().width);
  readonly metricWidth = computed(() => this.largeText() ? this.detailWidth() - 28 : (this.detailWidth() - 36) / 2);
  readonly actionWidth = computed(() => this.largeText() ? this.detailWidth() : (this.detailWidth() - 8) / 2);
  readonly chartHeight = computed(() => {
    const target = this.chartWidth() * 0.70;
    return Math.round(Math.min(320, Math.max(160, Math.min(target, this.viewport().height * 0.54)))) + 'px';
  });
  readonly latestBar = computed(() => this.quote()?.bars.at(-1));
  readonly barCount = computed(() => this.quote()?.bars.length ?? 0);
  readonly lastPrice = computed(() => priceLabel(this.latestBar()?.c));
  readonly sampleActive = computed(() => this.sampleQuote() !== null);
  readonly chartLabel = computed(() => {
    const count = this.barCount();
    return count === 0 ? '30 min candles' : `30 min candles · ${count} ${count === 1 ? 'bar' : 'bars'}`;
  });
  readonly connectionLabel = computed(() => {
    if (this.sampleActive()) return 'Sample data · simulated prices';
    const quote = this.liveQuote();
    if (quote?.error || this.refreshFailed()) return this.barCount() ? 'Feed unavailable · last quote' : 'Feed unavailable';
    if (quote?.fresh === true && this.barCount()) return 'Live feed';
    return this.barCount() ? 'Reconnecting · last quote' : 'Waiting for market data';
  });
  readonly overviewRows = computed(() => {
    const bars = this.quote()?.bars ?? [];
    const first = bars[0];
    const latest = bars.at(-1);
    const high = bars.length ? Math.max(...bars.map((bar) => bar.h)) : undefined;
    const low = bars.length ? Math.min(...bars.map((bar) => bar.l)) : undefined;
    const volumeMilliBtc = bars.reduce((sum, bar) => sum + (Number.isFinite(bar.v) ? bar.v : 0), 0);
    const move = first && latest ? latest.c - first.o : undefined;
    const movePercent = first && latest && first.o > 0 ? (move! / first.o) * 100 : undefined;
    const moveValue = move === undefined
      ? '—'
      : `${move >= 0 ? '+' : '−'}${priceLabel(Math.abs(move))}`;
    const moveLabel = movePercent === undefined
      ? 'Observed move'
      : `Observed move · ${movePercent >= 0 ? '+' : ''}${movePercent.toFixed(2)}%`;
    const moveColor = move === undefined ? '#172E27' : move >= 0 ? '#17604D' : '#B53A35';
    return [
      [
        { key: 'move', label: moveLabel, value: moveValue, color: moveColor },
        { key: 'high', label: 'Session high', value: priceLabel(high), color: '#172E27' },
      ],
      [
        { key: 'low', label: 'Session low', value: priceLabel(low), color: '#172E27' },
        { key: 'volume', label: 'Matched volume', value: volumeMilliBtc > 0 ? `${(volumeMilliBtc / 1000).toFixed(3)} BTC` : '—', color: '#172E27' },
      ],
    ];
  });
  readonly quoteJson = computed(() => {
    const quote = this.quote();
    return quote ? JSON.stringify(quote) : EMPTY_QUOTE_JSON;
  });

  setViewport(width: number, height: number, fontScale: number): void {
    this.viewport.set({ width, height, fontScale });
    this.flush();
  }

  textHeight(fontSize: number): string {
    return Math.ceil(fontSize * this.viewport().fontScale * 1.35 + 4) + 'px';
  }

  buttonHeight(): string {
    return Math.max(48, Math.ceil(20 * this.viewport().fontScale + 18)) + 'px';
  }

  events: string[] = [];

  /** RxJS stream: initial fetch, real 30s refresh, socket push and fixture. */
  private readonly quoteInput$ = new Subject<string>();
  private readonly streamSubscription: Subscription;
  private readonly pollSubscription: Subscription;
  // HttpClient returns Angular's nested RxJS 7 Subscription while this bundle
  // imports the workspace RxJS 6; keep only the structural part we use.
  private refreshSubscription: { unsubscribe(): void } | null = null;
  private refreshInFlight = false;
  private static readonly REFRESH_INTERVAL_MS = 30_000;

  constructor(
    private readonly http: HttpClient,
    private readonly cdr: ChangeDetectorRef,
  ) {
    this.streamSubscription = this.quoteInput$.subscribe({
      next: (json) => {
        try {
          const quote = JSON.parse(json) as QuotePayload;
          if (!quote || !Array.isArray(quote.bars)) throw new Error('invalid quote payload');
          this.streamEvents.update((count) => count + 1);
          this.applyQuote(quote);
        } catch (err) {
          this.fail(String((err as { message?: string })?.message ?? err));
        }
      },
      error: (err: unknown) => this.fail(String((err as { message?: string })?.message ?? err)),
    });
    // Real RxJS interval (host-backed timer via na_timerSchedule). It does not
    // fetch market data itself; it asks the host for the latest socket payload.
    this.pollSubscription = interval(MarketPulseAppComponent.REFRESH_INTERVAL_MS).subscribe(() =>
      this.refreshQuote(),
    );
  }

  ngOnInit(): void {
    // Keep the initial fetch; it is served by the async fetch shim from the
    // host's socket-derived quote, not by a REST market endpoint.
    this.refreshQuote();
    this.flush();
  }

  ngOnDestroy(): void {
    this.pollSubscription.unsubscribe();
    this.refreshSubscription?.unsubscribe();
    this.streamSubscription.unsubscribe();
  }

  /** Push a normalized JSON payload into the RxJS stream. */
  pushQuote(json: string): void {
    this.quoteInput$.next(json);
  }

  /**
   * One in-flight HttpClient request at a time. The request is routed through
   * the async fetch shim to the host's cached Coinbase WebSocket payload.
   */
  refreshQuote(): void {
    if (this.refreshInFlight) return;
    this.refreshInFlight = true;
    this.refreshSubscription?.unsubscribe();
    this.refreshSubscription = this.http.get<QuotePayload>('/marketpulse/quote').subscribe({
      next: (body) => {
        this.refreshInFlight = false;
        this.quoteInput$.next(JSON.stringify(body));
      },
      error: (err: unknown) => {
        this.refreshInFlight = false;
        this.fail(String((err as { message?: string })?.message ?? err));
      },
    });
  }

  applyQuote(quote: QuotePayload): void {
    this.liveQuote.set(quote);
    this.refreshFailed.set(false);
    const count = quote.bars.length;
    const feed = quote.feed || 'public OHLC feed';
    const state = quote.streamState || 'connecting';
    const hasStreamMeta = quote.fresh !== undefined || quote.streamState !== undefined;
    let status: string;
    if (quote.error) {
      status = `feed unavailable: ${quote.error} · ${count} last-good 30m bars · ${state} · ${feed}`;
    } else if (!hasStreamMeta) {
      // Deterministic fixture path (no socket metadata): keep the legacy shape.
      status = `${quote.symbol} · ${count} bars · ${feed}`;
    } else {
      const mode = quote.fresh === true ? 'live' : count > 0 ? 'last-good' : 'waiting';
      status =
        `${quote.symbol} · ${count} 30m match-derived bars · ${mode} · ${state} · ${feed}` +
        ' · not guaranteed real-time';
    }
    this.status.set(status);
    this.flush();
  }

  fail(reason: string): void {
    // Keep the last good payload visible; never fabricate market data.
    this.refreshFailed.set(true);
    this.status.set(`feed unavailable: ${reason} · last-good data kept`);
    this.flush();
  }

  onRefreshClick(): void {
    this.sampleQuote.set(null);
    this.refreshQuote();
    this.flush();
  }

  /** Explicit demo path: deterministic BTC-like bars, clearly labelled as not live. */
  onDemoBarsClick(): void {
    const bucketNow = Math.floor(Date.now() / 1_800_000) * 1_800_000;
    const bars = Array.from({ length: 32 }, (_, i) => ({
      t: bucketNow - (31 - i) * 1_800_000,
      o: 60_000 + i * 25,
      h: 60_150 + i * 25 + (i % 3) * 40,
      l: 59_850 + i * 25 - (i % 2) * 30,
      c: 60_075 + i * 25 + (i % 4) * 15,
      v: 110 + (i % 7) * 37,
    }));
    this.sampleQuote.set({
      symbol: 'BTC/USD',
      feed: 'deterministic BTC/USD fixture (not live)',
      fetchedAt: '2026-11-25T00:00:00Z',
      bars,
    });
    this.flush();
  }

  onFlashDone(): void {
    this.events.push('done');
  }

  setState(value: string): void {
    this.flashState.set(value);
    this.flush();
  }

  flush(): void {
    this.cdr.detectChanges();
  }
}

declare global {
  // eslint-disable-next-line no-var
  var __marketPulseError: string | undefined;
  // eslint-disable-next-line no-var
  var __marketPulseApplyQuote: ((json: string) => void) | undefined;
  // eslint-disable-next-line no-var
  var __marketPulseQuote: (() => string) | undefined;
  // eslint-disable-next-line no-var
  var __marketPulseStatus: (() => string) | undefined;
  // eslint-disable-next-line no-var
  var __marketPulseSetViewport: ((width: number, height: number, fontScale: number) => void) | undefined;
  // eslint-disable-next-line no-var
  var __marketPulseStreamEvents: (() => number) | undefined;
  // eslint-disable-next-line no-var
  var __setMarketPulseAnimationState: ((state: string) => void) | undefined;
  // eslint-disable-next-line no-var
  var __marketPulseAnimationEvents: (() => string[]) | undefined;
}

bootstrapApplication(MarketPulseAppComponent, {
  providers: [
    provideZonelessChangeDetection(),
    provideNativeAngular(),
    provideNativeAnimations(),
    provideHttpClient(),
  ],
})
  .then((ref: ApplicationRef) => {
    const app = ref.components[0]!.instance as MarketPulseAppComponent;
    globalThis.__marketPulseApplyQuote = (json: string) => app.pushQuote(json);
    globalThis.__marketPulseQuote = () => app.quoteJson();
    globalThis.__marketPulseStatus = () => app.status();
    globalThis.__marketPulseSetViewport = (width, height, fontScale) => app.setViewport(width, height, fontScale);
    globalThis.__marketPulseStreamEvents = () => app.streamEvents();
    globalThis.__setMarketPulseAnimationState = (value: string) => app.setState(value);
    globalThis.__marketPulseAnimationEvents = () => app.events.slice();
  })
  .catch((err: unknown) => {
    const error = err as { message?: string; stack?: string };
    globalThis.__marketPulseError = String(error.stack ?? error.message ?? err);
  });
