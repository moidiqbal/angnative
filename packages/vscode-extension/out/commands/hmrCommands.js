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
exports.HMRCommands = void 0;
const vscode = __importStar(require("vscode"));
class HMRCommands {
    context;
    hmrProvider;
    constructor(context, hmrProvider) {
        this.context = context;
        this.hmrProvider = hmrProvider;
    }
    async toggleHMR() {
        const config = vscode.workspace.getConfiguration('angnative');
        const port = config.get('hmrPort', 4201);
        try {
            const response = await fetch(`http://localhost:${port}/hmr/toggle`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });
            if (response.ok) {
                const result = await response.json();
                vscode.window.showInformationMessage(result.enabled ? 'HMR enabled' : 'HMR disabled');
            }
            else {
                vscode.window.showErrorMessage('Failed to toggle HMR');
            }
        }
        catch (e) {
            vscode.window.showErrorMessage(`Failed to toggle HMR: ${e}`);
        }
    }
    async restartHMRDaemon() {
        const config = vscode.workspace.getConfiguration('angnative');
        const port = config.get('hmrPort', 4201);
        try {
            const response = await fetch(`http://localhost:${port}/restart`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });
            if (response.ok) {
                vscode.window.showInformationMessage('HMR daemon restarting...');
                // Refresh status after a delay
                setTimeout(() => {
                    // Trigger refresh via event
                }, 2000);
            }
            else {
                vscode.window.showErrorMessage('Failed to restart HMR daemon');
            }
        }
        catch (e) {
            vscode.window.showErrorMessage(`Failed to restart HMR daemon: ${e}`);
        }
    }
}
exports.HMRCommands = HMRCommands;
//# sourceMappingURL=hmrCommands.js.map