import * as vscode from 'vscode';
export interface HMRStatus {
    connected: boolean;
    lastReload: Date | null;
    pendingChanges: number;
    daemonRunning: boolean;
}
export declare class HMRProvider implements vscode.TreeDataProvider<vscode.TreeItem> {
    private context;
    private _onDidChangeTreeData;
    readonly onDidChangeTreeData: vscode.Event<void>;
    private status;
    private refreshInterval?;
    constructor(context: vscode.ExtensionContext);
    private checkDaemonStatus;
    refresh(): void;
    dispose(): void;
    getTreeItem(element: vscode.TreeItem): vscode.TreeItem;
    getChildren(): Thenable<vscode.TreeItem[]>;
    updateStatus(updates: Partial<HMRStatus>): void;
}
//# sourceMappingURL=hmrProvider.d.ts.map