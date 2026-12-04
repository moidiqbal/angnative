/**
 * elements.ts — AngNative element contracts.
 *
 * Canonical element set (spec §8, `na-` prefix per identity D-9 / spec D9).
 * Every element has a contract: tag name, Rust NodeType, default styles,
 * allowed children, and the capabilities it declares.
 *
 * Contracts are consumed by:
 *   - @angnative/core renderer (validate + create nodes)
 *   - @angnative/common (built-in primitive implementations)
 *   - the shared conformance suite (semantics per element)
 *   - Rust host-view (ViewFactory trait mapping)
 */

import type { StyleProperty, StyleMap } from './style';
import { validateStyleMap } from './style';

/** Canonical element tags — `na-` prefix (identity D-9). */
export const ELEMENT_TAGS = {
  view: 'na-view',
  text: 'na-text',
  image: 'na-image',
  scrollView: 'na-scroll-view',
  list: 'na-list',
  textInput: 'na-text-input',
  pressable: 'na-pressable',
  switch: 'na-switch',
  activityIndicator: 'na-activity-indicator',
  candlestick: 'na-candlestick',
  dataGrid: 'na-data-grid',
  chart: 'na-chart',
  calendar: 'na-calendar',
  richText: 'na-rich-text',
  card: 'na-card',
  slot: 'na-slot',
  // Navigation elements
  stackNavigator: 'na-stack-navigator',
  tabNavigator: 'na-tab-navigator',
  screen: 'na-screen',
  tabBar: 'na-tab-bar',
  tabItem: 'na-tab-item',
} as const;

export type ElementTag = (typeof ELEMENT_TAGS)[keyof typeof ELEMENT_TAGS];

/**
 * Contract-level accessibility attributes. These are wire property keys, not
 * TalkBack/VoiceOver behaviour — no device accessibility claim is made.
 */
export const ACCESSIBILITY_ATTRIBUTES = {
  label: 'attr:aria-label',
  role: 'attr:role',
  hint: 'attr:hint',
  liveRegion: 'attr:aria-live',
  disabled: 'attr:aria-disabled',
  checked: 'attr:aria-checked',
  expanded: 'attr:aria-expanded',
  selected: 'attr:aria-selected',
  focusable: 'attr:focusable',
} as const;
export type AccessibilityAttribute = (typeof ACCESSIBILITY_ATTRIBUTES)[keyof typeof ACCESSIBILITY_ATTRIBUTES];

/** Element kinds mirroring Rust `NodeType` (crates/angnative-core/src/node.rs). */
export type ElementKind = 'view' | 'text' | 'button' | 'image' | 'scroll-view' | 'text-input' | 'custom' | 'stack-navigator' | 'tab-navigator' | 'screen' | 'tab-bar' | 'tab-item';

export interface ElementContract {
  readonly tag: ElementTag;
  readonly kind: ElementKind;
  readonly nodeType: string; // Rust NodeType name as string
  /** Default styles applied when the element is created (canonical values). */
  readonly defaultStyles: StyleMap;
  /** Elements allowed as direct children. 'any' = no restriction. */
  readonly allowedChildren: 'any' | readonly ElementTag[];
  /** Capabilities this element declares (data only in M1). */
  readonly capabilities: readonly string[];
  /** Whether this element recycles a native view slot (e.g. na-list row). */
  readonly recyclesView: boolean;
  /** Whether the element hosts text content directly (na-text, na-text-input). */
  readonly hostsText: boolean;
  /** Optional accessibility attributes this element supports (data only). */
  readonly accessibility?: readonly AccessibilityAttribute[];
}

/* ---------- shared style presets ---------- */

const VIEW_DEFAULTS: StyleMap = {
  width: 'auto',
  height: 'auto',
  flexDirection: 'column',
};

const TEXT_DEFAULTS: StyleMap = {
  width: 'auto',
  height: 'auto',
  fontSize: '16px',
  color: 'black',
};

const BUTTON_DEFAULTS: StyleMap = {
  ...VIEW_DEFAULTS,
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '6px',
  borderWidth: '1px',
  borderColor: '#cccccc',
};

const SCROLL_DEFAULTS: StyleMap = {
  width: 'auto',
  height: 'auto',
};

const LIST_DEFAULTS: StyleMap = {
  width: 'auto',
  height: 'auto',
};

const INPUT_DEFAULTS: StyleMap = {
  width: 'auto',
  height: 'auto',
  fontSize: '16px',
  color: 'black',
  borderWidth: '1px',
  borderColor: '#cccccc',
  borderRadius: '4px',
  padding: '8px',
};

