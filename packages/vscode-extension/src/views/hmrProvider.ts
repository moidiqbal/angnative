import * as vscode from 'vscode';

export interface HMRStatus {
  connected: boolean;
  lastReload: Date | null;
  pendingChanges: number;
  daemonRunning: boolean;
}

export class HMRProvider implements vscode.TreeDataProvider<vscode.TreeItem> {
  private _onDidChangeTreeData: vscode.EventEmitter<void> = new vscode.EventEmitter<void>();
  readonly onDidChangeTreeData: vscode.Event<void> = this._onDidChangeTreeData.event;

  private status: HMRStatus = {
    connected: false,
    lastReload: null,
    pendingChanges: 0,
    daemonRunning: false
  };

  private refreshInterval?: NodeJS.Timeout;

  constructor(private context: vscode.ExtensionContext) {
    this.checkDaemonStatus();
    this.refreshInterval = setInterval(() => this.checkDaemonStatus(), 5000);
  }

  private async checkDaemonStatus(): Promise<void> {
    const config = vscode.workspace.getConfiguration('angnative');
    const port = config.get('hmrPort', 4201);
    
    try {
      const response = await fetch(`http://localhost:${port}/status`);
      if (response.ok) {
        const status = await response.json() as Partial<HMRStatus>;
        this.status = { ...this.status, ...status };
      } else {
        this.status.daemonRunning = false;
      }
    } catch {
      this.status.daemonRunning = false;
    }
    this._onDidChangeTreeData.fire();
  }

  refresh(): void {
    this.checkDaemonStatus();
  }

  dispose(): void {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }
  }

  getTreeItem(element: vscode.TreeItem): vscode.TreeItem {
    return element;
  }

  getChildren(): Thenable<vscode.TreeItem[]> {
    const items: vscode.TreeItem[] = [];

    // Connection status
    const connectionItem = new vscode.TreeItem(
      this.status.connected ? 'HMR Connected' : 'HMR Disconnected',
      vscode.TreeItemCollapsibleState.None
    );
    if (this.status.connected) {
      connectionItem.iconPath = new vscode.ThemeIcon('check-circle', new vscode.ThemeColor('testing.iconPassed'));
      if (this.status.lastReload) {
        connectionItem.description = `Last reload: ${this.status.lastReload.toLocaleTimeString()}`;
      }
    } else {
      connectionItem.iconPath = new vscode.ThemeIcon('circle-outline', new vscode.ThemeColor('testing.iconSkipped'));
    }
    items.push(connectionItem);

    // Daemon status
    const daemonItem = new vscode.TreeItem(
      this.status.daemonRunning ? 'HMR Daemon Running' : 'HMR Daemon Stopped',
      vscode.TreeItemCollapsibleState.None
    );
    daemonItem.iconPath = this.status.daemonRunning 
      ? new vscode.ThemeIcon('server', new vscode.ThemeColor('testing.iconPassed'))
      : new vscode.ThemeIcon('server-environment', new vscode.ThemeColor('testing.iconSkipped'));
    items.push(daemonItem);

    // Pending changes
    const changesItem = new vscode.TreeItem(
      `Pending Changes: ${this.status.pendingChanges}`,
      vscode.TreeItemCollapsibleState.None
    );
    changesItem.iconPath = this.status.pendingChanges > 0
      ? new vscode.ThemeIcon('pulse', new vscode.ThemeColor('editorWarning.foreground'))
      : new vscode.ThemeIcon('circle-outline', new vscode.ThemeColor('testing.iconSkipped'));
    items.push(changesItem);

    // Last reload
    if (this.status.lastReload) {
      const reloadItem = new vscode.TreeItem(
        `Last Reload: ${this.status.lastReload.toLocaleTimeString()}`,
        vscode.TreeItemCollapsibleState.None
      );
      reloadItem.iconPath = new vscode.ThemeIcon('history', new vscode.ThemeColor('editorInfo.foreground'));
      items.push(reloadItem);
    }

    return Promise.resolve(items);
  }

  updateStatus(updates: Partial<HMRStatus>): void {
    this.status = { ...this.status, ...updates };
    this._onDidChangeTreeData.fire();
  }
}