import * as vscode from 'vscode';
export interface DeviceLogEntry {
    timestamp: Date;
    level: 'info' | 'warn' | 'error' | 'debug';
    message: string;
    source?: string;
    deviceId?: string;
}
export declare class DeviceLogProvider implements vscode.TreeDataProvider<DeviceLogEntry> {
    private _onDidChangeTreeData;
    readonly onDidChangeTreeData: vscode.Event<DeviceLogEntry | undefined | null | void>;
    private logs;
    private maxLogs;
    private context;
    private ws?;
    private reconnectAttempts;
    private maxReconnectAttempts;
    constructor(context: vscode.ExtensionContext);
    connect(port?: number): void;
    private attemptReconnect;
    disconnect(): void;
    addLog(log: DeviceLogEntry): void;
    clear(): void;
    getTreeItem(element: DeviceLogEntry): vscode.TreeItem;
    getChildren(element?: DeviceLogEntry): Thenable<DeviceLogEntry[]>;
    dispose(): void;
}
//# sourceMappingURL=deviceLogProvider.d.ts.map