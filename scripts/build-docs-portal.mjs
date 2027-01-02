#!/usr/bin/env node
/**
 * build-docs-portal.mjs — generate a static, curated docs portal.
 *
 * Node stdlib only. It does not rewrite any source doc: each entry carries an
 * explicit honesty label (current / historical snapshot / phase evidence), so
 * dated gate numbers are never presented as today's truth. The gitignored
 * dist/showcases/market-pulse report is summarised instead of linked.
 */

import { mkdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, join, relative } from 'path';

const ROOT = process.cwd();
const SOURCE_BASE = 'https://github.com/moidiqbal/angnative/blob/master/';
const OUT_DIR = join(ROOT, 'docs', 'portal');
const INDEX = join(OUT_DIR, 'index.html');
const MANIFEST = join(OUT_DIR, 'manifest.json');

/** id, title, repo-relative path, honesty label, optional note. */
const GROUPS = [
  {
    title: 'Start here',
    entries: [
      ['status', 'Current status (single source of truth)', 'STATUS.md', 'current', 'Latest verified gates and scope limits.'],
      ['readme', 'README / quick start', 'README.md', 'current', 'Entry point, platform matrix and evidence links.'],
      ['roadmap', 'Roadmap', 'docs/ROADMAP.md', 'current', 'Phase history and remaining work.'],
      ['contributors', 'Contributors & sponsors', 'docs/CONTRIBUTORS.md', 'current', 'Recognition register; no unconsented names.'],
    ],
  },
  {
    title: 'Guarantees & compatibility',
    entries: [
      ['unsupported', 'Unsupported / not-yet-tested register', 'docs/UNSUPPORTED-FEATURES.md', 'current register', 'Every "not yet" is written down; nothing here is a "works" claim.'],
      ['showcase-tracker', 'Showcase tracker', 'docs/SHOWCASE-TRACKER.md', 'current tracker', '10 labelled native showcases; v0.4.0 numbers are marked historical.'],
      ['compat', 'Library compatibility', 'docs/COMPATIBILITY.md', 'current', 'Native reimplementations are labelled, not unmodified DOM libraries.'],
      ['ecosystem', 'Ecosystem compatibility matrix', 'docs/ECOSYSTEM-COMPATIBILITY.md', 'current', '11-category matrix with explicit limits.'],
      ['verification', 'Verification report (2026-11-21)', 'docs/VERIFICATION-REPORT.md', 'historical snapshot', 'Machine-specific earlier counts; superseded by STATUS and release notes.'],
      ['compat-evidence', 'Compatibility evidence (Phase 4)', 'docs/COMPATIBILITY-EVIDENCE.md', 'historical snapshot', 'The document itself flags stale rows; do not read as current.'],
    ],
  },
  {
    title: 'Architecture & decisions',
    entries: [
      ['architecture', 'Architecture blueprint', 'docs/ARCHITECTURE.md', 'current', 'Host engine, renderer, platform shells.'],
      ['adr-0001', 'ADR 0001 — Taffy layout adapter', 'docs/adr/0001-taffy-0151-layout-adapter.md', 'decision record', 'Historical adapter decision; version numbers reflect their date.'],
      ['adr-0002', 'ADR 0002 — Taffy 0.16 upgrade', 'docs/adr/0002-taffy-016-upgrade.md', 'decision record', 'Layout engine upgrade and verification.'],
      ['adr-0003', 'ADR 0003 — zero WebView showcases', 'docs/adr/0003-zero-webview-showcases.md', 'decision record', 'DOM/CSS libraries are design references, never bundled.'],
      ['adr-0004', 'ADR 0004 — native reimplementation labelling', 'docs/adr/0004-native-reimplementation-labelling.md', 'decision record', 'ecosystem-core is the only Angular-driven shell; 9 stay imperative.'],
      ['adr-0005', 'ADR 0005 — shared native UI core', 'docs/adr/0005-shared-native-ui-core.md', 'decision record', 'One factory, eight callbacks, pluggable viewCreator.'],
    ],
  },
  {
    title: 'Build & runtime guides',
    entries: [
      ['android-build', 'Android build guide', 'docs/ANDROID-BUILD.md', 'guide', 'SDK/NDK, JNI, Gradle.'],
      ['ios-build', 'iOS build guide', 'docs/IOS-BUILD.md', 'guide', 'Simulator path verified by Ammar; xtool path unverified.'],
      ['event-bridge', 'Event bridge', 'docs/EVENT-BRIDGE.md', 'guide', 'Native events into Angular listeners.'],
    ],
  },
  {
    title: 'Phase evidence (scoped claims)',
    entries: [
      ['phase-05', 'Phase 0.5 fresh-checkout follow-up', 'docs/evidence/PHASE-0.5-FRESH-CHECKOUT-FOLLOWUP.md', 'phase evidence', 'Local replay, not a hosted CI run.'],
      ['phase-061', 'Phase 0.6.1 component harness', 'docs/evidence/PHASE-0.6.1-COMPONENT-HARNESS.md', 'phase evidence', 'Node-only; no emulator/WebView/QuickJS.'],
      ['phase-062', 'Phase 0.6.2 durable storage', 'docs/evidence/PHASE-0.6.2-DURABLE-STORAGE.md', 'phase evidence', 'Unix-tested crash safety; no SQLite/encryption claim.'],
      ['phase-063', 'Phase 0.6.3 capability tokens', 'docs/evidence/PHASE-0.6.3-CAPABILITY-PLUGINS.md', 'phase evidence', 'Contract layer only; no device plugin.'],
      ['phase-064', 'Phase 0.6.4 quality/docs', 'docs/evidence/PHASE-0.6.4-QUALITY-DOCS.md', 'phase evidence', 'On-demand reviewer, not a daemon.'],
      ['phase-071', 'Phase 0.7.1 gate truth', 'docs/evidence/PHASE-0.7.1-GATE-TRUTH.md', 'phase evidence', 'Validator, CLI test command, contributors register.'],
      ['phase-072', 'Phase 0.7.2 HMR wiring', 'docs/evidence/PHASE-0.7.2-HMR-WIRING.md', 'phase evidence', 'Web opt-in + JNI call site; no device reload.'],
      ['phase-073', 'Phase 0.7.3 design system', 'docs/evidence/PHASE-0.7.3-DESIGN-SYSTEM.md', 'phase evidence', 'Theme lookup + na-data-grid contract; no device virtualization.'],
      ['phase-074', 'Phase 0.7.4 docs portal', 'docs/evidence/PHASE-0.7.4-DOCS-PORTAL.md', 'phase evidence', 'This portal generator and link checker.'],
      ['phase-081', 'Phase 0.8.1 accessibility & truth', 'docs/evidence/PHASE-0.8.1-ACCESSIBILITY-AND-TRUTH.md', 'phase evidence', 'Contract keys and local mapping; no device accessibility claim.'],
      ['phase-082', 'Phase 0.8.2 primitive promotion', 'docs/evidence/PHASE-0.8.2-PRIMITIVE-PROMOTION.md', 'phase evidence', 'na-chart / na-calendar contract + API; no Canvas/device rendering claim.'],
      ['phase-083', 'Phase 0.8.3 capability registry', 'docs/evidence/PHASE-0.8.3-CAPABILITY-REGISTRY.md', 'phase evidence', 'Contract-only probe tasks; no device plugin or new ABI.'],
      ['device-hmr', 'Physical device HMR + instrumentation', 'docs/evidence/DEVICE-HMR-VERIFICATION.md', 'device evidence', 'OnePlus CPH2551: 10 instrumentation tests and live SSE reload; no latency claim.'],
      ['device-runs', 'Physical device runs 2026-11-30', 'docs/evidence/DEVICE-RUNS-2026-11-30.md', 'device evidence', '19 Android tests, live HMR reconnect/replay, read-only foldable geometry.'],
      ['phase-091', 'Phase 0.9.1 truth + HMR daemon', 'docs/evidence/PHASE-0.9.1-TRUTH-AND-HMR-DAEMON.md', 'phase evidence', 'Tracker corrections, reconnect/replay and bound-port CLI instructions.'],
      ['phase-092', 'Phase 0.9.2 na-rich-text', 'docs/evidence/PHASE-0.9.2-RICH-TEXT.md', 'phase evidence', 'Contract/API promotion; no Spannable or device rendering claim.'],
      ['phase-093', 'Phase 0.9.3 device evidence deferred', 'docs/evidence/PHASE-0.9.3-DEVICE-EVIDENCE-DEFERRED.md', 'phase evidence', 'OnePlus detached; a11y/foldable device run not executed.'],
      ['phase-101', 'Phase 0.10.1 Cupertino themes', 'docs/evidence/PHASE-0.10.1-CUPERTINO-THEMES.md', 'phase evidence', 'Sixth preset + ThemeSwitch descriptor; no iOS runtime claim.'],
      ['phase-102', 'Phase 0.10.2 na-card', 'docs/evidence/PHASE-0.10.2-CARD.md', 'phase evidence', 'Composite contract/API; no Material/Cupertino rendering claim.'],
      ['phase-103', 'Phase 0.10.3 hosted portal', 'docs/evidence/PHASE-0.10.3-PORTAL-PAGES.md', 'phase evidence', 'GitHub Pages workflow; hosted run 46307667369 (success).'],
      ['phase-111', 'Phase 0.11.1 theme switch', 'docs/evidence/PHASE-0.11.1-THEME-SWITCH.md', 'phase evidence', 'Kotlin resolver + factory consumer; no OS dark-mode claim.'],
      ['phase-112', 'Phase 0.11.2 payload validation', 'docs/evidence/PHASE-0.11.2-PAYLOAD-VALIDATION.md', 'phase evidence', 'Shape validation + diagnostics for promoted primitives; no rendering claim.'],
      ['phase-113', 'Phase 0.11.3 task envelope', 'docs/evidence/PHASE-0.11.3-TASK-ENVELOPE.md', 'phase evidence', 'Declarative capability probe tasks; no device API or ABI change.'],
      ['ios-sim', 'iOS Simulator verification', 'docs/evidence/IOS-SIMULATOR.md', 'scoped evidence', 'Simulator only; physical iPhone not run.'],
      ['hmr-binary', 'HMR / ANB1 binary protocol', 'docs/evidence/HMR-ZEROCOPY-BINARY-PROTOCOL.md', 'scoped evidence', 'No speed-superiority claim.'],
    ],
  },
  {
    title: 'Releases (snapshots)',
    entries: [
      ['v0110', 'v0.11.0 release notes', 'docs/releases/v0.11.0.md', 'latest release', 'Current recommended snapshot; links to Phase 0.11 evidence.'],
      ['v0100', 'v0.10.0 release notes', 'docs/releases/v0.10.0.md', 'historical release', 'Phase 0.10 snapshot, superseded by v0.11.0.'],
      ['v090', 'v0.9.0 release notes', 'docs/releases/v0.9.0.md', 'historical release', 'Phase 0.9 snapshot, superseded by v0.10.0.'],
      ['v080', 'v0.8.0 release notes', 'docs/releases/v0.8.0.md', 'historical release', 'Phase 0.8 snapshot, superseded by v0.9.0.'],
      ['v070', 'v0.7.0 release notes', 'docs/releases/v0.7.0.md', 'historical release', 'Phase 0.7 snapshot, superseded by v0.9.0.'],
      ['v050', 'v0.5.0 release notes', 'docs/releases/v0.5.0.md', 'historical release', 'Phase 0.5/0.6 snapshot, superseded by v0.8.0.'],
      ['v040', 'v0.4.0 release notes', 'docs/releases/v0.4.0.md', 'historical release', 'Numbers are that release snapshot, not today.'],
      ['v030', 'v0.3.0 release notes', 'docs/releases/v0.3.0.md', 'historical release', 'Earlier snapshot.'],
    ],
  },
];

