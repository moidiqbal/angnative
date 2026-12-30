import { createServer, type Server } from 'http';
import { existsSync, readFileSync, writeFileSync, rmSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { DevServer, type DevConfig, DEFAULT_DEV_CONFIG } from './dev.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..', '..', '..');

export interface HmrDaemonConfig extends DevConfig {
  /** Port for the daemon HTTP control API (0 = ephemeral). */
  daemonPort: number;
  /** Path to the PID file for the daemon process. */
  pidFile: string;
  /** Path to the Unix socket for IPC (optional). */
  socketPath?: string;
}

export const DEFAULT_HMR_DAEMON_CONFIG: HmrDaemonConfig = {
  ...DEFAULT_DEV_CONFIG,
  daemonPort: 4201,
  pidFile: join(ROOT, '.angnative', 'hmr-daemon.pid'),
  socketPath: join(ROOT, '.angnative', 'hmr-daemon.sock'),
};

interface DaemonState {
  pid: number;
  port: number;
  hmrVersion: number;
  lastCompile: {
    ok: boolean;
    totalMs: number;
    timestamp: number;
  };
  startedAt: number;
  enabled: boolean;
  connected: boolean;
  pendingChanges: number;
  daemonRunning: boolean;
}

export class HmrDaemon {
  private config: HmrDaemonConfig;
  private devServer: DevServer | null = null;
  private controlServer: Server | null = null;
  private isRunning = false;

  constructor(config: Partial<HmrDaemonConfig> = {}) {
    this.config = { ...DEFAULT_HMR_DAEMON_CONFIG, ...config };
  }

  /** Start the HMR daemon (ngc watch + SSE server + control API). */
  async start(): Promise<void> {
    if (this.isRunning) return;
    this.isRunning = true;

    try {
      this.devServer = new DevServer(this.config);
      await this.devServer.start();
      await this.startControlServer();
      this.writePidFile();
      this.startedAt = Date.now();
      process.once('SIGINT', this.onSignal);
      process.once('SIGTERM', this.onSignal);
    } catch (error) {
      await this.stop();
      throw error;
    }
  }

  private startedAt = 0;
  private readonly onSignal = () => { void this.stop(); };

  getControlPort(): number {
    const address = this.controlServer?.address();
    return address && typeof address === 'object' ? address.port : this.config.daemonPort;
  }

  private writePidFile(): void {
    const pidDir = dirname(this.config.pidFile);
    if (!existsSync(pidDir)) {
      try { mkdirSync(pidDir, { recursive: true }); } catch {}
    }
    writeFileSync(this.config.pidFile, String(process.pid));
  }

  private removePidFile(): void {
    try { rmSync(this.config.pidFile, { force: true }); } catch {}
  }

  private async startControlServer(): Promise<void> {
    this.controlServer = createServer(async (req, res) => {
      // The VS Code extension uses /status, /restart and /hmr/toggle.
      const path = (req.url ?? '/').split('?')[0] ?? '/';
      const route = path.startsWith('/api/') ? path.slice(4) : path;
      res.setHeader('Content-Type', 'application/json');
      const dev = this.devServer;
      if (!dev || !this.isRunning) {
        res.writeHead(503);
        res.end(JSON.stringify({ error: 'Dev server stopped' }));
        return;
      }
      const method = ['/reload', '/restart', '/stop', '/hmr/toggle'].includes(route) ? 'POST' : 'GET';
      if (req.method !== method) {
        res.writeHead(405, { Allow: method });
        res.end();
        return;
      }

      try {
        switch (route) {
          case '/status':
            res.end(JSON.stringify(this.getStatus()));
            break;
          case '/restart':
          case '/reload': {
            const version = await (route === '/restart' ? dev.restart() : dev.reload());
            res.end(JSON.stringify({ ok: true, version }));
            break;
          }
          case '/hmr/toggle':
            res.end(JSON.stringify({ enabled: dev.toggleNotifications() }));
            break;
          case '/bundles': {
            const version = dev.getHmrVersion();
            res.end(JSON.stringify({
              version,
              web: `/dev-bundle.js?v=${version}`,
              native: `/dev-bundle.native.js?v=${version}`,
            }));
            break;
          }
          case '/stop':
            res.end(JSON.stringify({ ok: true }), () => { void this.stop(); });
            break;
          default:
            res.writeHead(404);
            res.end(JSON.stringify({ error: 'Not found' }));
        }
      } catch (err) {
        res.writeHead(500);
        res.end(JSON.stringify({ error: String(err) }));
      }
    });

    const control = this.controlServer;
    await new Promise<void>((resolve, reject) => {
      control.once('error', reject);
      control.listen(this.config.daemonPort, '127.0.0.1', () => {
        control.off('error', reject);
        resolve();
      });
    });
    console.log(`[angnative hmr-daemon] control API on http://127.0.0.1:${this.getControlPort()}`);
  }

