import { createRequire } from 'node:module';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'http';
import { existsSync, readFileSync, renameSync, rmSync, watch, type FSWatcher } from 'fs';
import { spawn, type ChildProcess } from 'child_process';
import { createHash } from 'crypto';
import { build, type BuildOptions } from 'esbuild';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..', '..', '..');
const MAX_BUNDLE_VERSIONS = 16;

/**
 * Configuration for the AngNative dev server.
 */
export interface DevConfig {
  /** Entry point for the AOT-compiled app. */
  entry: string;
  /** Output bundle path for dev (not gzip-checked, not production). */
  outfile: string;
  /** IIFE bundle consumed by the embedded QuickJS runtime. */
  nativeOutfile: string;
  /** Port for the dev server HTTP endpoint (0 = ephemeral, used in tests). */
  port: number;
  /** Maximum time allowed per changed component (ms) — spec: <= 200 ms. */
  maxComponentCompileMs: number;
  /** Maximum inner loop time end to end (ms) — spec: <= 500 ms. */
  maxInnerLoopMs: number;
  /** Real Angular compiler entry point (scripts/compile-aot.mjs). */
  aotScript: string;
  /** tsconfig used for the incremental AOT compile. */
  aotTsconfig: string;
  /** Source files watched for changes. */
  watchPaths: readonly string[];
  /** Module id that HMR replaces in the shared runtime. */
  hmrModuleId: string;
  /**
   * Optional compiler hook for tests. When omitted the real ngc-backed script
   * stays resident in watch mode, so the default path is never a simulated
   * compile. When supplied, the legacy fs.watch + hook path is used instead.
   */
  compileHook?: (tsconfig: string) => Promise<void>;
}

/** Default dev configuration. */
export const DEFAULT_DEV_CONFIG: DevConfig = {
  entry: join(ROOT, 'packages', 'testing', 'fixtures', 'hmr', 'out', 'counter.component.js'),
  outfile: join(ROOT, 'packages', 'testing', 'fixtures', 'hmr', 'out', 'dev-bundle.js'),
  nativeOutfile: join(ROOT, 'packages', 'testing', 'fixtures', 'hmr', 'out', 'dev-bundle.native.js'),
  port: 5173,
  maxComponentCompileMs: 200,
  maxInnerLoopMs: 500,
  aotScript: join(ROOT, 'scripts', 'compile-aot.mjs'),
  aotTsconfig: join(ROOT, 'tsconfig.aot.hmr.json'),
  watchPaths: [join(ROOT, 'packages', 'testing', 'fixtures', 'hmr', 'counter.component.ts')],
  hmrModuleId: 'root',
};

/**
 * Result of a single incremental compile + bundle cycle.
 */
export interface CompileResult {
  ok: boolean;
  componentCompileMs: number;
  bundleMs: number;
  totalMs: number;
  /** Command used for the real ngc invocation (retained as evidence). */
  compileCommand?: string;
  error?: string;
}

/** Reload event published on `/hmr` after a successful cycle. */
export interface HmrEvent {
  type: 'hmr';
  moduleId: string;
  version: number;
  bundles: { web: string; native: string };
}

interface BundlePaths {
  web: string;
  native: string;
}

