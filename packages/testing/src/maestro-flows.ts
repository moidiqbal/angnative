/**
 * Validate the project's typed Maestro smoke flows and serialize them to YAML.
 * IDs come from the application's accessibility contract. Checking the running
 * app and collecting screenshots still requires the Maestro CLI and a device.
 */
export const MAESTRO_AREAS = ['login', 'validation', 'navigation', 'dropdowns', 'rtl', 'back'] as const;
export type MaestroArea = typeof MAESTRO_AREAS[number];

export interface MaestroSelector {
  readonly id: string;
  readonly above?: MaestroSelector;
  readonly below?: MaestroSelector;
  readonly leftOf?: MaestroSelector;
  readonly rightOf?: MaestroSelector;
}

export type MaestroStep =
  | { readonly launchApp: { readonly clearState?: boolean } }
  | { readonly tapOn: MaestroSelector }
  | { readonly inputText: string }
  | { readonly assertVisible: MaestroSelector }
  | { readonly assertNotVisible: MaestroSelector }
  | { readonly takeScreenshot: string }
  | 'back'
  | 'hideKeyboard'
  | { readonly scrollUntilVisible: {
      readonly element: MaestroSelector;
      readonly direction: 'DOWN' | 'UP' | 'LEFT' | 'RIGHT';
    } }
  | { readonly runFlow: {
      readonly when?: { readonly visible: MaestroSelector };
      readonly commands: readonly MaestroStep[];
    } };

export interface MaestroFlow {
  readonly id: string;
  readonly area: MaestroArea;
  readonly appId: string;
  readonly file: string;
  /** Maestro runs this hook on both success and failure. */
  readonly onFlowComplete: readonly MaestroStep[];
  readonly steps: readonly MaestroStep[];
}

export interface MaestroFlowIssue {
  readonly flowId: string;
  readonly code: 'MISSING_AREA_FLOW' | 'DUPLICATE_ID' | 'DUPLICATE_FILE'
    | 'MISSING_LAUNCH_APP' | 'MISSING_STEP_SCREENSHOT' | 'MISSING_FAILURE_SCREENSHOT'
    | 'UNKNOWN_TEST_ID' | 'INVALID_FILE_PATH' | 'MISSING_BACK_STEP' | 'MISSING_APP_ID';
  readonly message: string;
}

function visitSelector(selector: MaestroSelector, visit: (id: string) => void): void {
  visit(selector.id);
  for (const position of ['above', 'below', 'leftOf', 'rightOf'] as const) {
    const anchor = selector[position];
    if (anchor) visitSelector(anchor, visit);
  }
}

function visitSteps(steps: readonly MaestroStep[], visit: (id: string) => void): void {
  for (const step of steps) {
    if (typeof step === 'string') continue;
    if ('tapOn' in step) visitSelector(step.tapOn, visit);
    if ('assertVisible' in step) visitSelector(step.assertVisible, visit);
    if ('assertNotVisible' in step) visitSelector(step.assertNotVisible, visit);
    if ('scrollUntilVisible' in step) visitSelector(step.scrollUntilVisible.element, visit);
    if ('runFlow' in step) {
      const { when, commands } = step.runFlow;
      if (when) visitSelector(when.visible, visit);
      visitSteps(commands, visit);
    }
  }
}

function isScreenshot(step: MaestroStep): boolean {
  return typeof step !== 'string' && 'takeScreenshot' in step && step.takeScreenshot.trim().length > 0;
}

/** Validate coverage and unconditional checkpoints before writing any files. */
export function validateMaestroFlows(
  flows: readonly MaestroFlow[],
  testIds: Iterable<string>,
  requiredAreas: readonly MaestroArea[] = MAESTRO_AREAS,
): MaestroFlowIssue[] {
  const issues: MaestroFlowIssue[] = [];
  const ids = new Set(testIds);
  const seenIds = new Set<string>();
  const seenFiles = new Set<string>();
  for (const area of requiredAreas) {
    if (!flows.some(flow => flow.area === area)) {
      issues.push({ flowId: area, code: 'MISSING_AREA_FLOW', message: 'Missing flow for ' + area });
    }
  }
  for (const flow of flows) {
    const issue = (code: MaestroFlowIssue['code'], message: string) =>
      issues.push({ flowId: flow.id, code, message });
    if (seenIds.has(flow.id)) issue('DUPLICATE_ID', 'Duplicate flow id ' + flow.id);
    if (seenFiles.has(flow.file)) issue('DUPLICATE_FILE', 'Duplicate file ' + flow.file);
    seenIds.add(flow.id);
    seenFiles.add(flow.file);
    if (!flow.appId.trim()) issue('MISSING_APP_ID', 'Provide an app ID');
    if (!/^[a-zA-Z0-9_-]+$/.test(flow.id) || !MAESTRO_AREAS.includes(flow.area)
        || flow.file !== '.maestro/' + flow.area + '/' + flow.id + '.yaml') {
      issue('INVALID_FILE_PATH', 'Expected .maestro/<area>/<id>.yaml');
    }
    const first = flow.steps[0];
    if (!first || typeof first === 'string' || !('launchApp' in first)) {
      issue('MISSING_LAUNCH_APP', 'First step must launch the app');
    }
    if (!flow.steps.some(isScreenshot)) issue('MISSING_STEP_SCREENSHOT', 'Missing checkpoint screenshot');
    if (!flow.onFlowComplete.some(isScreenshot)) {
      issue('MISSING_FAILURE_SCREENSHOT', 'Capture a screenshot on completion, including failures');
    }
    if (flow.area === 'back' && !flow.steps.includes('back')) {
      issue('MISSING_BACK_STEP', 'Back flow must exercise back navigation');
    }
    const check = (id: string) => {
      if (!ids.has(id)) issue('UNKNOWN_TEST_ID', 'Unknown selector id ' + id);
    };
    visitSteps(flow.steps, check);
    visitSteps(flow.onFlowComplete, check);
  }
  return issues;
}

/** Render one flow with JSON-style inline YAML values to preserve quoting. */
export function renderMaestroFlow(flow: MaestroFlow, testIds: Iterable<string>): string {
  const issues = validateMaestroFlows([flow], testIds, [flow.area]);
  if (issues.length) throw new Error(issues.map(issue => issue.message).join('\n'));
  return [
    'appId: ' + JSON.stringify(flow.appId),
    'onFlowComplete:',
    ...flow.onFlowComplete.map(step => '  - ' + JSON.stringify(step)),
    '---',
    ...flow.steps.map(step => '- ' + JSON.stringify(step)),
    '',
  ].join('\n');
}
