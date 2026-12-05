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
exports.AngNativeSchemaProvider = void 0;
const vscode = __importStar(require("vscode"));
const path = __importStar(require("path"));
class AngNativeSchemaProvider {
    schema = null;
    diagnosticCollection;
    schemaPath;
    constructor(context) {
        this.diagnosticCollection = vscode.languages.createDiagnosticCollection('angnative');
        this.schemaPath = path.join(context.extensionPath, 'schemas', 'angnative-components.schema.json');
        this.loadSchema();
    }
    async loadSchema() {
        try {
            const schemaFile = vscode.Uri.file(this.schemaPath);
            const content = await vscode.workspace.fs.readFile(schemaFile);
            this.schema = JSON.parse(content.toString());
            console.log('AngNative schema loaded');
        }
        catch (e) {
            console.warn('Could not load AngNative schema:', e);
        }
    }
    async validateDocument(document) {
        if (!this.schema) {
            await this.loadSchema();
        }
        if (!this.schema)
            return;
        const diagnostics = [];
        if (document.fileName.endsWith('.component.ts')) {
            this.validateComponentTS(document, diagnostics);
        }
        else if (document.fileName.endsWith('.component.html')) {
            this.validateComponentHTML(document, diagnostics);
        }
        this.diagnosticCollection.set(document.uri, diagnostics);
    }
    validateComponentTS(document, diagnostics) {
        const text = document.getText();
        // Check for AngNative component decorator
        const componentRegex = /@Component\s*\(\s*\{[^}]*selector\s*:\s*['"`]([^'"`]+)['"`]/g;
        let match;
        while ((match = componentRegex.exec(text)) !== null) {
            const selector = match[1];
            if (selector.startsWith('na-') || selector.startsWith('ng-')) {
                // This is an AngNative component, validate inputs/outputs
                this.validateComponentProperties(text, selector, diagnostics);
            }
        }
    }
    validateComponentHTML(document, diagnostics) {
        const text = document.getText();
        // Find all na-* elements
        const elementRegex = /<(na-[a-z-]+)([^>]*)>/g;
        let match;
        while ((match = elementRegex.exec(text)) !== null) {
            const tagName = match[1];
            const attributes = match[2];
            if (this.schema?.components[tagName]) {
                const component = this.schema.components[tagName];
                // Check required inputs
                for (const input of component.inputs) {
                    if (input.required) {
                        const attrRegex = new RegExp(`${input.name}\\s*=`);
                        if (!attrRegex.test(attributes)) {
                            const startPos = document.positionAt(match.index + match[0].indexOf(tagName) + tagName.length);
                            const endPos = document.positionAt(match.index + match[0].length);
                            const range = new vscode.Range(startPos, endPos);
                            diagnostics.push(new vscode.Diagnostic(range, `Required input '${input.name}' is missing on <${tagName}>`, vscode.DiagnosticSeverity.Error));
                        }
                    }
                }
                // Validate input types (basic)
                const attrRegex = /([a-zA-Z-]+)\s*=\s*["'`]([^"'`]*)["'`]/g;
                let attrMatch;
                while ((attrMatch = attrRegex.exec(attributes)) !== null) {
                    const attrName = attrMatch[1];
                    const attrValue = attrMatch[2];
                    const inputDef = component.inputs.find(i => i.name === attrName);
                    if (inputDef) {
                        if (inputDef.type === 'number' && isNaN(Number(attrValue))) {
                            const startPos = document.positionAt(match.index + attributes.indexOf(attrMatch[0]));
                            const endPos = document.positionAt(match.index + attributes.indexOf(attrMatch[0]) + attrMatch[0].length);
                            diagnostics.push(new vscode.Diagnostic(new vscode.Range(startPos, endPos), `Input '${attrName}' expects a number, got '${attrValue}'`, vscode.DiagnosticSeverity.Warning));
                        }
                        if (inputDef.type === 'boolean' && attrValue !== 'true' && attrValue !== 'false') {
                            const startPos = document.positionAt(match.index + attributes.indexOf(attrMatch[0]));
                            const endPos = document.positionAt(match.index + attributes.indexOf(attrMatch[0]) + attrMatch[0].length);
                            diagnostics.push(new vscode.Diagnostic(new vscode.Range(startPos, endPos), `Input '${attrName}' expects a boolean, got '${attrValue}'`, vscode.DiagnosticSeverity.Warning));
                        }
                    }
                }
            }
        }
    }
    validateComponentProperties(text, selector, diagnostics) {
        // Check for @Input and @Output decorators
        const inputRegex = /@Input\s*\(\s*['"`]?([^'"`)]*)['"`]?\s*\)\s*(\w+)\s*:\s*(\w+)/g;
        let match;
        while ((match = inputRegex.exec(text)) !== null) {
            const alias = match[1] || match[2];
            const propName = match[2] || match[3];
            const propType = match[3] || match[4];
            // Could add more validation here
        }
        const outputRegex = /@Output\s*\(\s*['"`]?([^'"`)]*)['"`]?\s*\)\s*(\w+)\s*:\s*(\w+)/g;
        while ((match = outputRegex.exec(text)) !== null) {
            // Validate outputs
        }
    }
    dispose() {
        this.diagnosticCollection.dispose();
    }
}
exports.AngNativeSchemaProvider = AngNativeSchemaProvider;
//# sourceMappingURL=schemaProvider.js.map