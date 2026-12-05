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
exports.deactivate = exports.activate = void 0;
const vscode = __importStar(require("vscode"));
const deviceLogProvider_js_1 = require("./views/deviceLogProvider.js");
const devicesProvider_js_1 = require("./views/devicesProvider.js");
const hmrProvider_js_1 = require("./views/hmrProvider.js");
const schemaProvider_js_1 = require("./providers/schemaProvider.js");
const hmrCommands_js_1 = require("./commands/hmrCommands.js");
const deviceCommands_js_1 = require("./commands/deviceCommands.js");
let deviceLogProvider;
let devicesProvider;
let hmrProvider;
let schemaProvider;
let hmrCommands;
let deviceCommands;
function activate(context) {
    console.log('AngNative extension is now active!');
    // Initialize providers
    deviceLogProvider = new deviceLogProvider_js_1.DeviceLogProvider(context);
    devicesProvider = new devicesProvider_js_1.DevicesProvider(context);
    hmrProvider = new hmrProvider_js_1.HMRProvider(context);
    schemaProvider = new schemaProvider_js_1.AngNativeSchemaProvider(context);
    // Initialize commands
    hmrCommands = new hmrCommands_js_1.HMRCommands(context, hmrProvider);
    deviceCommands = new deviceCommands_js_1.DeviceCommands(context, devicesProvider, deviceLogProvider);
    // Register tree views
    context.subscriptions.push(vscode.window.registerTreeDataProvider('angnative.deviceLog', deviceLogProvider), vscode.window.registerTreeDataProvider('angnative.devices', devicesProvider), vscode.window.registerTreeDataProvider('angnative.hmr', hmrProvider));
    // Register commands
    context.subscriptions.push(vscode.commands.registerCommand('angnative.toggleHMR', () => hmrCommands.toggleHMR()), vscode.commands.registerCommand('angnative.openDeviceLog', () => deviceCommands.openDeviceLog()), vscode.commands.registerCommand('angnative.restartHMRDaemon', () => hmrCommands.restartHMRDaemon()), vscode.commands.registerCommand('angnative.selectDevice', () => deviceCommands.selectDevice()));
    // Register schema validation
    context.subscriptions.push(vscode.workspace.onDidOpenTextDocument(document => {
        if (isAngNativeFile(document)) {
            schemaProvider.validateDocument(document);
        }
    }), vscode.workspace.onDidChangeTextDocument(event => {
        if (isAngNativeFile(event.document)) {
            schemaProvider.validateDocument(event.document);
        }
    }));
    // Auto-connect device log if configured
    const config = vscode.workspace.getConfiguration('angnative');
    if (config.get('autoConnectDeviceLog')) {
        deviceCommands.connectDeviceLog();
    }
    // Set context for when AngNative project is detected
    updateProjectContext(context);
    console.log('AngNative extension activated successfully');
}
exports.activate = activate;
function isAngNativeFile(document) {
    const fileName = document.fileName;
    return fileName.includes('angnative.config.json') ||
        fileName.endsWith('.component.ts') ||
        fileName.endsWith('.component.html') ||
        fileName.endsWith('.component.scss') ||
        fileName.endsWith('.component.css');
}
async function updateProjectContext(context) {
    const workspaceFolders = vscode.workspace.workspaceFolders;
    if (!workspaceFolders) {
        await vscode.commands.executeCommand('setContext', 'angnative.hasProject', false);
        return;
    }
    // Check for angnative.config.json or package.json with angnative dependencies
    const hasAngNativeConfig = await vscode.workspace.findFiles('**/angnative.config.json', '**/node_modules/**', 1);
    const hasAngNativePackage = await vscode.workspace.findFiles('**/package.json', '**/node_modules/**', 1);
    let hasAngNative = false;
    if (hasAngNativeConfig.length > 0) {
        hasAngNative = true;
    }
    else if (hasAngNativePackage.length > 0) {
        // Check package.json for angnative dependencies
        for (const pkgFile of hasAngNativePackage) {
            try {
                const content = await vscode.workspace.fs.readFile(pkgFile);
                const pkg = JSON.parse(content.toString());
                if (pkg.dependencies?.['@angnative/core'] ||
                    pkg.devDependencies?.['@angnative/cli'] ||
                    pkg.dependencies?.['@angnative/schematics']) {
                    hasAngNative = true;
                    break;
                }
            }
            catch (e) {
                // Ignore parse errors
            }
        }
    }
    await vscode.commands.executeCommand('setContext', 'angnative.hasProject', hasAngNative);
}
function deactivate() {
    console.log('AngNative extension deactivated');
    deviceLogProvider?.dispose();
    devicesProvider?.dispose();
    hmrProvider?.dispose();
    schemaProvider?.dispose();
}
exports.deactivate = deactivate;
//# sourceMappingURL=extension.js.map