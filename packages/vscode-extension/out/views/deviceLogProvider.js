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
exports.DeviceLogProvider = void 0;
const vscode = __importStar(require("vscode"));
class DeviceLogProvider {
    _onDidChangeTreeData = new vscode.EventEmitter();
    onDidChangeTreeData = this._onDidChangeTreeData.event;
    logs = [];
    maxLogs = 1000;
    context;
    ws;
    reconnectAttempts = 0;
    maxReconnectAttempts = 5;
    constructor(context) {
        this.context = context;
    }
    connect(port = 4201) {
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
                    const log = JSON.parse(event.data);
                    log.timestamp = new Date(log.timestamp);
                    this.addLog(log);
                }
                catch (e) {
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
        }
        catch (e) {
            console.error('Failed to connect to device log:', e);
        }
    }
    attemptReconnect() {
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            setTimeout(() => {
                const config = vscode.workspace.getConfiguration('angnative');
                this.connect(config.get('hmrPort', 4201));
            }, 2000 * this.reconnectAttempts);
        }
    }
    disconnect() {
        if (this.ws) {
            this.ws.close();
            this.ws = undefined;
        }
    }
    addLog(log) {
        this.logs.unshift(log);
        if (this.logs.length > this.maxLogs) {
            this.logs.pop();
        }
        this._onDidChangeTreeData.fire();
    }
    clear() {
        this.logs = [];
        this._onDidChangeTreeData.fire();
    }
    getTreeItem(element) {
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
    getChildren(element) {
        if (!element) {
            return Promise.resolve(this.logs);
        }
        return Promise.resolve([]);
    }
    dispose() {
        this.disconnect();
    }
}
exports.DeviceLogProvider = DeviceLogProvider;
//# sourceMappingURL=deviceLogProvider.js.map