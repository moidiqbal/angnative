import { spawnSync } from 'node:child_process';

// Run each probe in a fresh Node realm to isolate Angular globals and fake hosts.
const probes = [
  'form-array', 'form-composition', 'signal-check', 'mat-slide',
  'cdk', 'compiled', 'form-submit', 'forms', 'forms-number', 'ng-model', 'signal-forms',
  'material', 'mat-field', 'mat-checkbox', 'mat-table', 'overlay',
  'dialog-service', 'prime-input', 'prime-select', 'zorro-input',
];
const failed = [];
for (const name of probes) {
  const child = spawnSync(process.execPath, ['scripts/verify-compat-' + name + '.mjs'],
    { stdio: 'inherit', timeout: 60000 });
  if (child.error) console.error(child.error);
  if (child.status !== 0) failed.push(name);
}
console.log(probes.length - failed.length, 'of', probes.length, 'renderer probes passed');
if (failed.length) {
  console.error('Failed probes', failed);
  process.exitCode = 1;
}
