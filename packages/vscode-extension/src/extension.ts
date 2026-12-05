import * as vscode from 'vscode';
import { DeviceLogProvider } from './views/deviceLogProvider.js';
import { DevicesProvider } from './views/devicesProvider.js';
import { HMRProvider } from './views/hmrProvider.js';
import { AngNativeSchemaProvider } from './providers/schemaProvider.js';
import { HMRCommands } from './commands/hmrCommands.js';
import { DeviceCommands } from './commands/deviceCommands.js';
import { AngNativeConfig } from './utils/config.js';

let deviceLogProvider: DeviceLogProvider;
let devicesProvider: DevicesProvider;
let hmrProvider: HMRProvider;
let schemaProvider: AngNativeSchemaProvider;
let hmrCommands: HMRCommands;
let deviceCommands: DeviceCommands;

export function activate(context: vscode.ExtensionContext) {
  console.log('AngNative extension is now active!');

  // Initialize providers
  deviceLogProvider = new DeviceLogProvider(context);
  devicesProvider = new DevicesProvider(context);
  hmrProvider = new HMRProvider(context);
  schemaProvider = new AngNativeSchemaProvider(context);

  // Initialize commands
  hmrCommands = new HMRCommands(context, hmrProvider);
  deviceCommands = new DeviceCommands(context, devicesProvider, deviceLogProvider);

  // Register tree views
  context.subscriptions.push(
    vscode.window.registerTreeDataProvider('angnative.deviceLog', deviceLogProvider),
    vscode.window.registerTreeDataProvider('angnative.devices', devicesProvider),
    vscode.window.registerTreeDataProvider('angnative.hmr', hmrProvider)
  );

  // Register commands
  context.subscriptions.push(
    vscode.commands.registerCommand('angnative.toggleHMR', () => hmrCommands.toggleHMR()),
    vscode.commands.registerCommand('angnative.openDeviceLog', () => deviceCommands.openDeviceLog()),
    vscode.commands.registerCommand('angnative.restartHMRDaemon', () => hmrCommands.restartHMRDaemon()),
    vscode.commands.registerCommand('angnative.selectDevice', () => deviceCommands.selectDevice())
  );

  // Register schema validation
  context.subscriptions.push(
    vscode.workspace.onDidOpenTextDocument(document => {
      if (isAngNativeFile(document)) {
        schemaProvider.validateDocument(document);
      }
    }),
    vscode.workspace.onDidChangeTextDocument(event => {
      if (isAngNativeFile(event.document)) {
        schemaProvider.validateDocument(event.document);
      }
    })
  );

  // Auto-connect device log if configured
  const config = vscode.workspace.getConfiguration('angnative');
  if (config.get('autoConnectDeviceLog')) {
    deviceCommands.connectDeviceLog();
  }

  // Set context for when AngNative project is detected
  updateProjectContext(context);

  console.log('AngNative extension activated successfully');
}

function isAngNativeFile(document: vscode.TextDocument): boolean {
  const fileName = document.fileName;
  return fileName.includes('angnative.config.json') ||
         fileName.endsWith('.component.ts') ||
         fileName.endsWith('.component.html') ||
         fileName.endsWith('.component.scss') ||
         fileName.endsWith('.component.css');
}

async function updateProjectContext(context: vscode.ExtensionContext): Promise<void> {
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
  } else if (hasAngNativePackage.length > 0) {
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
      } catch (e) {
        // Ignore parse errors
      }
    }
  }

  await vscode.commands.executeCommand('setContext', 'angnative.hasProject', hasAngNative);
}

export function deactivate() {
  console.log('AngNative extension deactivated');
  deviceLogProvider?.dispose();
  devicesProvider?.dispose();
  hmrProvider?.dispose();
  schemaProvider?.dispose();
}