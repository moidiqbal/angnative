import * as vscode from 'vscode';
export interface AngNativeConfig {
    hmrPort: number;
    autoConnectDeviceLog: boolean;
    defaultPlatform: 'android' | 'ios' | 'web';
}
export declare function getConfig(): AngNativeConfig;
export declare function getProjectRoot(): vscode.WorkspaceFolder | undefined;
export declare function findAngNativeConfig(): Promise<string | undefined>;
//# sourceMappingURL=config.d.ts.map