function stripAnsi(text: string): string {
  return text.replace(/\u001b\[[0-9;]*m/g, '').trim();
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function withTimeout<T>(promise: Promise<T>, ms: number, message: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(message)), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

/**
 * Incremental AOT + esbuild dev server with a real reload channel.
 *
 * Fast refresh rules:
 *  - The default path keeps the real ngc compiler resident in `--watch` mode.
 *    Only its machine-readable completion line triggers bundle + SSE publish;
 *    raw fs.watch events are deliberately not a trigger.
 *  - Bundles are immutable per version, so a late fetch of vN cannot observe
 *    vN+1 content. State is preserved by the shared HmrRuntime.
 *  - Framework/package edits still require a full process restart.
 */
interface HmrClient {
  res: ServerResponse;
  lastEventId: number;
}

export class DevServer {
  private config: DevConfig;
  private server: Server | null = null;
  private watchers: FSWatcher[] = [];
  private readonly hmrClients = new Set<HmrClient>();
  private hmrQueue: Promise<void> = Promise.resolve();
  private hmrVersion = 0;
  componentPreview = false;
  private notificationsEnabled = true;
  private lastBroadcastVersion = 0;
  private compileResult: CompileResult | null = null;
  private compiledAt = 0;

  private set lastCompile(result: CompileResult) {
    this.compileResult = result;
    this.compiledAt = Date.now();
  }

  getLastCompileTime(): number {
    return this.compiledAt;
  }
  private isRunning = false;

  private watchError: string | null = null;
  private ngcWatch: ChildProcess | null = null;
  private bundlePaths = new Map<number, BundlePaths>();
  private lastBundledHash: string | null = null;
  private heartbeatInterval: NodeJS.Timeout | null = null;
  private readonly HEARTBEAT_INTERVAL_MS = 15_000;

  constructor(config: Partial<DevConfig> = {}) {
    this.config = { ...DEFAULT_DEV_CONFIG, ...config };
  }

  /** Start the dev server: initial compile + bundle, then watch for changes. */
  async start(): Promise<void> {
    if (this.isRunning) return;
    this.isRunning = true;

    await this.compileAndBundle();

    this.server = createServer((req, res) => {
      const pathname = (req.url ?? '/').split('?')[0];

      if (pathname === '/') {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(`<!doctype html><angnative-root></angnative-root>
          <script type="module">import * as entry from '/dev-bundle.js'; entry.startPreview?.();</script>`);
      } else if (pathname === '/hmr') {
        this.attachHmrClient(req, res);
      } else if (pathname === '/dev-bundle.js') {
        this.serveBundle(req.url ?? '', res, 'web');
      } else if (pathname === '/dev-bundle.native.js') {
        this.serveBundle(req.url ?? '', res, 'native');
      } else {
        res.writeHead(404);
        res.end('not found');
      }
    });

    // Disable server timeouts for SSE connections (keep-alive)
    this.server.keepAliveTimeout = 0;
    this.server.headersTimeout = 0;

    const server = this.server;
    await new Promise<void>((resolve, reject) => {
      server.once('error', reject);
      server.listen(this.config.port, () => {
        server.off('error', reject);
        resolve();
      });
    });

    if (this.config.compileHook) {
      // Deterministic unit-test path: no real compiler child is started.
      for (const path of this.config.watchPaths) {
        this.watchers.push(
          watch(path, () => {
            void this.reload(path).catch(err => console.error('[angnative dev]', err));
          }),
        );
      }
    } else {
      // Real path: the resident ngc completion line is the only trigger.
      await this.startNgcWatch();
    }

    console.log(`[angnative dev] server running on http://localhost:${this.getPort()}`);

    // Start heartbeat to keep SSE connections alive (especially for Android OkHttp)
    this.startHeartbeat();
  }

  /** Port actually bound (non-zero even when the config requests ephemeral). */
  getPort(): number {
    const address = this.server?.address();
    return address && typeof address === 'object' ? address.port : this.config.port;
  }

  /** Current reload version; useful for tests and evidence. */
  getHmrVersion(): number {
    return this.hmrVersion;
  }

  private attachHmrClient(req: IncomingMessage, res: ServerResponse): void {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    });
    res.write(`id: 0\nevent: ready\ndata: ${JSON.stringify({ version: this.hmrVersion, moduleId: this.config.hmrModuleId })}\n\n`);

    // A reconnecting client (EventSource or HmrDevSubscriber) declares the
    // last version it applied. Replay the current immutable bundle once so a
    // missed event while disconnected is not silently lost.
    // Recreated browser EventSources cannot set Last-Event-ID themselves.
    const cursor = req.headers['last-event-id'] ??
      new URLSearchParams(req.url?.split('?')[1]).get('lastEventId');
    const lastId = typeof cursor === 'string' && /^\d+$/.test(cursor) ? Number(cursor) : Number.NaN;
    if (this.notificationsEnabled && Number.isFinite(lastId) && lastId >= 0 && lastId < this.hmrVersion) {
      const replay = this.hmrEventForVersion(this.hmrVersion);
      res.write(`id: ${replay.version}\nevent: hmr\ndata: ${JSON.stringify(replay)}\n\n`);
    }

    const client: HmrClient = { res, lastEventId: this.hmrVersion };
    this.hmrClients.add(client);

    // Send initial heartbeat to confirm connection is alive
    this.sendHeartbeat(client);

    req.on('close', () => this.hmrClients.delete(client));
    req.on('error', () => this.hmrClients.delete(client));
  }

  private hmrEventForVersion(version: number): HmrEvent {
    return {
      type: 'hmr',
      moduleId: this.config.hmrModuleId,
      version,
      bundles: {
        web: `/dev-bundle.js?v=${version}`,
        native: `/dev-bundle.native.js?v=${version}`,
      },
    };
  }

  private serveBundle(rawUrl: string, res: ServerResponse, kind: keyof BundlePaths): void {
    const url = new URL(rawUrl, 'http://localhost');
    const rawVersion = url.searchParams.get('v');
    const version = rawVersion === null ? this.hmrVersion : Number(rawVersion);
    const paths = this.bundlePaths.get(version);
    const file = paths?.[kind];
    if (!file || !existsSync(file)) {
      res.writeHead(404);
      res.end(`bundle v${version} not found`);
      return;
    }
    res.writeHead(200, {
      'Content-Type': 'application/javascript',
      'Cache-Control': 'no-store',
    });
    res.end(readFileSync(file));
  }

  getNotificationStatus() {
    return {
      enabled: this.notificationsEnabled,
      connected: this.hmrClients.size > 0,
      pendingChanges: this.hmrVersion - this.lastBroadcastVersion,
    };
  }

  /** Keep compiling while paused. Resume with just the newest complete bundle. */
  toggleNotifications(): boolean {
    this.notificationsEnabled = !this.notificationsEnabled;
    if (this.notificationsEnabled && this.hmrVersion > this.lastBroadcastVersion) {
      this.publishHmr(this.hmrVersion);
    }
    return this.notificationsEnabled;
  }

  private publishHmr(version: number): HmrEvent {
    this.hmrVersion = version;
    const event = this.hmrEventForVersion(version);
    if (!this.notificationsEnabled) return event;
    this.lastBroadcastVersion = version;
    for (const client of this.hmrClients) {
      client.lastEventId = version;
      client.res.write(`id: ${version}\nevent: hmr\ndata: ${JSON.stringify(event)}\n\n`);
    }
    return event;
  }

  private sendHeartbeat(client: HmrClient): void {
    try {
      // SSE comment line acts as a heartbeat - keeps connection alive without
      // triggering any client event handlers
      client.res.write(`: heartbeat ${Date.now()}\n\n`);
    } catch {
      // Client disconnected, will be cleaned up on next publish
      this.hmrClients.delete(client);
    }
  }

  private startHeartbeat(): void {
    if (this.heartbeatInterval) return;
    this.heartbeatInterval = setInterval(() => {
      for (const client of this.hmrClients) {
        this.sendHeartbeat(client);
      }
    }, this.HEARTBEAT_INTERVAL_MS);
    // Don't prevent process exit
    this.heartbeatInterval.unref?.();
  }

  private stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  /** Run one real non-watch incremental AOT compile; exposed for tests/evidence. */
  async compileOnce(): Promise<CompileResult> {
    const start = process.hrtime.bigint();
    try {
      const compileCommand = await this.incrementalCompile();
      return {
        ok: true,
        componentCompileMs: Number(process.hrtime.bigint() - start) / 1_000_000,
        bundleMs: 0,
        totalMs: Number(process.hrtime.bigint() - start) / 1_000_000,
        compileCommand,
      };
    } catch (err) {
      return {
        ok: false,
        componentCompileMs: Number(process.hrtime.bigint() - start) / 1_000_000,
        bundleMs: 0,
        totalMs: Number(process.hrtime.bigint() - start) / 1_000_000,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }

  /** Serialize control requests with watch events so every publish owns one version. */
  reload(reason = 'manual reload'): Promise<number> {
    return this.queueReload(reason, false);
  }

  /** Restart the resident compiler without dropping HTTP or SSE connections. */
  restart(): Promise<number> {
    return this.queueReload('compiler restart', true);
  }

  private queueReload(reason: string, restart: boolean): Promise<number> {
    const request = this.hmrQueue.then(async () => {
      if (!this.isRunning) throw new Error('Dev server stopped');
      const start = process.hrtime.bigint();
      let result: CompileResult;
      if (this.config.compileHook) {
        result = await this.compileOnce();
      } else {
        // The resident compiler owns the AOT output. Never launch a second writer.
        if (restart) {
          await this.stopNgcWatch();
          if (!this.isRunning) throw new Error('Dev server stopped');
          try {
            await this.startNgcWatch();
          } catch (error) {
            await this.stopNgcWatch();
            this.watchError = String(error);
            this.lastCompile = {
              ok: false, error: this.watchError, componentCompileMs: 0, bundleMs: 0,
              totalMs: Number(process.hrtime.bigint() - start) / 1_000_000,
            };
            throw error;
          }
        } else if (this.watchError) {
          throw new Error(this.watchError);
        }
        result = {
          ok: true, componentCompileMs: Number(process.hrtime.bigint() - start) / 1_000_000,
          bundleMs: 0, totalMs: 0, compileCommand: this.watchCommand(),
        };
      }
      await this.handleChange(reason, start, result);
      return this.hmrVersion;
    });
    this.hmrQueue = request.then(() => undefined, () => undefined);
    return request;
  }

  private async handleChange(changedPath: string, start: bigint, compileResult: CompileResult): Promise<void> {
    const componentCompileMs = compileResult.componentCompileMs;
    if (!compileResult.ok) {
      this.lastCompile = {
        ok: false,
        componentCompileMs,
        bundleMs: 0,
        totalMs: Number(process.hrtime.bigint() - start) / 1_000_000,
        compileCommand: compileResult.compileCommand,
        error: compileResult.error,
      };
      throw new Error(compileResult.error ?? 'Compile failed');
    }

    const version = this.hmrVersion + 1;
    const bundleStart = process.hrtime.bigint();
    try {
      await this.bundleDev(version);
    } catch (err) {
      this.lastCompile = {
        ok: false,
        componentCompileMs,
        bundleMs: 0,
        totalMs: Number(process.hrtime.bigint() - start) / 1_000_000,
        compileCommand: compileResult.compileCommand,
        error: err instanceof Error ? err.message : String(err),
      };
      throw err;
    }
    const bundleMs = Number(process.hrtime.bigint() - bundleStart) / 1_000_000;
    const totalMs = Number(process.hrtime.bigint() - start) / 1_000_000;
    this.lastBundledHash = this.readEntryHash();

    this.lastCompile = {
      ok: true,
      componentCompileMs,
      bundleMs,
      totalMs,
      compileCommand: compileResult.compileCommand,
    };

    if (!this.isRunning) throw new Error('Dev server stopped');
    const event = this.publishHmr(version);
    console.log(
      `[angnative dev] ${changedPath}: inner loop ${totalMs.toFixed(0)} ms ` +
        `(compile ${componentCompileMs.toFixed(0)} ms, bundle ${bundleMs.toFixed(0)} ms), ` +
        `reload v${event.version}`,
    );

    if (componentCompileMs > this.config.maxComponentCompileMs) {
      console.warn(
        `[angnative dev] component compile ${componentCompileMs.toFixed(0)} ms exceeds ` +
          `${this.config.maxComponentCompileMs} ms budget`,
      );
    }
    if (totalMs > this.config.maxInnerLoopMs) {
      console.warn(
        `[angnative dev] inner loop ${totalMs.toFixed(0)} ms exceeds ` +
          `${this.config.maxInnerLoopMs} ms budget`,
      );
    }
  }

  /**
   * Real incremental AOT compile. The default path spawns the ngc-backed
   * script; tests may inject a hook without changing the production contract.
   */
  private async incrementalCompile(): Promise<string> {
    const command = `${process.execPath} ${this.config.aotScript} ${this.config.aotTsconfig} --incremental`;
    if (this.config.compileHook) {
      await this.config.compileHook(this.config.aotTsconfig);
      return command;
    }

    await new Promise<void>((resolve, reject) => {
      const child = spawn(process.execPath, [this.config.aotScript, this.config.aotTsconfig, '--incremental'], {
        cwd: process.cwd(),
        stdio: 'ignore',
      });
      child.once('error', reject);
      child.once('close', (code) => {
        if (code === 0) resolve();
        else reject(new Error(`incremental ngc exited with code ${code}`));
      });
    });
    return command;
  }

  private watchCommand(): string {
    return `${process.execPath} ${this.config.aotScript} ${this.config.aotTsconfig} --incremental --watch`;
  }

  private startNgcWatch(): Promise<void> {
    const child = spawn(
      process.execPath,
      [this.config.aotScript, this.config.aotTsconfig, '--incremental', '--watch'],
      { cwd: process.cwd(), stdio: ['ignore', 'pipe', 'pipe'] },
    );
    this.ngcWatch = child;

    let resolveReady!: () => void;
    let rejectReady!: (error: Error) => void;
    let readySettled = false;
    const ready = new Promise<void>((resolve, reject) => {
      resolveReady = resolve;
      rejectReady = reject;
    });

    const consumeLine = (raw: string, isErr: boolean): void => {
      if (this.ngcWatch !== child) return;
      const text = `${raw}\n`;
      if (isErr) process.stderr.write(text);
      else process.stdout.write(text);

      const line = stripAnsi(raw);
      const ok = /^ANB_COMPILE_OK (\d+) (\d+)$/.exec(line);
      if (ok) {
        this.watchError = null;
        const seq = Number(ok[1]);
        const ms = Number(ok[2]);
        if (seq === 0) {
          if (!readySettled) {
            readySettled = true;
            resolveReady();
          }
        } else {
          void this.enqueueWatchCycle(seq, ms);
        }
        return;
      }

      const fail = /^ANB_COMPILE_FAIL (\d+) (\d+)$/.exec(line);
      if (fail) {
        this.watchError = `real ngc watch compile ${fail[1]} failed`;
        const seq = Number(fail[1]);
        if (seq === 0) {
          if (!readySettled) {
            readySettled = true;
            rejectReady(new Error('initial real ngc watch compile failed'));
          }
        } else {
          console.error(`[angnative dev] ngc watch compile ${seq} failed`);
          this.lastCompile = {
            ok: false,
            componentCompileMs: Number(fail[2]),
            bundleMs: 0,
            totalMs: Number(fail[2]),
            compileCommand: this.watchCommand(),
            error: `real ngc watch compile ${seq} failed`,
          };
        }
      }
    };

    const attach = (stream: NodeJS.ReadableStream, isErr: boolean): void => {
      let pending = '';
      stream.on('data', (chunk: Buffer | string) => {
        pending += chunk.toString();
        const lines = pending.split(/\r?\n/);
        pending = lines.pop() ?? '';
        for (const line of lines) consumeLine(line, isErr);
      });
      stream.on('end', () => {
        if (pending) consumeLine(pending, isErr);
        pending = '';
      });
    };
    if (child.stdout) attach(child.stdout, false);
    if (child.stderr) attach(child.stderr, true);

    child.once('error', (err) => {
      if (!readySettled) {
        readySettled = true;
        rejectReady(err);
      }
    });
    child.once('close', (code, signal) => {
      if (!readySettled) {
        readySettled = true;
        rejectReady(new Error(`real ngc watch exited before ready (code ${code ?? signal})`));
      } else if (this.isRunning && this.ngcWatch === child) {
        this.ngcWatch = null;
        this.watchError = 'Angular watcher exited. Restart the compiler.';
        console.error(`[angnative dev] real ngc watch exited with code ${code}`);
      }
    });

    return withTimeout(ready, 90_000, 'real ngc watch did not become ready within 90 s').then(() => {
      this.lastBundledHash = this.readEntryHash();
    });
  }

  private readEntryHash(): string | null {
    if (!existsSync(this.config.entry)) return null;
    return createHash('sha256').update(readFileSync(this.config.entry)).digest('hex');
  }

  /** Wait briefly for ngc's emitted JS to settle before bundling it. */
  private async waitForStableEntryHash(): Promise<string | null> {
    let previous = this.readEntryHash();
    if (!previous) return null;
    for (let attempt = 0; attempt < 2; attempt += 1) {
      await delay(10);
      const current = this.readEntryHash();
      if (!current) return null;
      if (current === previous) return current;
      previous = current;
    }
    return previous;
  }

  private enqueueWatchCycle(seq: number, compileMs: number): void {
    this.hmrQueue = this.hmrQueue
      .then(async () => {
        if (!this.isRunning) return;

        const start = process.hrtime.bigint();
        const compileCommand = this.watchCommand();
        const hash = await this.waitForStableEntryHash();
        if (!hash) {
          this.lastCompile = {
            ok: false,
            componentCompileMs: compileMs,
            bundleMs: 0,
            totalMs: Number(process.hrtime.bigint() - start) / 1_000_000,
            compileCommand,
            error: 'AOT entry output missing after ngc watch completion',
          };
          console.error(this.compileResult!.error);
          return;
        }
        if (hash === this.lastBundledHash) {
          console.log(`[angnative dev] ngc watch v${seq} produced no output change; HMR skipped`);
          return;
        }

        const version = this.hmrVersion + 1;
        const bundleStart = process.hrtime.bigint();
        await this.bundleDev(version);
        const bundleMs = Number(process.hrtime.bigint() - bundleStart) / 1_000_000;
        const totalMs = Number(process.hrtime.bigint() - start) / 1_000_000;
        this.lastBundledHash = hash;

        this.lastCompile = {
          ok: true,
          componentCompileMs: compileMs,
          bundleMs,
          totalMs,
          compileCommand,
        };
        if (!this.isRunning) return; // stop() raced the bundle; never publish.
        const event = this.publishHmr(version);
        console.log(
          `[angnative dev] ngc watch v${seq}: loop ${totalMs.toFixed(0)} ms ` +
            `(compile ${compileMs.toFixed(0)} ms, bundle ${bundleMs.toFixed(0)} ms), ` +
            `reload v${event.version}`,
        );

        if (compileMs > this.config.maxComponentCompileMs) {
          console.warn(
            `[angnative dev] component compile ${compileMs.toFixed(0)} ms exceeds ` +
              `${this.config.maxComponentCompileMs} ms budget`,
          );
        }
        if (totalMs > this.config.maxInnerLoopMs) {
          console.warn(
            `[angnative dev] inner loop ${totalMs.toFixed(0)} ms exceeds ` +
              `${this.config.maxInnerLoopMs} ms budget`,
          );
        }
      })
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : String(err);
        this.lastCompile = {
          ok: false,
          componentCompileMs: compileMs,
          bundleMs: 0,
          totalMs: compileMs,
          compileCommand: this.watchCommand(),
          error: message,
        };
        console.error(`[angnative dev] ngc watch cycle ${seq} failed: ${message}`);
      });
  }

  private versionedPath(base: string, version: number): string {
    return /\.js$/.test(base) ? base.replace(/\.js$/, `.v${version}.js`) : `${base}.v${version}`;
  }

  /** Bundle the compiled output into immutable per-version web/native bundles. */
  private async bundleDev(version: number): Promise<BundlePaths> {
    const webFinal = this.versionedPath(this.config.outfile, version);
    const nativeFinal = this.versionedPath(this.config.nativeOutfile, version);
    // ngc watches non-JS files under the project root, including .tmp files.
    // Keep atomic staging writes invisible to that watcher.
    const webTemp = `${webFinal}.tmp.js`;
    const nativeTemp = `${nativeFinal}.tmp.js`;
    rmSync(webTemp, { force: true });
    rmSync(nativeTemp, { force: true });

    const entrySource = readFileSync(this.config.entry, 'utf8');
    const preview = entrySource.includes('ɵɵdefineComponent') &&
      !/\bexport\s+(?:async\s+)?(?:function|const|let|var)\s+bootstrap\b/.test(entrySource);
    this.componentPreview = preview;
    const hmrEntry = `
import * as app from ${JSON.stringify(this.config.entry)};
const factory = typeof app['bootstrap'] === 'function' ? () => app['bootstrap']() : () => app;
const hooks = {
  snapshot: (instance) => instance && typeof instance.snapshot === 'function'
    ? instance.snapshot() : undefined,
  restore: (instance, state) => {
    if (instance && typeof instance.restore === 'function') instance.restore(state);
  },
  dispose: (instance) => {
    if (instance && typeof instance.dispose === 'function') instance.dispose();
  }
};
export const hmrModule = { factory, hooks };
`;

    // Partially compiled Angular libraries need the compiler in dev previews.
    const compiler = preview && /@angular\/(forms|router|material|common)|@angnative\/common/.test(entrySource)
      ? createRequire(createRequire(import.meta.url).resolve('@angular/compiler-cli')).resolve('@angular/compiler')
      : null;
    const componentEntry = (web: boolean) => `
${compiler ? `import ${JSON.stringify(compiler)};` : ''}
import * as app from ${JSON.stringify(this.config.entry)};
import { componentModule } from ${JSON.stringify(join(__dirname, 'component-hmr.js'))};
const id = ${JSON.stringify(this.config.hmrModuleId)};
${web ? `
import { WebRendererFactory2 } from '@angnative/web/renderer';
import { HmrRuntime } from '@angnative/contract/hmr';
import { startWebHmr } from '@angnative/web/hmr';
export const hmrModule = componentModule(app, id, () => new WebRendererFactory2(), true);
export function startPreview() {
  const runtime = new HmrRuntime();
  runtime.register(id, hmrModule.factory, hmrModule.hooks);
  const stop = startWebHmr({runtime, moduleId: id});
  window.addEventListener('pagehide', stop, {once: true});
}
` : `
import { AngNativeRendererFactory2 } from '@angnative/core/renderer';
export const hmrModule = componentModule(app, id, () => new AngNativeRendererFactory2({
  flush: { onFlush: json => globalThis.__angnativeDispatchBatch(json) },
}), false);
`}
`;

    const base: Omit<BuildOptions, 'format' | 'outfile'> = {
      stdin: {
        contents: hmrEntry,
        resolveDir: dirname(this.config.entry),
        sourcefile: 'hmr-entry.js',
        loader: 'js',
      },
      bundle: true,
      target: 'es2022',
      // HMR payloads are fetched on every edit; source maps are omitted so the
      // hot path stays small. Non-HMR builds keep their normal source maps.
      sourcemap: false,
      minify: false, // dev bundles are NOT minified — speed over size
      treeShaking: true,
      define: { ngDevMode: 'true' },
    };

    const stdin = (web: boolean) => preview
      ? { ...base.stdin!, resolveDir: __dirname, contents: componentEntry(web) }
      : base.stdin!;
    try {
      await Promise.all([
        build({ ...base, stdin: stdin(true), outfile: webTemp, format: 'esm', platform: 'browser' }),
        build({
          ...base,
          stdin: stdin(false),
          outfile: nativeTemp,
          format: 'iife',
          globalName: '__angnativeDevModule',
          platform: 'neutral',
        }),
      ]);
      renameSync(webTemp, webFinal);
      renameSync(nativeTemp, nativeFinal);
    } catch (err) {
      rmSync(webTemp, { force: true });
      rmSync(nativeTemp, { force: true });
      throw err;
    }

    const paths = { web: webFinal, native: nativeFinal };
    this.bundlePaths.set(version, paths);
    this.pruneBundlePaths();
    return paths;
  }

  private pruneBundlePaths(): void {
    const minimum = this.hmrVersion - MAX_BUNDLE_VERSIONS;
    for (const [version, paths] of this.bundlePaths) {
      if (version >= minimum) continue;
      this.bundlePaths.delete(version);
      rmSync(paths.web, { force: true });
      rmSync(paths.native, { force: true });
    }
  }

  /** Compile the AOT entry point and bundle it with esbuild. */
  private async compileAndBundle(): Promise<void> {
    const result = await this.compileOnce();
    if (!result.ok) throw new Error(result.error ?? 'initial compile failed');
    const start = process.hrtime.bigint();
    await this.bundleDev(0);
    const bundleMs = Number(process.hrtime.bigint() - start) / 1_000_000;
    this.lastCompile = { ...result, bundleMs, totalMs: result.totalMs + bundleMs };
    this.lastBundledHash = this.readEntryHash();
  }

  private async stopNgcWatch(): Promise<void> {
    const child = this.ngcWatch;
    if (!child) return;
    this.ngcWatch = null;

    if (process.platform === 'win32' && child.pid) {
      // child.kill() does not kill descendants reliably on Windows. ngc may
      // have spawned its own workers, so terminate the whole tree first.
      await new Promise<void>((resolve) => {
        const killer = spawn('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
        killer.once('error', resolve);
        killer.once('close', resolve);
      });
    } else {
      child.kill('SIGTERM');
    }

    if (child.exitCode === null && child.signalCode === null) {
      await Promise.race([
        new Promise<void>((resolve) => child.once('close', resolve)),
        delay(5_000),
      ]);
    }
  }

  async stop(): Promise<void> {
    this.isRunning = false;
    for (const watcher of this.watchers) watcher.close();
    this.watchers = [];
    await this.hmrQueue.catch(() => undefined);
    await this.stopNgcWatch();
    for (const client of this.hmrClients) client.res.end();
    this.hmrClients.clear();
    this.stopHeartbeat();
    if (this.server) {
      await new Promise<void>((resolve) => this.server!.close(() => resolve()));
      this.server = null;
    }
  }

  getLastCompile(): CompileResult | null {
    return this.compileResult;
  }
}

/** Copy-pasteable instructions for a physical-device HMR session. */
export function hmrDeviceInstructions(port: number, preview = false): string[] {
  return [
    `adb reverse tcp:${port} tcp:${port}`,
    `adb shell am start -n com.angnative.app/.MainActivity --ez hmr true${preview ? ' --ez hmrComponent true' : ''} --es hmrBaseUrl http://127.0.0.1:${port}`,
  ];
}

/**
 * CLI entry point: `angnative dev` (or `nativeangular dev`).
 */
export async function devMain(configOverride: Partial<DevConfig> = {}): Promise<void> {
  const server = new DevServer(configOverride);

  process.on('SIGINT', async () => {
    await server.stop();
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    await server.stop();
    process.exit(0);
  });

  await server.start();
  for (const line of hmrDeviceInstructions(server.getPort(), server.componentPreview)) {
    console.log(`[angnative dev] device: ${line}`);
  }

  // Keep the process alive until SIGINT/SIGTERM.
  // The server.start() completes after ngc watch is ready, but the child
  // processes (ngc watch, HTTP server) need the main process to stay alive.
  await new Promise<void>(() => {});
}
