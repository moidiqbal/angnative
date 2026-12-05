import * as vscode from 'vscode';
import { DevicesProvider } from '../views/devicesProvider.js';
import { DeviceLogProvider } from '../views/deviceLogProvider.js';
export declare class DeviceCommands {
    private context;
    private devicesProvider;
    private deviceLogProvider;
    constructor(context: vscode.ExtensionContext, devicesProvider: DevicesProvider, deviceLogProvider: DeviceLogProvider);
    selectDevice(): Promise<void>;
    private setTargetDevice;
    openDeviceLog(): Promise<void>;
    connectDeviceLog(): Promise<void>;
}
//# sourceMappingURL=deviceCommands.d.ts.map