const SHOWCASE = {
  id: 'market-pulse',
  title: 'MarketPulse (curated showcase summary)',
  path: 'docs/evidence/ANDROID-MARKETPULSE.md',
  label: 'native reimplementation — physical OnePlus evidence',
  note: 'Coinbase matches → 30m OHLC; no REST/history; no real-time guarantee. The detailed compatibility report lives in gitignored dist/ and is deliberately not linked.',
};

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function assertExists(relPath) {
  const full = join(ROOT, relPath);
  try {
    readFileSync(full);
  } catch {
    throw new Error(`Portal source missing: ${relPath}`);
  }
}

const manifest = [];
const sections = [];

for (const group of GROUPS) {
  const cards = group.entries.map(([id, title, path, label, note]) => {
    assertExists(path);
    manifest.push({ id, title, path, label, note });
    // Pages serves only docs/portal; relative ../../ links would 404 there.
    // Point entries at the canonical GitHub source paths instead.
    const href = `${SOURCE_BASE}${path.split('\\').join('/')}`;
    return `      <li><a href="${escapeHtml(href)}">${escapeHtml(title)}</a> <span class="label">${escapeHtml(label)}</span>${note ? `<p>${escapeHtml(note)}</p>` : ''}</li>`;
  }).join('\n');
  sections.push(`    <section><h2>${escapeHtml(group.title)}</h2>\n<ul>\n${cards}\n</ul></section>`);
}

