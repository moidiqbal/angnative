import * as vscode from 'vscode';
export declare class AngNativeSchemaProvider {
    private schema;
    private diagnosticCollection;
    private schemaPath;
    constructor(context: vscode.ExtensionContext);
    private loadSchema;
    validateDocument(document: vscode.TextDocument): Promise<void>;
    private validateComponentTS;
    private validateComponentHTML;
    private validateComponentProperties;
    dispose(): void;
}
//# sourceMappingURL=schemaProvider.d.ts.map