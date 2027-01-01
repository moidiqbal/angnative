/**
 * scan.test.mjs — tests for the 24-07 migration scanner first slice.
 *
 * Primary runner (task requirement):
 *   node --test scripts/compat/scan.test.mjs
 *
 * The repo's root Vitest config also collects *.test.mjs, so this file binds
 * to whichever runner is active while keeping every assertion on
 * node:assert/strict. The scanner itself is plain ESM and is imported the same
 * way under both runners.
 */

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  scanSource,
  scanFile,
  scanPaths,
  summarize,
  formatTextReport,
  formatJsonReport,
  parseArgs,
} from './scan.mjs';

// Runner bridge: node:test for `node --test`, Vitest when the root vitest
// config picks this file up. Assertions are node:assert in both.
const runner = process.env.VITEST
  ? await import('vitest')
  : await import('node:test');
const { test, describe } = runner;

const SCANNER = fileURLToPath(new URL('./scan.mjs', import.meta.url));
const COMPAT_DIR = dirname(SCANNER);
const REPO_ROOT = resolve(COMPAT_DIR, '..', '..');

/* ---------------------------------- helpers ------------------------------ */

function scan(code, filename) {
  return scanSource(code, filename ? { filename } : {});
}

function oneFinding(code, filename) {
  const findings = scan(code, filename);
  assert.equal(
    findings.length,
    1,
    `expected exactly 1 finding, got ${findings.length}: ${findings.map((f) => f.api).join(', ')}`,
  );
  return findings[0];
}

function tempDir() {
  return mkdtempSync(join(tmpdir(), 'angnative-compat-scan-'));
}

function writeTemp(root, name, contents) {
  const file = join(root, name);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, contents, 'utf8');
  return file;
}

function runCli(args) {
  return spawnSync(process.execPath, [SCANNER, ...args], {
    encoding: 'utf8',
    cwd: REPO_ROOT,
  });
}

/* --------------------------- known supported examples -------------------- */

describe('24-07 supported document APIs (low risk)', () => {
  const supported = [
    'createElement',
    'createElementNS',
    'createTextNode',
    'createComment',
    'createDocumentFragment',
    'createEvent',
    'createCustomEvent',
    'adoptNode',
    'importNode',
  ];

  for (const api of supported) {
    test(`document.${api} is reported as supported/low`, () => {
      const finding = oneFinding(`document.${api}();`);
      assert.equal(finding.category, 'document');
      assert.equal(finding.api, `document.${api}`);
      assert.equal(finding.usage, 'call');
      assert.equal(finding.status, 'supported');
      assert.equal(finding.risk, 'low');
      assert.ok(finding.remediation.length > 10);
    });
  }

  test('verified static Document property reads are supported/low', () => {
    for (const property of ['readyState', 'URL', 'compatMode', 'characterSet']) {
      const finding = oneFinding(`const x = document.${property};`);
      assert.equal(finding.api, `document.${property}`);
      assert.equal(finding.usage, 'access');
      assert.equal(finding.status, 'supported');
      assert.equal(finding.risk, 'low');
    }
  });
});

/* ---------------------- known partially supported examples --------------- */

describe('24-07 partial document query APIs (medium risk)', () => {
  const partialQueries = [
    'getElementById',
    'querySelector',
    'querySelectorAll',
    'getElementsByTagName',
    'getElementsByClassName',
  ];

  for (const api of partialQueries) {
    test(`document.${api} is reported as partial/medium`, () => {
      const finding = oneFinding(`document.${api}(".x");`);
      assert.equal(finding.api, `document.${api}`);
      assert.equal(finding.status, 'partial');
      assert.equal(finding.risk, 'medium');
      assert.match(finding.adapter, /NativeTree|shim|empty|null/i);
      assert.match(finding.remediation, /ViewChild|template|selector|Renderer2/i);
    });
  }

  test('document.body.appendChild keeps the full member path', () => {
    const finding = oneFinding('document.body.appendChild(el);');
    assert.equal(finding.category, 'document');
    assert.equal(finding.api, 'document.body.appendChild');
    assert.equal(finding.risk, 'medium');
    assert.match(finding.remediation, /Renderer2|overlay|host/i);
  });

  test('window.document.getElementById is recognized as a direct document chain', () => {
    const finding = oneFinding('window.document.getElementById("x");');
    assert.equal(finding.category, 'document');
    assert.equal(finding.api, 'document.getElementById');
    assert.equal(finding.line, 1);
  });

  test('bracket notation document["createElement"] is recognized', () => {
    const finding = oneFinding('document["createElement"]("div");');
    assert.equal(finding.api, 'document.createElement');
    assert.equal(finding.risk, 'low');
  });
});

