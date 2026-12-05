import * as vscode from 'vscode';
import { DevicesProvider } from '../views/devicesProvider.js';
import { DeviceLogProvider } from '../views/deviceLogProvider.js';

export class DeviceCommands {
  constructor(
    private context: vscode.ExtensionContext,
    private devicesProvider: DevicesProvider,
    private deviceLogProvider: DeviceLogProvider
  ) {}

  async selectDevice(): Promise<void> {
    const config = vscode.workspace.getConfiguration('angnative');
    const port = config.get('hmrPort', 4201);
    
    try {
      const response = await fetch(`http://localhost:${port}/devices`);
      if (!response.ok) {
        vscode.window.showErrorMessage('Failed to fetch devices');
        return;
      }
      
      const devices = await response.json() as Array<{
        id: string;
        name: string;
        platform: string;
        status: string;
      }>;
      
      if (devices.length === 0) {
        vscode.window.showInformationMessage('No devices found');
        return;
      }
      
      const items = devices.map(d => ({
        label: d.name,
        description: `${d.platform} · ${d.status}`,
        detail: d.id,
        device: d
      }));
      
      const selected = await vscode.window.showQuickPick(items, {
        placeHolder: 'Select target device',
        matchOnDescription: true,
        matchOnDetail: true
      });
      
      if (selected) {
        await this.setTargetDevice(selected.device.id);
        vscode.window.showInformationMessage(`Target device set to ${selected.label}`);
      }
    } catch (e) {
      vscode.window.showErrorMessage(`Failed to select device: ${e}`);
    }
  }

  private async setTargetDevice(deviceId: string): Promise<void> {
    const config = vscode.workspace.getConfiguration('angnative');
    const port = config.get('hmrPort', 4201);
    
    try {
      await fetch(`http://localhost:${config.get('hmrPort', 4201)}/device/target`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deviceId })
      });
    } catch (e) {
      console.error('Failed to set target device:', e);
    }
  }

  async openDeviceLog(): Promise<void> {
    vscode.commands.executeCommand('workbench.view.extension.angnative.deviceLog');
    
    const config = vscode.workspace.getConfiguration('angnative');
    const port = config.get('hmrPort', 4201);
    // DeviceLogProvider will auto-connect when view is opened
  }

  async connectDeviceLog(): Promise<void> {
    const config = vscode.workspace.getConfiguration('angnative');
    const port = config.get('hmrPort', 4201);
    
    // Trigger connection - DeviceLogProvider handles this
    vscode.commands.executeCommand('workbench.view.extension.angnative.deviceLog');
  }
}