  /** Get the current status of the daemon. */
  getStatus(): DaemonState | null {
    if (!this.devServer) return null;
    return {
      ...this.devServer.getNotificationStatus(),
      daemonRunning: this.isRunning,
      pid: process.pid,
      port: this.devServer.getPort(),
      hmrVersion: this.devServer.getHmrVersion(),
      lastCompile: {
        ok: this.devServer.getLastCompile()?.ok ?? false,
        totalMs: this.devServer.getLastCompile()?.totalMs ?? 0,
        timestamp: this.devServer.getLastCompileTime(),
      },
      startedAt: this.startedAt,
    };
  }

  /** Stop the daemon gracefully. */
  async stop(): Promise<void> {
    this.isRunning = false;
    process.off('SIGINT', this.onSignal);
    process.off('SIGTERM', this.onSignal);
    if (this.startedAt) this.removePidFile();
    this.startedAt = 0;
    if (this.devServer) {
      await this.devServer.stop();
      this.devServer = null;
    }
    if (this.controlServer) {
      await new Promise<void>((resolve) => this.controlServer!.close(() => resolve()));
      this.controlServer = null;
    }
  }
}

/** CLI entry point: `angnative hmr-daemon` or `angnative dev --daemon`. */
export async function hmrDaemonMain(configOverride: Partial<HmrDaemonConfig> = {}): Promise<void> {
  const daemon = new HmrDaemon(configOverride);
  await daemon.start();
  console.log('[angnative hmr-daemon] running (PID:', process.pid, ')');
  await new Promise<void>(() => {}); // Keep alive until signal
}

/** Check if a daemon is already running and return its status. */
export async function getDaemonStatus(config: Partial<HmrDaemonConfig> = {}): Promise<DaemonState | null> {
  const cfg = { ...DEFAULT_HMR_DAEMON_CONFIG, ...config };
  if (!existsSync(cfg.pidFile)) return null;
  
  const pid = parseInt(readFileSync(cfg.pidFile, 'utf-8'), 10);
  if (isNaN(pid)) return null;

  // Try to query the control API
  try {
    const response = await fetch(`http://127.0.0.1:${cfg.daemonPort}/api/status`);
    if (response.ok) {
      return await response.json();
    }
  } catch {}
  return null;
}

/** Stop a running daemon via control API or signal. */
export async function stopDaemon(config: Partial<HmrDaemonConfig> = {}): Promise<boolean> {
  const cfg = { ...DEFAULT_HMR_DAEMON_CONFIG, ...config };
  if (!existsSync(cfg.pidFile)) return false;
  
  const pid = parseInt(readFileSync(cfg.pidFile, 'utf-8'), 10);
  if (isNaN(pid)) return false;

  // Try graceful stop via control API
  try {
    await fetch(`http://127.0.0.1:${cfg.daemonPort}/api/stop`, { method: 'POST' });
    // Wait for process to exit
    for (let i = 0; i < 50; i++) {
      if (!existsSync(cfg.pidFile)) return true;
      await new Promise(r => setTimeout(r, 100));
    }
  } catch {}

  // Fallback to SIGTERM
  try { process.kill(pid, 'SIGTERM'); } catch {}
  return true;
}

export { DevServer, type DevConfig, DEFAULT_DEV_CONFIG } from './dev.js';

// CLI entry point: `node hmr-daemon.js` or `npx angnative hmr-daemon`
const selfPath = process.argv[1];
if (selfPath && import.meta.url === pathToFileURL(selfPath).href) {
  let port: number | undefined;
  for (const arg of process.argv.slice(2)) {
    if (arg.startsWith('--port=')) {
      const parts = arg.split('=');
      if (parts[1]) {
        port = parseInt(parts[1], 10);
      }
      break;
    }
  }

  const daemonConfig: Partial<HmrDaemonConfig> = {};
  if (port) daemonConfig.daemonPort = port;

  import('./hmr-daemon.js').then(m => m.hmrDaemonMain(daemonConfig))
    .then(() => process.exit(0))
    .catch(err => { console.error(err); process.exit(1); });
}