const PRESSABLE_DEFAULTS: StyleMap = {
  ...VIEW_DEFAULTS,
  flexDirection: 'row',
  alignItems: 'center',
};

const SWITCH_DEFAULTS: StyleMap = {
  width: '44px',
  height: '24px',
};

const ACTIVITY_DEFAULTS: StyleMap = {
  width: '36px',
  height: '36px',
};

const CANDLESTICK_DEFAULTS: StyleMap = {
  width: '320px',
  height: '220px',
};

const CHART_DEFAULTS: StyleMap = {
  width: '320px',
  height: '220px',
};

const CALENDAR_DEFAULTS: StyleMap = {
  width: '320px',
  height: '320px',
};

const CARD_DEFAULTS: StyleMap = {
  width: '320px',
  height: '160px',
  padding: '16px',
};

const RICH_TEXT_DEFAULTS: StyleMap = {
  width: '320px',
  height: '220px',
};

const DATA_GRID_DEFAULTS: StyleMap = {
  width: '320px',
  height: '240px',
};

const SLOT_DEFAULTS: StyleMap = {
  width: 'auto',
  height: 'auto',
};

const STACK_NAVIGATOR_DEFAULTS: StyleMap = {
  width: 'auto',
  height: 'auto',
  flexDirection: 'column',
};

const TAB_NAVIGATOR_DEFAULTS: StyleMap = {
  width: 'auto',
  height: 'auto',
  flexDirection: 'column',
};

const SCREEN_DEFAULTS: StyleMap = {
  width: 'auto',
  height: 'auto',
  flexDirection: 'column',
};

const TAB_BAR_DEFAULTS: StyleMap = {
  width: 'auto',
  height: '56px',
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-around',
};

const TAB_ITEM_DEFAULTS: StyleMap = {
  width: 'auto',
  height: 'auto',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '8px',
};

/* ---------- contracts ---------- */

