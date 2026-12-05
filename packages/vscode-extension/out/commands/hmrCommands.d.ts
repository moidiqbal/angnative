import * as vscode from 'vscode';
import { HMRProvider } from '../views/hmrProvider.js';
export declare class HMRCommands {
    private context;
    private hmrProvider;
    constructor(context: vscode.ExtensionContext, hmrProvider: HMRProvider);
    toggleHMR(): Promise<void>;
    restartHMRDaemon(): Promise<void>;
}
//# sourceMappingURL=hmrCommands.d.ts.map