/* ---------------------- known unsupported examples ----------------------- */

describe('24-07 unsupported document APIs (high risk)', () => {
  test('document.execCommand is high/unsupported with clipboard remediation', () => {
    const finding = oneFinding('document.execCommand("copy");');
    assert.equal(finding.api, 'document.execCommand');
    assert.equal(finding.status, 'unsupported');
    assert.equal(finding.risk, 'high');
    assert.match(finding.remediation, /clipboard|adapter/i);
  });

  test('document.getElementsByName is high/unsupported', () => {
    const finding = oneFinding('document.getElementsByName("token");');
    assert.equal(finding.status, 'unsupported');
    assert.equal(finding.risk, 'high');
  });

  test('document.cookie writes are high/unsupported property accesses', () => {
    const finding = oneFinding('document.cookie = "session=abc";');
    assert.equal(finding.api, 'document.cookie');
    assert.equal(finding.usage, 'access');
    assert.equal(finding.status, 'unsupported');
    assert.equal(finding.risk, 'high');
    assert.match(finding.remediation, /storage|HTTP adapter/i);
  });

  test('document.write is a medium-risk no-op', () => {
    const finding = oneFinding('document.write("<p>x</p>");');
    assert.equal(finding.status, 'noop');
    assert.equal(finding.risk, 'medium');
    assert.match(finding.adapter, /no-op/i);
  });
});

/* --------------------------- nativeElement calls ------------------------- */

describe('24-07 nativeElement bridged APIs (medium risk)', () => {
  const mediumCases = {
    focus: 'this.r.nativeElement.focus()',
    blur: 'this.r.nativeElement.blur()',
    getBoundingClientRect: 'this.r.nativeElement.getBoundingClientRect()',
    classList: "this.r.nativeElement.classList.add('on')",
    setAttribute: "this.r.nativeElement.setAttribute('id', 'a')",
    getAttribute: "this.r.nativeElement.getAttribute('id')",
    addEventListener: "this.r.nativeElement.addEventListener('click', handler)",
    querySelector: "this.r.nativeElement.querySelector('.x')",
  };

  for (const [name, snippet] of Object.entries(mediumCases)) {
    test(`nativeElement.${name} is reported as partial/medium`, () => {
      const finding = oneFinding(`${snippet};`);
      assert.equal(finding.category, 'native-element');
      assert.equal(finding.risk, 'medium');
      assert.equal(finding.status, 'partial');
      assert.ok(finding.api.startsWith('nativeElement.'), finding.api);
      assert.ok(finding.remediation.length > 10);
    });
  }

  test('classList.add keeps the full normalized API path', () => {
    const finding = oneFinding("this.r.nativeElement.classList.add('on');");
    assert.equal(finding.api, 'nativeElement.classList.add');
    assert.match(finding.remediation, /Renderer2\.addClass/);
  });

  test('getBoundingClientRect remediation points at the measurement adapter', () => {
    const finding = oneFinding('this.r.nativeElement.getBoundingClientRect();');
    assert.match(finding.adapter, /NativeAccess\.rect|rect/i);
    assert.match(finding.remediation, /measurement adapter|layout/i);
  });
});

