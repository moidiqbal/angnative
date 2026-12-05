import * as vscode from 'vscode';

export interface AngNativeConfig {
  hmrPort: number;
  autoConnectDeviceLog: boolean;
  defaultPlatform: 'android' | 'ios' | 'web';
}

export function getConfig(): AngNativeConfig {
  const config = vscode.workspace.getConfiguration('angnative');
  return {
    hmrPort: config.get('hmrPort', 4201),
    autoConnectDeviceLog: config.get('autoConnectDeviceLog', true),
    defaultPlatform: config.get('defaultPlatform', 'android')
  };
}

export function getProjectRoot(): vscode.WorkspaceFolder | undefined {
  const folders = vscode.workspace.workspaceFolders;
  return folders?.[0];
}

export async function findAngNativeConfig(): Promise<string | undefined> {
  const workspaceFolder = getProjectRoot();
  if (!workspaceFolder) return undefined;
  
  const configFiles = await vscode.workspace.findFiles(
    new vscode.RelativePattern(workspaceFolder, 'angnative.config.json'),
    '**/node_modules/**',
    1
  );
  
  return configFiles[0]?.fsPath;
}