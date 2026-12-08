import { createServer, type Server } from 'http';
import { existsSync, readFileSync, writeFileSync, rmSync, mkdirSync } from 'fs';
import { spawn, type ChildProcess } from 'child_process';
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
}

export class HmrDaemon {
  private config: HmrDaemonConfig;
  private devServer: DevServer | null = null;
  private controlServer: Server | null = null;
  private isRunning = false;

  constructor(config: Partial<HmrDaemonConfig> = {}) {
    this.config = { ...DEFAULT_HMR_DAEMON_CONFIG, ...config };
  }

  /** Start the HMR daemon (resngc watch + SSE server + control API). */
  async start(): Promise<void> {
    if (this.isRunning) return;
    this.isRunning = true;

    // Write PID file
    this.writePidFile();

    // Start DevServer
    this.devServer = new DevServer(this.config);
    await this.devServer.start();

    // Start control HTTP server
    await this.startControlServer();

    // Handle graceful shutdown
    process.on('SIGINT', async () => await this.stop());
    process.on('SIGTERM', async () => await this.stop());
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
      const pathname = (req.url ?? '/').split('?')[0];

      // CORS headers for local tooling
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

      if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
      }

      try {
        if (pathname === '/api/status') {
          await this.handleStatus(req, res);
        } else if (pathname === '/api/restart') {
          await this.handleRestart(req, res);
        } else if (pathname === '/api/reload') {
          await this.handleReload(req, res);
        } else if (pathname === '/api/bundles') {
          await this.handleBundles(req, res);
        } else if (pathname === '/api/stop') {
          await this.handleStop(req, res);
        } else {
          res.writeHead(404);
          res.end(JSON.stringify({ error: 'Not found' }));
        }
      } catch (err) {
        res.writeHead(500);
        res.end(JSON.stringify({ error: String(err) }));
      }
    });

    await new Promise<void>((resolve) => this.controlServer!.listen(this.config.daemonPort, resolve));
    console.log(`[angnative hmr-daemon] control API on http://localhost:${this.config.daemonPort}`);
  }

  private async handleStatus(req: any, res: any): Promise<void> {
    const devServer = this.devServer!;
    const state: DaemonState = {
      pid: process.pid,
      port: devServer.getPort(),
      hmrVersion: devServer.getHmrVersion(),
      lastCompile: devServer.getLastCompile() ? {
        ok: devServer.getLastCompile()!.ok,
        totalMs: devServer.getLastCompile()!.totalMs,
        timestamp: Date.now(),
      } : { ok: true, totalMs: 0, timestamp: Date.now() },
      startedAt: Date.now(),
    };
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(state));
  }

  private async handleRestart(req: any, res: any): Promise<void> {
    if (!this.devServer) {
      res.writeHead(503);
      res.end(JSON.stringify({ error: 'DevServer not running' }));
      return;
    }
    console.log('[angnative hmr-daemon] Restart requested via control API');
    await this.devServer.restart();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true }));
  }

  private async handleReload(req: any, res: any): Promise<void> {
    if (!this.devServer) {
      res.writeHead(503);
      res.end(JSON.stringify({ error: 'DevServer not running' }));
      return;
    }
    // Trigger a recompile by touching a watched file
    const watchPaths = this.config.watchPaths;
    for (const path of watchPaths) {
      try {
        const fs = require('fs');
        const stat = fs.statSync(path);
        fs.utimesSync(path, stat.atime, new Date());
      } catch {}
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true }));
  }

  private async handleBundles(req: any, res: any): Promise<void> {
    if (!this.devServer) {
      res.writeHead(503);
      res.end(JSON.stringify({ error: 'DevServer not running' }));
      return;
    }
    const version = this.devServer.getHmrVersion();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      version,
      web: `/dev-bundle.js?v=${version}`,
      native: `/dev-bundle.native.js?v=${version}`,
    }));
  }

  private async handleStop(req: any, res: any): Promise<void> {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true }));
    setTimeout(() => this.stop(), 100);
  }

  /** Get the current status of the daemon. */
  getStatus(): DaemonState | null {
    if (!this.devServer) return null;
    return {
      pid: process.pid,
      port: this.devServer.getPort(),
      hmrVersion: this.devServer.getHmrVersion(),
      lastCompile: this.devServer.getLastCompile() ? {
        ok: this.devServer.getLastCompile()!.ok,
        totalMs: this.devServer.getLastCompile()!.totalMs,
        timestamp: Date.now(),
      } : { ok: true, totalMs: 0, timestamp: Date.now() },
      startedAt: Date.now(),
    };
  }

  /** Stop the daemon gracefully. */
  async stop(): Promise<void> {
    this.isRunning = false;
    this.removePidFile();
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
    const response = await fetch(`http://localhost:${cfg.daemonPort}/api/status`);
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
    await fetch(`http://localhost:${cfg.daemonPort}/api/stop`, { method: 'POST' });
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