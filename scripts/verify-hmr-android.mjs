/**
 * Run after installing the debug app and androidTest APKs.
 * node scripts/verify-hmr-android.mjs <adb serial>
 * The fixture explicitly writes to a real Android view through na_dispatchBatch.
 * Timings include logcat delivery to the host, not display presentation time.
 */
import { spawn, execFileSync } from 'node:child_process';
import { createServer, get } from 'node:http';
import { once } from 'node:events';
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { homedir } from 'node:os';
import { createInterface } from 'node:readline';
import { setTimeout as sleep } from 'node:timers/promises';
import { DevServer } from '../packages/cli/dist/dev.js';

const serial = process.argv[2];
if (!serial) throw Error('Pass one adb serial');
const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT || join(homedir(), 'SDK/android');
const binary = join(sdk, 'platform-tools', process.platform === 'win32' ? 'adb.exe' : 'adb');
const adb = existsSync(binary) ? binary : 'adb';
const args = ['-s', serial];
const run = (...cmd) => execFileSync(adb, [...args, ...cmd], { encoding: 'utf8', timeout: 15000 }).trim();
const model = run('shell', 'getprop', 'ro.product.model');
const android = run('shell', 'getprop', 'ro.build.version.release');
const dir = mkdtempSync(resolve('dist/hmr-android-'));
mkdirSync(join(dir, 'src'));
const src = join(dir, 'src/counter.ts');
const config = join(dir, 'tsconfig.json');
writeFileSync(config, JSON.stringify({
  compilerOptions: {
    module: 'ES2022', target: 'ES2022', moduleResolution: 'bundler', types: [],
    skipLibCheck: true, rootDir: 'src', outDir: 'out', tsBuildInfoFile: '../' + basename(dir) + '.tsbuildinfo',
  },
  files: ['src/counter.ts'],
}));

function save(version, node) {
  // Each new instance starts empty. Only the first instance seeds the signal.
  writeFileSync(src, `
import { Component, signal } from '@angular/core';
declare function na_dispatchBatch(batch: string): unknown;
@Component({ selector: 'hmr-counter', template: '{{ count() }}' })
class Counter {
  count = signal(0);
  snapshot() { return { count: this.count() }; }
  restore(s: { count: number }) {
    if (s.count !== 37) throw Error('lost counter state');
    this.count.set(s.count);
    this.render();
  }
  render() {
    if (this.count() !== 37) throw Error('invalid state');
    na_dispatchBatch(JSON.stringify({
      protocolVersion: 1, frameId: ${10000 + version}, timestampMs: 0,
      commands: [{ kind: 'SetTextContent', id: ${node}, text: 'H${version}' }]
    }));
  }
}
export function bootstrap() {
  const counter = new Counter();
  if (${version === 1}) { counter.count.set(37); counter.render(); }
  return counter;
}
`);
}

save(0, 0);
const dev = new DevServer({
  port: 0, entry: join(dir, 'out/counter.js'), aotTsconfig: config, watchPaths: [src],
  outfile: join(dir, 'out/web.js'), nativeOutfile: join(dir, 'out/native.js'),
});
let stream, paused = false, port, logs, test, node, failure;
const draws = new Map();
const cursors = [];
// Disconnect only this subscriber. Hold its next request until the missed save is committed.
const proxy = createServer(async (req, res) => {
  if (req.url === '/hmr') {
    cursors.push(req.headers['last-event-id']);
    stream = res;
    while (paused && !res.destroyed) await sleep(20);
    if (res.destroyed) return;
  }
  const upstream = get({
    hostname: '127.0.0.1', port: dev.getPort(), path: req.url, headers: req.headers,
  }, response => {
    res.writeHead(response.statusCode, response.headers);
    response.pipe(res);
  });
  upstream.on('error', () => res.destroy());
  res.on('close', () => upstream.destroy());
});
async function waitFor(check, label) {
  const until = Date.now() + 30000;
  while (!check()) {
    if (failure) throw Error(failure);
    if (Date.now() > until) throw Error('Timed out waiting for ' + label);
    await sleep(15);
  }
}
try {
  await dev.start();
  proxy.listen(0, '127.0.0.1');
  await once(proxy, 'listening');
  const localPort = proxy.address().port;
  port = Number(run('reverse', 'tcp:0', 'tcp:' + localPort));
  if (!port) throw Error('adb reverse did not allocate a port');
  logs = spawn(adb, [...args, 'logcat', '-T', '1', '-v', 'raw', 'AngHmrProbe:I', 'AngNativeHmr:I', '*:S']);
  const lines = createInterface({ input: logs.stdout });
  let collecting = false;
  lines.on('line', line => {
    if (!collecting) return;
    console.log(line);
    const id = /^node=(\d+)/.exec(line);
    if (id) node = Number(id[1]);
    const draw = /^draw=H(\d+)/.exec(line);
    if (draw) draws.set(Number(draw[1]), performance.now());
  });
  // Ignore any old lines returned by logcat -T 1.
  await sleep(300);
  collecting = true;
  test = spawn(adb, [...args, 'shell', 'am', 'instrument', '-w', '-e', 'class',
    'com.angnative.app.LiveHmrTest', '-e', 'hmrBaseUrl', 'http://127.0.0.1:' + port,
    'com.angnative.app.test/androidx.test.runner.AndroidJUnitRunner']);
  let output = '';
  for (const pipe of [test.stdout, test.stderr]) pipe.on('data', data => { output += data; });
  let done = false;
  test.on('close', () => {
    done = true;
    if (!output.includes('OK (1 test)')) failure = output || 'instrumentation failed';
  });
  await waitFor(() => node && stream && dev.getNotificationStatus().connected, 'Android HMR subscriber');
  const appPid = run('shell', 'pidof', 'com.angnative.app');
  const timings = [];
  let replayMs;
  for (let v = 1; v <= 12; v++) {
    if (v === 12) {
      paused = true;
      stream.destroy();
      await waitFor(() => !dev.getNotificationStatus().connected, 'subscriber disconnect');
    }
    const start = performance.now();
    save(v, node);
    await waitFor(() => dev.getHmrVersion() >= v, 'compile ' + v);
    paused = false;
    await waitFor(() => draws.has(v), 'draw ' + v);
    const ms = Math.round(draws.get(v) - start);
    console.log('save-to-draw-log', v, ms, 'ms');
    if (v > 1 && v < 12) timings.push(ms);
    if (v === 12) replayMs = ms;
    if (v === 11 && run('shell', 'pidof', 'com.angnative.app') !== appPid) throw Error('App restarted');
  }
  await waitFor(() => done, 'instrumentation result');
  if (failure) throw Error(failure);
  if (cursors.at(-1) !== '11') throw Error('Expected replay cursor 11');
  const result = {
    capturedAt: new Date().toISOString(), model, android,
    metric: 'Host save to receipt of Android OnDraw log, milliseconds',
    timings, replayMs, cursors, appPid, output, passed: timings.every(ms => ms < 1000),
  };
  writeFileSync(join(dir, 'result.json'), JSON.stringify(result, null, 2));
  console.log(dir, result);
  if (!result.passed) process.exitCode = 1;
} finally {
  paused = false;
  logs?.kill();
  test?.kill();
  proxy.close();
  proxy.closeAllConnections();
  try {
    if (port) run('reverse', '--remove', 'tcp:' + port);
  } finally {
    await dev.stop();
  }
}
