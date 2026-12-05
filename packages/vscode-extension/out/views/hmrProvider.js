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
exports.HMRProvider = void 0;
const vscode = __importStar(require("vscode"));
class HMRProvider {
    context;
    _onDidChangeTreeData = new vscode.EventEmitter();
    onDidChangeTreeData = this._onDidChangeTreeData.event;
    status = {
        connected: false,
        lastReload: null,
        pendingChanges: 0,
        daemonRunning: false
    };
    refreshInterval;
    constructor(context) {
        this.context = context;
        this.checkDaemonStatus();
        this.refreshInterval = setInterval(() => this.checkDaemonStatus(), 5000);
    }
    async checkDaemonStatus() {
        const config = vscode.workspace.getConfiguration('angnative');
        const port = config.get('hmrPort', 4201);
        try {
            const response = await fetch(`http://localhost:${port}/status`);
            if (response.ok) {
                const status = await response.json();
                this.status = { ...this.status, ...status };
            }
            else {
                this.status.daemonRunning = false;
            }
        }
        catch {
            this.status.daemonRunning = false;
        }
        this._onDidChangeTreeData.fire();
    }
    refresh() {
        this.checkDaemonStatus();
    }
    dispose() {
        if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
        }
    }
    getTreeItem(element) {
        return element;
    }
    getChildren() {
        const items = [];
        // Connection status
        const connectionItem = new vscode.TreeItem(this.status.connected ? 'HMR Connected' : 'HMR Disconnected', vscode.TreeItemCollapsibleState.None);
        if (this.status.connected) {
            connectionItem.iconPath = new vscode.ThemeIcon('check-circle', new vscode.ThemeColor('testing.iconPassed'));
            if (this.status.lastReload) {
                connectionItem.description = `Last reload: ${this.status.lastReload.toLocaleTimeString()}`;
            }
        }
        else {
            connectionItem.iconPath = new vscode.ThemeIcon('circle-outline', new vscode.ThemeColor('testing.iconSkipped'));
        }
        items.push(connectionItem);
        // Daemon status
        const daemonItem = new vscode.TreeItem(this.status.daemonRunning ? 'HMR Daemon Running' : 'HMR Daemon Stopped', vscode.TreeItemCollapsibleState.None);
        daemonItem.iconPath = this.status.daemonRunning
            ? new vscode.ThemeIcon('server', new vscode.ThemeColor('testing.iconPassed'))
            : new vscode.ThemeIcon('server-environment', new vscode.ThemeColor('testing.iconSkipped'));
        items.push(daemonItem);
        // Pending changes
        const changesItem = new vscode.TreeItem(`Pending Changes: ${this.status.pendingChanges}`, vscode.TreeItemCollapsibleState.None);
        changesItem.iconPath = this.status.pendingChanges > 0
            ? new vscode.ThemeIcon('pulse', new vscode.ThemeColor('editorWarning.foreground'))
            : new vscode.ThemeIcon('circle-outline', new vscode.ThemeColor('testing.iconSkipped'));
        items.push(changesItem);
        // Last reload
        if (this.status.lastReload) {
            const reloadItem = new vscode.TreeItem(`Last Reload: ${this.status.lastReload.toLocaleTimeString()}`, vscode.TreeItemCollapsibleState.None);
            reloadItem.iconPath = new vscode.ThemeIcon('history', new vscode.ThemeColor('editorInfo.foreground'));
            items.push(reloadItem);
        }
        return Promise.resolve(items);
    }
    updateStatus(updates) {
        this.status = { ...this.status, ...updates };
        this._onDidChangeTreeData.fire();
    }
}
exports.HMRProvider = HMRProvider;
//# sourceMappingURL=hmrProvider.js.map