describe('24-07 nativeElement unrouted APIs (high risk)', () => {
  const highCases = [
    ['innerHTML', "this.r.nativeElement.innerHTML = '<b>x</b>'"],
    ['style writes', "this.r.nativeElement.style.color = 'red'"],
    ['appendChild', 'this.r.nativeElement.appendChild(child)'],
    ['value writes', "this.r.nativeElement.value = 'x'"],
    ['click', 'this.r.nativeElement.click()'],
    ['remove', 'this.r.nativeElement.remove()'],
  ];

  for (const [name, snippet] of highCases) {
    test(`nativeElement ${name} is high risk`, () => {
      const finding = oneFinding(`${snippet};`);
      assert.equal(finding.category, 'native-element');
      assert.equal(finding.risk, 'high');
      assert.ok(
        ['unsupported', 'unknown'].includes(finding.status),
        `status was ${finding.status}`,
      );
      assert.ok(finding.remediation.length > 10);
    });
  }

  test('direct style mutation specifically recommends Renderer2.setStyle', () => {
    const finding = oneFinding("this.r.nativeElement.style.color = 'red';");
    assert.equal(finding.api, 'nativeElement.style.color');
    assert.match(finding.remediation, /Renderer2\.setStyle/);
  });

  test('appendChild specifically recommends Renderer2.appendChild', () => {
    const finding = oneFinding('this.r.nativeElement.appendChild(child);');
    assert.equal(finding.api, 'nativeElement.appendChild');
    assert.match(finding.remediation, /Renderer2\.appendChild/);
  });
});

describe('24-07 nativeElement escape handling', () => {
  test('a bare .nativeElement passed as an argument is reported once', () => {
    const findings = scan('consume(this.ref.nativeElement);');
    assert.equal(findings.length, 1);
    const finding = findings[0];
    assert.equal(finding.api, 'nativeElement');
    assert.equal(finding.usage, 'access');
    assert.equal(finding.rule, 'angnative/compat/native-element-escape');
    assert.equal(finding.risk, 'medium');
  });

  test('a call chain reports exactly one finding (no duplicate access)', () => {
    const findings = scan('this.el.nativeElement.focus();');
    assert.equal(findings.length, 1);
    assert.equal(findings[0].usage, 'call');
    assert.equal(findings[0].api, 'nativeElement.focus');
  });

  test('a bare nativeElement identifier root is recognized', () => {
    const finding = oneFinding('nativeElement.focus();');
    assert.equal(finding.category, 'native-element');
    assert.equal(finding.api, 'nativeElement.focus');
  });
});

/* ----------------------------- precision tests --------------------------- */

describe('24-07 scanner precision', () => {
  test('Renderer2-only code produces no findings', () => {
    const source = `
      import { Renderer2 } from '@angular/core';
      class Cmp {
        constructor(private renderer: Renderer2) {}
        build() {
          const el = this.renderer.createElement('div');
          this.renderer.addClass(el, 'active');
          this.renderer.setStyle(el, 'color', 'red');
          this.renderer.listen(el, 'click', () => this.onClick());
          this.renderer.appendChild(this.host, el);
          return el;
        }
      }
    `;
    assert.deepEqual(scan(source), []);
  });

  test('non-direct document aliases are not flagged in slice 1', () => {
    assert.deepEqual(scan('myDocument.getElementById("x");'), []);
    assert.deepEqual(scan('this.document.getElementById("x");'), []);
    assert.deepEqual(scan('this.doc.querySelector(".x");'), []);
  });

  test('document/nativeElement text inside comments and strings is ignored', () => {
    const source = `
      // document.execCommand("cut")
      const a = "document.execCommand('copy')";
      const b = 'document.getElementById("x")';
      /* document.createElement("div") */
      const re = /document\\.querySelector/;
    `;
    assert.deepEqual(scan(source), []);
  });

  test('line and column point at the document token', () => {
    const source = ['const a = 1;', '', 'document', '  .getElementById("x");'].join('\n');
    const finding = oneFinding(source);
    assert.equal(finding.line, 3);
    assert.equal(finding.column, 1);
  });

  test('line and column point at the nativeElement token in a multiline chain', () => {
    const source = [
      'class C {',
      '  f() {',
      '    this.el',
      '      .nativeElement',
      '      .focus();',
      '  }',
      '}',
    ].join('\n');
    const finding = oneFinding(source);
    assert.equal(finding.line, 4);
    assert.equal(finding.column, 8);
  });

  test('every finding carries the required report fields', () => {
    const finding = oneFinding('document.getElementById("z");', 'cmp.ts');
    for (const key of [
      'rule', 'category', 'file', 'filename', 'line', 'column', 'api', 'usage',
      'status', 'risk', 'message', 'adapter', 'remediation', 'snippet',
    ]) {
      assert.ok(Object.prototype.hasOwnProperty.call(finding, key), `missing field ${key}`);
    }
    assert.equal(finding.file, 'cmp.ts');
    assert.equal(finding.filename, 'cmp.ts');
    assert.equal(typeof finding.line, 'number');
    assert.equal(typeof finding.column, 'number');
    assert.ok(finding.line >= 1 && finding.column >= 1);
    assert.ok(['low', 'medium', 'high'].includes(finding.risk));
    assert.ok(['supported', 'partial', 'noop', 'unsupported', 'unknown'].includes(finding.status));
    assert.match(finding.snippet, /getElementById/);
  });

  test('filename option is propagated to every finding', () => {
    const findings = scan(
      'document.createElement("a"); this.r.nativeElement.focus();',
      'src/feature/cmp.ts',
    );
    assert.equal(findings.length, 2);
    for (const finding of findings) assert.equal(finding.file, 'src/feature/cmp.ts');
  });

  test('findings are ordered by line then column', () => {
    const source = [
      'this.r.nativeElement.focus();',
      'document.createElement("a");',
      'document.execCommand("x");',
    ].join('\n');
    const findings = scan(source);
    assert.deepEqual(findings.map((f) => f.line), [1, 2, 3]);
  });
});

