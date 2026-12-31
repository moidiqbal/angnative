// Optional interoperability test. Install webpack@5 under dist/fed-tools first.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import * as angular from '@angular/core';
import { containerLoader } from '../packages/federation/dist/web.js';
import { Federation } from '../packages/federation/dist/index.js';

const require = createRequire(resolve('dist/fed-tools/package.json'));
const webpack = require('webpack');
const version = angular.VERSION.full;
const compiler = webpack({
  mode: 'development', devtool: false, target: 'node', entry: {},
  output: { path: resolve('dist/fed-webpack'), chunkFilename: '[id].cjs' },
  plugins: [new webpack.container.ModuleFederationPlugin({
    name: 'finance', filename: 'remoteEntry.cjs', library: { type: 'commonjs2' },
    exposes: { './Screen': './dist/federation-aot/finance.js' },
    shared: { '@angular/core': { import: false, singleton: true, strictVersion: true, requiredVersion: version } },
  })],
});
await new Promise((resolve, reject) => compiler.run((error, stats) => {
  compiler.close(() => {});
  if (error || stats.hasErrors()) reject(error || Error(stats.toString({ all: false, errors: true })));
  else resolve();
}));
const container = require('../fed-webpack/remoteEntry.cjs');
let shared = false;
const scope = { '@angular/core': { [version]: {
  from: 'host', get() { shared = true; return () => angular; },
} } };
const entry = { name: 'finance', version: '1.0.0', path: 'finance', angular: version, sha256: '1'.repeat(64) };
const app = new Federation({ protocol: 1, entries: [entry] },
  containerLoader(container, scope, './Screen'), () => () => {});
const [route] = await app.routes()[0].loadChildren();
assert.equal(angular.reflectComponentType(route.component).selector, 'finance-home');
assert.equal(shared, true);
app.close();
console.log('PASS real Webpack 5 container and shared Angular singleton');
