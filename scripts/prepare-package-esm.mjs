/**
 * The workspace compiles TypeScript in bundler mode. Node ESM consumers also
 * need explicit file extensions in the generated JS and declaration files.
 * Run from a package directory after its build, before creating the tarball.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import ts from 'typescript';

const dist = resolve('dist');
if (!existsSync(join(dist, 'index.js'))) throw new Error('Build the package before packing it.');

for (const name of readdirSync(dist, { recursive: true })) {
  if (!/\.(?:[cm]?js|d\.ts)$/.test(name) || /\.(?:spec|test)\./.test(name)) continue;
  const file = join(dist, name);
  const source = readFileSync(file, 'utf8');
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest);
  const edits = [];
  function qualify(literal) {
    if (!literal || !ts.isStringLiteral(literal)) return;
    const specifier = literal.text;
    if (!/^\.\.?\//.test(specifier) || /\.(?:[cm]?js|json|node)$/.test(specifier)) return;
    const base = resolve(dirname(file), specifier);
    const suffix = ['.js', '/index.js', '.mjs'].find(ext => existsSync(base + ext));
    if (!suffix) {
      if (name.endsWith('.d.ts') && existsSync(base + '.d.ts')) {
        edits.push([literal.end - 1, '.js']);
        return;
      }
      throw new Error('Missing package import ' + specifier + ' in ' + name);
    }
    edits.push([literal.end - 1, suffix]);
  }
  function visit(node) {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) qualify(node.moduleSpecifier);
    if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) qualify(node.arguments[0]);
    if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) qualify(node.argument.literal);
    ts.forEachChild(node, visit);
  }
  visit(tree);
  let result = source;
  for (const [offset, suffix] of edits.reverse()) {
    result = result.slice(0, offset) + suffix + result.slice(offset);
  }
  if (result !== source) writeFileSync(file, result);
}
