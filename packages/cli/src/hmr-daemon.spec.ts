import { expect, it } from 'vitest';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { HmrDaemon } from './hmr-daemon.js';

it('publishes manual reloads and compiler restarts over the same SSE connection', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'hmr daemon '));
  const entry = join(dir, 'entry.js');
  const pidFile = join(dir, 'daemon.pid');
  let fail = false;
  let builds = 0;
  const daemon = new HmrDaemon({
    entry, pidFile, port: 0, daemonPort: 0, watchPaths: [],
    outfile: join(dir, 'web.js'),
    nativeOutfile: join(dir, 'native.js'),
    compileHook: async () => {
      if (fail) throw new Error('broken input');
      writeFileSync(entry, `export const bootstrap = () => "build-${++builds}";`);
    },
  });
  const controller = new AbortController();
  try {
    await daemon.start();
    const devControl = `http://127.0.0.1:${daemon.getControlPort()}`;
    const api = devControl + '/api';
    const dev = `http://127.0.0.1:${daemon.getStatus()!.port}`;
    const post = (path: string) => fetch(api + path, { method: 'POST' });
    const status = await (await fetch(api + '/status')).json();
    expect(status).toEqual(daemon.getStatus());
    expect((await fetch(api + '/reload')).status).toBe(405);
    const stream = await fetch(dev + '/hmr', { signal: controller.signal });
    const reader = stream.body!.getReader();
    const decoder = new TextDecoder();
    let events = '';
    const waitForVersion = async (version: number) => {
      while (!events.includes(`id: ${version}\nevent: hmr\n`)) {
        const chunk = await reader.read();
        if (chunk.done) throw new Error('SSE disconnected');
        events += decoder.decode(chunk.value, { stream: true });
      }
    };
    fail = true;
    expect((await post('/reload')).status).toBe(500);
    expect(daemon.getStatus()).toMatchObject({ hmrVersion: 0, lastCompile: { ok: false } });
    fail = false;
    const toggle = async () => (await fetch(devControl + '/hmr/toggle', { method: 'POST' })).json();
    expect(await toggle()).toEqual({ enabled: false });
    const responses = await Promise.all([post('/reload'), post('/reload')]);
    const versions = await Promise.all(responses.map(async r => (await r.json()).version));
    expect(versions.sort()).toEqual([1, 2]);
    expect(await (await fetch(devControl + '/status')).json()).toMatchObject({
      enabled: false, pendingChanges: 2, daemonRunning: true, connected: true,
    });
    expect(await toggle()).toEqual({ enabled: true });
    await waitForVersion(2);
    expect(events).not.toContain('id: 1\n');
    expect(daemon.getStatus()?.pendingChanges).toBe(0);
    expect(await (await post('/restart')).json()).toEqual({ ok: true, version: 3 });
    await waitForVersion(3);
    expect(daemon.getStatus()).toMatchObject({ startedAt: status.startedAt, hmrVersion: 3 });
    // A browser creating a fresh EventSource can only pass a URL cursor.
    const reconnect = await fetch(dev + '/hmr?lastEventId=2', { signal: controller.signal });
    const replay = reconnect.body!.getReader();
    let received = '';
    while (!received.includes('id: 3\nevent: hmr\n')) {
      const chunk = await replay.read();
      if (chunk.done) throw new Error('Replay disconnected');
      received += decoder.decode(chunk.value, { stream: true });
    }
    expect(received).not.toContain('id: 2\n');
    for (const path of ['/dev-bundle.js', '/dev-bundle.native.js']) {
      expect(await (await fetch(dev + path + '?v=1')).text()).toContain('build-2');
      expect(await (await fetch(dev + path + '?v=3')).text()).toContain('build-4');
    }
  } finally {
    controller.abort();
    await daemon.stop();
    const pidLeft = existsSync(pidFile);
    rmSync(dir, { recursive: true, force: true });
    expect(pidLeft).toBe(false);
  }
}, 15000);
