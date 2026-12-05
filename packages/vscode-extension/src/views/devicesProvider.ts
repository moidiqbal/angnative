import * as vscode from 'vscode';

export interface Device {
  id: string;
  name: string;
  platform: 'android' | 'ios' | 'web';
  status: 'connected' | 'disconnected' | 'connecting' | 'error';
  model?: string;
  version?: string;
  lastSeen?: Date;
}

export class DevicesProvider implements vscode.TreeDataProvider<Device> {
  private _onDidChangeTreeData: vscode.EventEmitter<Device | undefined | null | void> = new vscode.EventEmitter<Device | undefined | null | void>();
  readonly onDidChangeTreeData: vscode.Event<Device | undefined | null | void> = this._onDidChangeTreeData.event;

  private devices: Device[] = [];
  private context: vscode.ExtensionContext;
  private refreshInterval?: NodeJS.Timeout;

  constructor(context: vscode.ExtensionContext) {
    this.context = context;
    this.loadDevices();
    this.startAutoRefresh();
  }

  private async loadDevices(): Promise<void> {
    try {
      // Try to get devices from the AngNative CLI
      const config = vscode.workspace.getConfiguration('angnative');
      const port = config.get('hmrPort', 4201);
      
      const response = await fetch(`http://localhost:${port}/devices`);
      if (response.ok) {
        const devices = await response.json() as Device[];
        this.devices = devices;
      } else {
        // Fallback to mock devices for demo
        this.devices = this.getMockDevices();
      }
    } catch (e) {
      this.devices = this.getMockDevices();
    }
    this._onDidChangeTreeData.fire();
  }

  private getMockDevices(): Device[] {
    return [
      {
        id: 'android-emulator-1',
        name: 'Pixel 7 Pro (API 34)',
        platform: 'android',
        status: 'connected',
        model: 'Pixel 7 Pro',
        version: 'Android 14 (API 34)',
        lastSeen: new Date()
      },
      {
        id: 'ios-simulator-1',
        name: 'iPhone 15 Pro',
        platform: 'ios',
        status: 'connected',
        model: 'iPhone 15 Pro',
        version: 'iOS 17.2',
        lastSeen: new Date()
      },
      {
        id: 'web-preview',
        name: 'Web Preview (Chrome)',
        platform: 'web',
        status: 'connected',
        version: 'Chrome 120',
        lastSeen: new Date()
      }
    ];
  }

  private startAutoRefresh(): void {
    this.refreshInterval = setInterval(() => {
      this.loadDevices();
    }, 10000); // Refresh every 10 seconds
  }

  getTreeItem(element: Device): vscode.TreeItem {
    const item = new vscode.TreeItem(element.name, vscode.TreeItemCollapsibleState.None);
    item.tooltip = `${element.platform.toUpperCase()} - ${element.status}`;
    item.description = `${element.platform} · ${element.status}`;
    
    // Status icon
    switch (element.status) {
      case 'connected':
        item.iconPath = new vscode.ThemeIcon('check-circle', new vscode.ThemeColor('testing.iconPassed'));
        break;
      case 'connecting':
        item.iconPath = new vscode.ThemeIcon('sync~spin', new vscode.ThemeColor('testing.iconQueued'));
        break;
      case 'error':
        item.iconPath = new vscode.ThemeIcon('error', new vscode.ThemeColor('testing.iconFailed'));
        break;
      case 'disconnected':
      default:
        item.iconPath = new vscode.ThemeIcon('circle-outline', new vscode.ThemeColor('testing.iconSkipped'));
        break;
    }
    
    // Platform badge
    const platformIcons = {
      android: 'android',
      ios: 'apple',
      web: 'globe'
    };
    
    item.contextValue = 'device';
    return item;
  }

  getChildren(element?: Device): Thenable<Device[]> {
    if (!element) {
      return Promise.resolve(this.devices);
    }
    return Promise.resolve([]);
  }

  refresh(): void {
    this.loadDevices();
  }

  dispose(): void {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }
  }
}