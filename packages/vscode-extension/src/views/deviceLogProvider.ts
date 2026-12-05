import * as vscode from 'vscode';

export interface DeviceLogEntry {
  timestamp: Date;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  source?: string;
  deviceId?: string;
}

export class DeviceLogProvider implements vscode.TreeDataProvider<DeviceLogEntry> {
  private _onDidChangeTreeData: vscode.EventEmitter<DeviceLogEntry | undefined | null | void> = new vscode.EventEmitter<DeviceLogEntry | undefined | null | void>();
  readonly onDidChangeTreeData: vscode.Event<DeviceLogEntry | undefined | null | void> = this._onDidChangeTreeData.event;

  private logs: DeviceLogEntry[] = [];
  private maxLogs = 1000;
  private context: vscode.ExtensionContext;
  private ws?: WebSocket;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  constructor(context: vscode.ExtensionContext) {
    this.context = context;
  }

  connect(port: number = 4201): void {
    if (this.ws) {
      this.disconnect();
    }

    try {
      this.ws = new WebSocket(`ws://localhost:${port}/logs`);
      
      this.ws.onopen = () => {
        console.log('Device log WebSocket connected');
        this.reconnectAttempts = 0;
        this.addLog({ timestamp: new Date(), level: 'info', message: 'Connected to device log', source: 'system' });
      };

      this.ws.onmessage = (event) => {
        try {
          const log = JSON.parse(event.data) as DeviceLogEntry;
          log.timestamp = new Date(log.timestamp);
          this.addLog(log);
        } catch (e) {
          console.error('Failed to parse device log:', e);
        }
      };

      this.ws.onclose = () => {
        console.log('Device log WebSocket disconnected');
        this.addLog({ timestamp: new Date(), level: 'warn', message: 'Disconnected from device log', source: 'system' });
        this.attemptReconnect();
      };

      this.ws.onerror = (error) => {
        console.error('Device log WebSocket error:', error);
        this.addLog({ timestamp: new Date(), level: 'error', message: `WebSocket error: ${error}`, source: 'system' });
      };
    } catch (e) {
      console.error('Failed to connect to device log:', e);
    }
  }

  private attemptReconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      setTimeout(() => {
        const config = vscode.workspace.getConfiguration('angnative');
        this.connect(config.get('hmrPort', 4201));
      }, 2000 * this.reconnectAttempts);
    }
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = undefined;
    }
  }

  addLog(log: DeviceLogEntry): void {
    this.logs.unshift(log);
    if (this.logs.length > this.maxLogs) {
      this.logs.pop();
    }
    this._onDidChangeTreeData.fire();
  }

  clear(): void {
    this.logs = [];
    this._onDidChangeTreeData.fire();
  }

  getTreeItem(element: DeviceLogEntry): vscode.TreeItem {
    const item = new vscode.TreeItem(element.message, vscode.TreeItemCollapsibleState.None);
    item.tooltip = `${element.timestamp.toLocaleTimeString()} [${element.level.toUpperCase()}] ${element.message}`;
    item.description = element.level;
    
    // Color coding based on log level
    switch (element.level) {
      case 'error':
        item.iconPath = new vscode.ThemeIcon('error', new vscode.ThemeColor('errorForeground'));
        break;
      case 'warn':
        item.iconPath = new vscode.ThemeIcon('warning', new vscode.ThemeColor('editorWarning.foreground'));
        break;
      case 'info':
        item.iconPath = new vscode.ThemeIcon('info', new vscode.ThemeColor('editorInfo.foreground'));
        break;
      case 'debug':
        item.iconPath = new vscode.ThemeIcon('debug', new vscode.ThemeColor('editorDebug.foreground'));
        break;
    }
    
    return item;
  }

  getChildren(element?: DeviceLogEntry): Thenable<DeviceLogEntry[]> {
    if (!element) {
      return Promise.resolve(this.logs);
    }
    return Promise.resolve([]);
  }

  dispose(): void {
    this.disconnect();
  }
}