assertExists(SHOWCASE.path);
manifest.push(SHOWCASE);
const showcaseHref = `${SOURCE_BASE}${SHOWCASE.path.split('\\').join('/')}`;
sections.push(`    <section><h2>Showcase</h2>\n<ul>\n      <li><a href="${escapeHtml(showcaseHref)}">${escapeHtml(SHOWCASE.title)}</a> <span class="label">${escapeHtml(SHOWCASE.label)}</span><p>${escapeHtml(SHOWCASE.note)}</p></li>\n</ul></section>`);

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>AngNative docs portal</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 960px; margin: 2rem auto; padding: 0 1rem; line-height: 1.5; }
    h1 { font-size: 1.8rem; }
    section { margin-top: 1.75rem; }
    li { margin-bottom: 0.75rem; }
    .label { color: #475569; font-size: 0.85em; }
    p { margin: 0.15rem 0 0; color: #334155; }
  </style>
</head>
<body>
  <h1>AngNative docs portal</h1>
  <p>Curated entry point generated by <code>scripts/build-docs-portal.mjs</code>.
  Labels distinguish current truth from historical snapshots and phase-scoped
  evidence. STATUS.md remains the single source of truth.</p>
${sections.join('\n')}
</body>
</html>
`;

mkdirSync(dirname(INDEX), { recursive: true });
writeFileSync(INDEX, html, 'utf8');
writeFileSync(MANIFEST, `${JSON.stringify({ generatedBy: 'scripts/build-docs-portal.mjs', entries: manifest }, null, 2)}\n`, 'utf8');
console.log(`[docs-portal] wrote ${relative(ROOT, INDEX)} and ${relative(ROOT, MANIFEST)} (${manifest.length} entries)`);
