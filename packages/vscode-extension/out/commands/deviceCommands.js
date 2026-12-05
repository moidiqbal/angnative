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
exports.DeviceCommands = void 0;
const vscode = __importStar(require("vscode"));
class DeviceCommands {
    context;
    devicesProvider;
    deviceLogProvider;
    constructor(context, devicesProvider, deviceLogProvider) {
        this.context = context;
        this.devicesProvider = devicesProvider;
        this.deviceLogProvider = deviceLogProvider;
    }
    async selectDevice() {
        const config = vscode.workspace.getConfiguration('angnative');
        const port = config.get('hmrPort', 4201);
        try {
            const response = await fetch(`http://localhost:${port}/devices`);
            if (!response.ok) {
                vscode.window.showErrorMessage('Failed to fetch devices');
                return;
            }
            const devices = await response.json();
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
        }
        catch (e) {
            vscode.window.showErrorMessage(`Failed to select device: ${e}`);
        }
    }
    async setTargetDevice(deviceId) {
        const config = vscode.workspace.getConfiguration('angnative');
        const port = config.get('hmrPort', 4201);
        try {
            await fetch(`http://localhost:${config.get('hmrPort', 4201)}/device/target`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ deviceId })
            });
        }
        catch (e) {
            console.error('Failed to set target device:', e);
        }
    }
    async openDeviceLog() {
        vscode.commands.executeCommand('workbench.view.extension.angnative.deviceLog');
        const config = vscode.workspace.getConfiguration('angnative');
        const port = config.get('hmrPort', 4201);
        // DeviceLogProvider will auto-connect when view is opened
    }
    async connectDeviceLog() {
        const config = vscode.workspace.getConfiguration('angnative');
        const port = config.get('hmrPort', 4201);
        // Trigger connection - DeviceLogProvider handles this
        vscode.commands.executeCommand('workbench.view.extension.angnative.deviceLog');
    }
}
exports.DeviceCommands = DeviceCommands;
//# sourceMappingURL=deviceCommands.js.map