export const ELEMENT_CONTRACTS: ReadonlyMap<ElementTag, ElementContract> = new Map([
  [
    ELEMENT_TAGS.view,
    {
      tag: ELEMENT_TAGS.view,
      kind: 'view',
      nodeType: 'View',
      defaultStyles: VIEW_DEFAULTS,
      allowedChildren: 'any',
      capabilities: [],
      recyclesView: false,
      hostsText: false,
      accessibility: [
        ACCESSIBILITY_ATTRIBUTES.label,
        ACCESSIBILITY_ATTRIBUTES.role,
        ACCESSIBILITY_ATTRIBUTES.hint,
        ACCESSIBILITY_ATTRIBUTES.focusable,
      ],
    },
  ],
  [
    ELEMENT_TAGS.text,
    {
      tag: ELEMENT_TAGS.text,
      kind: 'text',
      nodeType: 'Text',
      defaultStyles: TEXT_DEFAULTS,
      allowedChildren: 'any',
      capabilities: [],
      recyclesView: false,
      hostsText: true,
      accessibility: [
        ACCESSIBILITY_ATTRIBUTES.label,
        ACCESSIBILITY_ATTRIBUTES.hint,
        ACCESSIBILITY_ATTRIBUTES.liveRegion,
      ],
    },
  ],
  [
    ELEMENT_TAGS.image,
    {
      tag: ELEMENT_TAGS.image,
      kind: 'image',
      nodeType: 'Image',
      defaultStyles: {
        width: 'auto',
        height: 'auto',
      },
      allowedChildren: [],
      capabilities: [],
      recyclesView: false,
      hostsText: false,
    },
  ],
  [
    ELEMENT_TAGS.scrollView,
    {
      tag: ELEMENT_TAGS.scrollView,
      kind: 'scroll-view',
      nodeType: 'ScrollView',
      defaultStyles: SCROLL_DEFAULTS,
      allowedChildren: 'any',
      capabilities: ['scroll'],
      recyclesView: false,
      hostsText: false,
    },
  ],
  [
    ELEMENT_TAGS.list,
    {
      tag: ELEMENT_TAGS.list,
      kind: 'view',
      nodeType: 'Custom:na-list', // tagged custom: native shells materialize a list view
      defaultStyles: LIST_DEFAULTS,
      allowedChildren: ['na-view', 'na-slot'],
      capabilities: ['recycle'],
      recyclesView: true,
      hostsText: false,
    },
  ],
  [
    ELEMENT_TAGS.textInput,
    {
      tag: ELEMENT_TAGS.textInput,
      kind: 'text-input',
      nodeType: 'TextInput',
      defaultStyles: INPUT_DEFAULTS,
      allowedChildren: [],
      capabilities: ['text-input', 'focus'],
      recyclesView: false,
      hostsText: true,
      accessibility: [
        ACCESSIBILITY_ATTRIBUTES.label,
        ACCESSIBILITY_ATTRIBUTES.hint,
        ACCESSIBILITY_ATTRIBUTES.disabled,
      ],
    },
  ],
  [
    ELEMENT_TAGS.pressable,
    {
      tag: ELEMENT_TAGS.pressable,
      kind: 'button',
      nodeType: 'Button',
      defaultStyles: PRESSABLE_DEFAULTS,
      allowedChildren: 'any',
      capabilities: ['press'],
      recyclesView: false,
      hostsText: false,
      accessibility: [
        ACCESSIBILITY_ATTRIBUTES.label,
        ACCESSIBILITY_ATTRIBUTES.role,
        ACCESSIBILITY_ATTRIBUTES.hint,
        ACCESSIBILITY_ATTRIBUTES.disabled,
        ACCESSIBILITY_ATTRIBUTES.checked,
        ACCESSIBILITY_ATTRIBUTES.expanded,
        ACCESSIBILITY_ATTRIBUTES.selected,
      ],
    },
  ],
  [
    ELEMENT_TAGS.switch,
    {
      tag: ELEMENT_TAGS.switch,
      kind: 'button',
      nodeType: 'Custom:na-switch',
      defaultStyles: SWITCH_DEFAULTS,
      allowedChildren: [],
      capabilities: ['toggle'],
      recyclesView: false,
      hostsText: false,
      accessibility: [
        ACCESSIBILITY_ATTRIBUTES.label,
        ACCESSIBILITY_ATTRIBUTES.role,
        ACCESSIBILITY_ATTRIBUTES.hint,
        ACCESSIBILITY_ATTRIBUTES.checked,
        ACCESSIBILITY_ATTRIBUTES.disabled,
      ],
    },
  ],
  [
    ELEMENT_TAGS.activityIndicator,
    {
      tag: ELEMENT_TAGS.activityIndicator,
      kind: 'custom',
      nodeType: 'Custom:na-activity-indicator',
      defaultStyles: ACTIVITY_DEFAULTS,
      allowedChildren: [],
      capabilities: [],
      recyclesView: false,
      hostsText: false,
    },
  ],
  [
    ELEMENT_TAGS.candlestick,
    {
      tag: ELEMENT_TAGS.candlestick,
      kind: 'custom',
      nodeType: 'Custom:na-candlestick', // tagged custom: native shells draw an OHLC canvas
      defaultStyles: CANDLESTICK_DEFAULTS,
      allowedChildren: [],
      capabilities: ['chart'],
      recyclesView: false,
      hostsText: false,
      accessibility: [
        ACCESSIBILITY_ATTRIBUTES.label,
        ACCESSIBILITY_ATTRIBUTES.hint,
        ACCESSIBILITY_ATTRIBUTES.role,
      ],
    },
  ],
  [
    ELEMENT_TAGS.dataGrid,
    {
      tag: ELEMENT_TAGS.dataGrid,
      kind: 'custom',
      nodeType: 'Custom:na-data-grid', // tagged custom: native shells provide a virtualized view
      defaultStyles: DATA_GRID_DEFAULTS,
      allowedChildren: [],
      capabilities: ['recycle'],
      recyclesView: true,
      hostsText: false,
    },
  ],
  [
    ELEMENT_TAGS.chart,
    {
      tag: ELEMENT_TAGS.chart,
      kind: 'custom',
      nodeType: 'Custom:na-chart', // native reimplementation, not unmodified ECharts
      defaultStyles: CHART_DEFAULTS,
      allowedChildren: [],
      capabilities: ['chart'],
      recyclesView: false,
      hostsText: false,
      accessibility: [
        ACCESSIBILITY_ATTRIBUTES.label,
        ACCESSIBILITY_ATTRIBUTES.hint,
        ACCESSIBILITY_ATTRIBUTES.role,
      ],
    },
  ],
  [
    ELEMENT_TAGS.calendar,
    {
      tag: ELEMENT_TAGS.calendar,
      kind: 'custom',
      nodeType: 'Custom:na-calendar', // month-view native reimplementation
      defaultStyles: CALENDAR_DEFAULTS,
      allowedChildren: [],
      capabilities: ['calendar'],
      recyclesView: false,
      hostsText: false,
      accessibility: [
        ACCESSIBILITY_ATTRIBUTES.label,
        ACCESSIBILITY_ATTRIBUTES.hint,
        ACCESSIBILITY_ATTRIBUTES.role,
      ],
    },
  ],
  [
    ELEMENT_TAGS.richText,
    {
      tag: ELEMENT_TAGS.richText,
      kind: 'custom',
      nodeType: 'Custom:na-rich-text', // native reimplementation, not unmodified Tiptap/CKEditor
      defaultStyles: RICH_TEXT_DEFAULTS,
      allowedChildren: [],
      capabilities: ['rich-text'],
      recyclesView: false,
      hostsText: false,
      accessibility: [
        ACCESSIBILITY_ATTRIBUTES.label,
        ACCESSIBILITY_ATTRIBUTES.hint,
        ACCESSIBILITY_ATTRIBUTES.role,
      ],
    },
  ],
  [
    ELEMENT_TAGS.card,
    {
      tag: ELEMENT_TAGS.card,
      kind: 'custom',
      nodeType: 'Custom:na-card', // native composite surface, not a DOM/Material library
      defaultStyles: CARD_DEFAULTS,
      allowedChildren: [],
      capabilities: ['card'],
      recyclesView: false,
      hostsText: false,
      accessibility: [
        ACCESSIBILITY_ATTRIBUTES.label,
        ACCESSIBILITY_ATTRIBUTES.hint,
        ACCESSIBILITY_ATTRIBUTES.role,
        ACCESSIBILITY_ATTRIBUTES.focusable,
      ],
    },
  ],
  [
    ELEMENT_TAGS.slot,
    {
      tag: ELEMENT_TAGS.slot,
      kind: 'view',
      nodeType: 'View',
      defaultStyles: SLOT_DEFAULTS,
      allowedChildren: 'any',
      capabilities: ['slot'],
      recyclesView: false,
      hostsText: false,
    },
  ],
  [
    ELEMENT_TAGS.stackNavigator,
    {
      tag: ELEMENT_TAGS.stackNavigator,
      kind: 'stack-navigator',
      nodeType: 'Custom:na-stack-navigator',
      defaultStyles: STACK_NAVIGATOR_DEFAULTS,
      allowedChildren: ['na-screen'],
      capabilities: ['navigation', 'stack'],
      recyclesView: false,
      hostsText: false,
    },
  ],
  [
    ELEMENT_TAGS.tabNavigator,
    {
      tag: ELEMENT_TAGS.tabNavigator,
      kind: 'tab-navigator',
      nodeType: 'Custom:na-tab-navigator',
      defaultStyles: TAB_NAVIGATOR_DEFAULTS,
      allowedChildren: ['na-screen', 'na-tab-bar'],
      capabilities: ['navigation', 'tabs'],
      recyclesView: false,
      hostsText: false,
    },
  ],
  [
    ELEMENT_TAGS.screen,
    {
      tag: ELEMENT_TAGS.screen,
      kind: 'screen',
      nodeType: 'Custom:na-screen',
      defaultStyles: SCREEN_DEFAULTS,
      allowedChildren: 'any',
      capabilities: ['screen', 'navigation'],
      recyclesView: false,
      hostsText: false,
    },
  ],
  [
    ELEMENT_TAGS.tabBar,
    {
      tag: ELEMENT_TAGS.tabBar,
      kind: 'tab-bar',
      nodeType: 'Custom:na-tab-bar',
      defaultStyles: TAB_BAR_DEFAULTS,
      allowedChildren: ['na-tab-item'],
      capabilities: ['tab-bar'],
      recyclesView: false,
      hostsText: false,
    },
  ],
  [
    ELEMENT_TAGS.tabItem,
    {
      tag: ELEMENT_TAGS.tabItem,
      kind: 'tab-item',
      nodeType: 'Custom:na-tab-item',
      defaultStyles: TAB_ITEM_DEFAULTS,
      allowedChildren: ['na-text', 'na-image'],
      capabilities: ['tab-item'],
      recyclesView: false,
      hostsText: false,
      accessibility: [
        ACCESSIBILITY_ATTRIBUTES.label,
        ACCESSIBILITY_ATTRIBUTES.hint,
        ACCESSIBILITY_ATTRIBUTES.selected,
        ACCESSIBILITY_ATTRIBUTES.role,
      ],
    },
  ],
]);

export function getContract(tag: string): ElementContract | undefined {
  return ELEMENT_CONTRACTS.get(tag as ElementTag);
}

export function isKnownElement(tag: string): boolean {
  return ELEMENT_CONTRACTS.has(tag as ElementTag);
}

/**
 * Validate a style map against an element contract's applicable properties.
 * Uses the shared style table; throws on unknown or inapplicable keys (§5.3).
 */
export function validateElementStyles(
  tag: string,
  styles: Record<string, string>,
): StyleMap {
  const contract = getContract(tag);
  if (!contract) throw new Error(`Unknown element: ${tag}`);
  return validateStyleMap(styles, tag);
}
