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
exports.findAngNativeConfig = exports.getProjectRoot = exports.getConfig = void 0;
const vscode = __importStar(require("vscode"));
function getConfig() {
    const config = vscode.workspace.getConfiguration('angnative');
    return {
        hmrPort: config.get('hmrPort', 4201),
        autoConnectDeviceLog: config.get('autoConnectDeviceLog', true),
        defaultPlatform: config.get('defaultPlatform', 'android')
    };
}
exports.getConfig = getConfig;
function getProjectRoot() {
    const folders = vscode.workspace.workspaceFolders;
    return folders?.[0];
}
exports.getProjectRoot = getProjectRoot;
async function findAngNativeConfig() {
    const workspaceFolder = getProjectRoot();
    if (!workspaceFolder)
        return undefined;
    const configFiles = await vscode.workspace.findFiles(new vscode.RelativePattern(workspaceFolder, 'angnative.config.json'), '**/node_modules/**', 1);
    return configFiles[0]?.fsPath;
}
exports.findAngNativeConfig = findAngNativeConfig;
//# sourceMappingURL=config.js.map