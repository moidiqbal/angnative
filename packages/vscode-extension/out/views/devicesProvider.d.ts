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
export declare class DevicesProvider implements vscode.TreeDataProvider<Device> {
    private _onDidChangeTreeData;
    readonly onDidChangeTreeData: vscode.Event<Device | undefined | null | void>;
    private devices;
    private context;
    private refreshInterval?;
    constructor(context: vscode.ExtensionContext);
    private loadDevices;
    private getMockDevices;
    private startAutoRefresh;
    getTreeItem(element: Device): vscode.TreeItem;
    getChildren(element?: Device): Thenable<Device[]>;
    refresh(): void;
    dispose(): void;
}
//# sourceMappingURL=devicesProvider.d.ts.map