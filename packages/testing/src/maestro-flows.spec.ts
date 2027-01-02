import { describe, expect, it } from 'vitest';
import {
  MAESTRO_AREAS, renderMaestroFlow, validateMaestroFlows,
  type MaestroArea, type MaestroFlow, type MaestroStep,
} from './maestro-flows';

// Synthetic accessibility IDs test the generator without claiming any installed app exposes them.
const ids = ['email', 'password', 'submit', 'home', 'required', 'orders', 'detail',
  'dropdown', 'country', 'menu', 'toggle-rtl', 'rail', 'content'];
const tap = (id: string) => ({ tapOn: { id } });
const see = (id: string) => ({ assertVisible: { id } });
const hidden = (id: string) => ({ assertNotVisible: { id } });

function fixture(area: MaestroArea, commands: readonly MaestroStep[]): MaestroFlow {
  return {
    id: area,
    appId: 'com.example.demo',
    area,
    file: '.maestro/' + area + '/' + area + '.yaml',
    onFlowComplete: [{ takeScreenshot: area + '-final' }],
    steps: [{ launchApp: { clearState: true } }, ...commands, { takeScreenshot: area + '-checkpoint' }],
  };
}

const login = [
  tap('email'), { inputText: '${EMAIL}' }, tap('password'), { inputText: '${PASSWORD}' },
  'hideKeyboard', tap('submit'), see('home'),
] as const;
const flows: MaestroFlow[] = [
  fixture('login', login),
  fixture('validation', [tap('submit'), see('required'), hidden('home')]),
  fixture('navigation', [...login, tap('orders'), see('orders'), tap('home'), see('home')]),
  fixture('dropdowns', [
    ...login, tap('dropdown'), see('menu'),
    { scrollUntilVisible: { element: { id: 'country' }, direction: 'DOWN' } },
    tap('country'), hidden('menu'),
  ]),
  fixture('rtl', [
    ...login, { assertVisible: { id: 'rail', leftOf: { id: 'content' } } },
    tap('toggle-rtl'), { assertVisible: { id: 'rail', rightOf: { id: 'content' } } },
  ]),
  fixture('back', [...login, tap('orders'), tap('detail'), see('detail'), 'back', see('orders'), hidden('detail')]),
];

describe('Maestro flow generation', () => {
  it('checks all six smoke areas against an application selector inventory', () => {
    expect(validateMaestroFlows(flows, ids)).toEqual([]);
    expect(validateMaestroFlows([], ids).map(i => i.flowId)).toEqual(MAESTRO_AREAS);
  });

  it.each(flows)('emits a standalone $area flow including final capture', flow => {
    const [header, body] = renderMaestroFlow(flow, ids).split('\n---\n');
    expect(header).toBe('appId: "com.example.demo"\nonFlowComplete:\n  - {"takeScreenshot":"' + flow.area + '-final"}');
    const steps = body!.trimEnd().split('\n').map(line => JSON.parse(line.slice(2)));
    expect(steps).toEqual(flow.steps);
  });

  it('escapes newlines, YAML delimiters and quotes in user inputs', () => {
    const inputText = 'value: "x"\n---\n- back';
    const yaml = renderMaestroFlow(fixture('login', [{ inputText }]), ids);
    expect(yaml.split('\n---\n')).toHaveLength(2);
    expect(yaml).toContain('- ' + JSON.stringify({ inputText }));
  });

  it('reports duplicate identifiers and files independently', () => {
    expect(validateMaestroFlows([...flows, flows[0]!], ids).map(i => i.code))
      .toEqual(['DUPLICATE_ID', 'DUPLICATE_FILE']);
  });

  it('requires unconditional launch, checkpoint, completion capture and back action', () => {
    const conditional = { runFlow: { when: { visible: { id: 'home' } }, commands: [
      { launchApp: {} }, 'back', { takeScreenshot: 'optional' },
    ] } } as const;
    const bad = { ...fixture('back', []), steps: [conditional], onFlowComplete: [conditional] };
    expect(validateMaestroFlows([bad], ids, ['back']).map(i => i.code)).toEqual([
      'MISSING_LAUNCH_APP', 'MISSING_STEP_SCREENSHOT', 'MISSING_FAILURE_SCREENSHOT', 'MISSING_BACK_STEP',
    ]);
  });

  it('rejects blank screenshot names and empty command lists without crashing', () => {
    const bad = { ...fixture('login', []), steps: [], onFlowComplete: [{ takeScreenshot: ' ' }] };
    expect(validateMaestroFlows([bad], ids, ['login']).map(i => i.code)).toEqual([
      'MISSING_LAUNCH_APP', 'MISSING_STEP_SCREENSHOT', 'MISSING_FAILURE_SCREENSHOT',
    ]);
  });

  it('validates nested commands, their conditions, relative anchors and hook selectors', () => {
    const bad = fixture('rtl', [{ runFlow: {
      when: { visible: { id: 'bad-condition' } },
      commands: [
        { assertVisible: { id: 'rail', rightOf: { id: 'bad-anchor' } } },
        { scrollUntilVisible: { element: { id: 'bad-scroll' }, direction: 'UP' } },
        tap('bad-target'),
      ],
    } }]);
    const flow = { ...bad, onFlowComplete: [...bad.onFlowComplete, hidden('bad-hook')] };
    const issues = validateMaestroFlows([flow], ids, ['rtl']);
    expect(issues.map(i => i.message)).toEqual(
      ['condition', 'anchor', 'scroll', 'target', 'hook'].map(id => 'Unknown selector id bad-' + id),
    );
    expect(() => renderMaestroFlow(flow, ids)).toThrow('bad-target');
  });

  it.each(['.maestro/../login.yaml', '.maestro/login/login.yml', '/tmp/login.yaml', '.maestro/login/x.yaml'])(
    'rejects invalid output path %s', file => {
      expect(() => renderMaestroFlow({ ...fixture('login', []), file }, ids)).toThrow('Expected .maestro');
    },
  );

  it('rejects paths hidden inside a flow identifier', () => {
    const flow = { ...fixture('login', []), id: '../login', file: '.maestro/login/../login.yaml' };
    expect(() => renderMaestroFlow(flow, ids)).toThrow('Expected .maestro');
  });

  it('requires a target application identifier', () => {
    expect(() => renderMaestroFlow({ ...fixture('login', []), appId: '' }, ids)).toThrow('app ID');
  });
});