/* ------------------------------ file system ------------------------------ */

describe('24-07 scanFile / scanPaths', () => {
  test('scanFile reports absolute file path and lines', () => {
    const root = tempDir();
    try {
      const file = writeTemp(
        root,
        'single.ts',
        'document.execCommand("x");\nthis.el.nativeElement.focus();\n',
      );
      const findings = scanFile(file);
      assert.equal(findings.length, 2);
      assert.equal(findings[0].file, file);
      assert.deepEqual(findings.map((f) => f.line), [1, 2]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test('scanPaths walks directories and skips output/dependency/declaration files', () => {
    const root = tempDir();
    try {
      writeTemp(root, 'a.ts', 'document.createElement("a");\n');
      writeTemp(root, join('sub', 'b.ts'), 'document.getElementById("b");\n');
      writeTemp(root, join('node_modules', 'c.ts'), 'document.execCommand("c");\n');
      writeTemp(root, 'skip.d.ts', 'declare const document: any;\n');
      writeTemp(root, 'notes.txt', 'document.execCommand("txt");\n');

      const result = scanPaths([root]);
      const scanned = result.files.map((file) => relative(root, file)).sort();
      assert.deepEqual(scanned, ['a.ts', join('sub', 'b.ts')]);
      assert.equal(result.findings.length, 2);
      assert.deepEqual(
        result.findings.map((f) => f.api).sort(),
        ['document.createElement', 'document.getElementById'],
      );
      assert.equal(result.errors.length, 0);
      assert.equal(result.summary.total, 2);
      assert.equal(result.summary.byRisk.low, 1);
      assert.equal(result.summary.byRisk.medium, 1);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test('scanPaths records unreadable paths as errors', () => {
    const result = scanPaths([join(tempDir(), 'does-not-exist.ts')]);
    assert.equal(result.files.length, 0);
    assert.equal(result.findings.length, 0);
    assert.equal(result.errors.length, 1);
  });
});

/* ------------------------------- formatters ------------------------------ */

describe('24-07 report formatters', () => {
  test('text report contains location, risk and remediation', () => {
    const findings = scan('document.execCommand("x");', 'f.ts');
    const result = { findings, files: ['f.ts'], errors: [], summary: summarize(findings) };
    const text = formatTextReport(result);
    assert.match(text, /f\.ts:1:\d+/);
    assert.ok(text.includes('HIGH'));
    assert.ok(text.includes('document.execCommand'));
    assert.ok(text.includes('remediation:'));
    assert.ok(text.includes('adapter:'));
  });

  test('JSON report round-trips with required fields', () => {
    const findings = scan('this.r.nativeElement.style.opacity = "0";', 'c.ts');
    const result = { findings, files: ['c.ts'], errors: [], summary: summarize(findings) };
    const parsed = JSON.parse(formatJsonReport(result));
    assert.equal(parsed.tool, 'angnative-compat-scan');
    assert.equal(parsed.task, '24-07');
    assert.equal(parsed.summary.total, 1);
    assert.equal(parsed.findings[0].line, 1);
    assert.ok(parsed.findings[0].remediation);
    assert.ok(parsed.findings[0].adapter);
  });

  test('empty report states no usage found', () => {
    const result = { findings: [], files: ['clean.ts'], errors: [], summary: summarize([]) };
    const text = formatTextReport(result);
    assert.match(text, /No direct document/);
  });
});

describe('24-07 parseArgs', () => {
  test('parses flags and paths', () => {
    assert.deepEqual(parseArgs(['--json', '--strict', 'a.ts']), {
      json: true,
      strict: true,
      help: false,
      paths: ['a.ts'],
      unknownFlag: null,
    });
  });

  test('recognizes help', () => {
    assert.equal(parseArgs(['--help']).help, true);
    assert.equal(parseArgs(['-h']).help, true);
  });

  test('captures unknown flags', () => {
    assert.equal(parseArgs(['--bogus']).unknownFlag, '--bogus');
  });
});

/* ---------------------------------- CLI ---------------------------------- */

describe('24-07 CLI', () => {
  test('--help exits 0 and prints usage', () => {
    const result = runCli(['--help']);
    assert.equal(result.status, 0);
    assert.match(result.stdout, /Usage: node scripts\/compat\/scan\.mjs/);
  });

  test('no paths exits 2 with usage on stderr', () => {
    const result = runCli([]);
    assert.equal(result.status, 2);
    assert.match(result.stderr, /Usage/);
  });

  test('unknown flag exits 2', () => {
    const result = runCli(['--does-not-exist']);
    assert.equal(result.status, 2);
    assert.match(result.stderr, /unknown option/);
  });

  test('--json prints a parseable report and exits 0 without --strict', () => {
    const root = tempDir();
    try {
      const file = writeTemp(root, 'high.ts', 'document.execCommand("copy");\n');
      const result = runCli([file, '--json']);
      assert.equal(result.status, 0, result.stderr);
      const report = JSON.parse(result.stdout);
      assert.equal(report.findings.length, 1);
      assert.equal(report.findings[0].risk, 'high');
      assert.equal(report.findings[0].file, file);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test('--strict exits 1 on high risk and 0 on low risk', () => {
    const root = tempDir();
    try {
      const high = writeTemp(root, 'high.ts', 'document.execCommand("copy");\n');
      const low = writeTemp(root, 'low.ts', 'document.createElement("div");\n');

      const highRun = runCli([high, '--strict']);
      assert.equal(highRun.status, 1, highRun.stdout);

      const lowRun = runCli([low, '--strict']);
      assert.equal(lowRun.status, 0, lowRun.stdout);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test('human output includes location, risk and remediation', () => {
    const root = tempDir();
    try {
      const file = writeTemp(root, 'cmp.ts', 'this.el.nativeElement.focus();\n');
      const result = runCli([file]);
      assert.equal(result.status, 0, result.stderr);
      assert.ok(result.stdout.includes('cmp.ts:1:'));
      assert.ok(result.stdout.includes('MEDIUM'));
      assert.ok(result.stdout.includes('nativeElement.focus'));
      assert.ok(result.stdout.includes('remediation:'));
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

/* ------------------------------- dogfood --------------------------------- */

describe('24-07 scanner dogfood', () => {
  const TEST_FILE = fileURLToPath(new URL('./scan.test.mjs', import.meta.url));
  const CDK_FIXTURE = join(COMPAT_DIR, 'cdk-autofill.ts');

  test('scanner and its test produce no findings on themselves', () => {
    // Explicit paths keep this hermetic even while sibling compat probes are
    // added by other tasks.
    const result = scanPaths([SCANNER, TEST_FILE]);
    assert.equal(result.errors.length, 0, JSON.stringify(result.errors));
    assert.equal(result.files.length, 2);
    assert.deepEqual(
      result.findings.map((f) => `${f.file}:${f.line} ${f.api}`),
      [],
    );
  });

  test('the real Angular/CDK compat fixture parses without scan errors', () => {
    const result = scanPaths([CDK_FIXTURE]);
    assert.equal(result.errors.length, 0, JSON.stringify(result.errors));
    assert.equal(result.files.length, 1);
    assert.ok(Array.isArray(result.findings));
  });
});
