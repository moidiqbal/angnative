"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DevicesProvider = void 0;
const vscode = __importStar(require("vscode"));
class DevicesProvider {
    _onDidChangeTreeData = new vscode.EventEmitter();
    onDidChangeTreeData = this._onDidChangeTreeData.event;
    devices = [];
    context;
    refreshInterval;
    constructor(context) {
        this.context = context;
        this.loadDevices();
        this.startAutoRefresh();
    }
    async loadDevices() {
        try {
            // Try to get devices from the AngNative CLI
            const config = vscode.workspace.getConfiguration('angnative');
            const port = config.get('hmrPort', 4201);
            const response = await fetch(`http://localhost:${port}/devices`);
            if (response.ok) {
                const devices = await response.json();
                this.devices = devices;
            }
            else {
                // Fallback to mock devices for demo
                this.devices = this.getMockDevices();
            }
        }
        catch (e) {
            this.devices = this.getMockDevices();
        }
        this._onDidChangeTreeData.fire();
    }
    getMockDevices() {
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
    startAutoRefresh() {
        this.refreshInterval = setInterval(() => {
            this.loadDevices();
        }, 10000); // Refresh every 10 seconds
    }
    getTreeItem(element) {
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
    getChildren(element) {
        if (!element) {
            return Promise.resolve(this.devices);
        }
        return Promise.resolve([]);
    }
    refresh() {
        this.loadDevices();
    }
    dispose() {
        if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
        }
    }
}
exports.DevicesProvider = DevicesProvider;
//# sourceMappingURL=devicesProvider.js.map