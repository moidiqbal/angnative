import * as vscode from 'vscode';
import { HMRProvider } from '../views/hmrProvider.js';

export class HMRCommands {
  constructor(
    private context: vscode.ExtensionContext,
    private hmrProvider: HMRProvider
  ) {}

  async toggleHMR(): Promise<void> {
    const config = vscode.workspace.getConfiguration('angnative');
    const port = config.get('hmrPort', 4201);
    
    try {
      const response = await fetch(`http://localhost:${port}/hmr/toggle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (response.ok) {
        const result = await response.json() as { enabled: boolean };
        vscode.window.showInformationMessage(
          result.enabled ? 'HMR enabled' : 'HMR disabled'
        );
      } else {
        vscode.window.showErrorMessage('Failed to toggle HMR');
      }
    } catch (e) {
      vscode.window.showErrorMessage(`Failed to toggle HMR: ${e}`);
    }
  }

  async restartHMRDaemon(): Promise<void> {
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
      } else {
        vscode.window.showErrorMessage('Failed to restart HMR daemon');
      }
    } catch (e) {
      vscode.window.showErrorMessage(`Failed to restart HMR daemon: ${e}`);
    }
  }
}