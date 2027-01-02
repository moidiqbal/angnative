import { spawn } from 'node:child_process';

// Each probe gets a fresh Node realm to isolate Angular globals and fake hosts.
const standalone = [
  'form-array', 'form-composition', 'signal-check', 'mat-slide',
  'cdk', 'compiled', 'form-submit', 'forms', 'forms-number', 'ng-model', 'signal-forms',
  'material', 'mat-field', 'mat-checkbox', 'mat-table', 'overlay',
  'dialog-service', 'prime-input', 'prime-select', 'zorro-input',
];
const shared = ['form-nested', 'forms-cross', 'mat-errors', 'mat-list', 'mat-radio', 'mat-select', 'mat-progress',
  'prime-area', 'prime-btn', 'prime-check', 'prime-toggle', 'zorro-check', 'zorro-radio', 'zorro-switch'];
const all = [...standalone, ...shared];
const selected = [...new Set(process.argv.slice(2))];
for (const name of selected) {
  if (!all.includes(name)) throw Error('Unknown probe ' + name + '. Available probes: ' + all.join(', '));
}
const probes = selected.length ? selected : all;
const queue = [...probes];
const failed = [];
async function worker() {
  while (queue.length) {
    const name = queue.shift();
    const args = shared.includes(name)
      ? ['scripts/run-compat-probe.mjs', name]
      : ['scripts/verify-compat-' + name + '.mjs'];
    const ok = await new Promise(resolve => {
      const child = spawn(process.execPath, args, { stdio: 'inherit', timeout: 60000 });
      child.on('error', error => { console.error(name, error); resolve(false); });
      child.on('close', code => resolve(code === 0));
    });
    if (!ok) failed.push(name);
    console.log(ok ? 'PASS' : 'FAIL', name);
  }
}
await Promise.all(Array.from({ length: Math.min(3, probes.length) }, worker));
console.log(probes.length - failed.length, 'of', probes.length, 'renderer probes passed');
if (failed.length) {
  console.error('Failed probes', failed);
  process.exitCode = 1;
}
