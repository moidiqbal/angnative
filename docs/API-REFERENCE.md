# AngNative API Reference

> **Version**: 0.11.0
> **Angular**: 22.3.0
> **Rust**: nightly (MSRV: 1.85+)

---

## Packages Overview

| Package | Description | Entry Points |
|---------|-------------|--------------|
| `@angnative/core` | Custom Angular Renderer2 & shadow tree | `Renderer2`, `NativeElement`, `AngNativeRendererFactory2` |
| `@angnative/common` | Built-in native components (`<na-*>`) | `NaView`, `NaText`, `NaButton`, `NaPressable`, `NaTextInput`, `NaSwitch`, `NaImage`, `NaScrollView`, `NaList`, `NaActivityIndicator`, `NaCandlestick`, `NaDataGrid`, `NaChart`, `NaCalendar`, `NaRichText`, `NaCard` |
| `@angnative/platform` | Angular platform bootstrap | `bootstrapNativeAngularApp`, `provideNativeAngular`, `provideZonelessChangeDetection` |
| `@angnative/contract` | Element contracts, style table, protocol | `ELEMENT_TAGS`, `ELEMENT_CONTRACTS`, `ANB1` binary protocol |
| `@angnative/web` | DOM backend for web target | `DomPlatformOps`, `WebRendererFactory`, `bootstrapWebApp` |
| `@angnative/router` | Native navigation (stack/tab) | `provideNativeRouter`, `NativeNavigationController` |
| `@angnative/testing` | Conformance suite + fake backend | `FakeRenderer`, `ConformanceSuite` |
| `@angnative/cli` | CLI: `doctor`, `create`, `test`, `build`, `dev` | `angnative` binary |

---

## @angnative/platform

### `bootstrapNativeAngularApp`

Bootstraps an Angular app on the native renderer.

```typescript
import { bootstrapNativeAngularApp } from '@angnative/platform';
import { AppComponent } from './app.component';

bootstrapNativeAngularApp(AppComponent, {
  providers: [],
  zoneless: true,  // Required for signals-based apps
}).then(ref => {
  console.log('[angnative] app bootstrapped on native renderer');
}).catch(err => {
  console.error('[angnative] bootstrap failed:', err);
});
```

**Options:**
| Option | Type | Required | Description |
|--------|------|----------|-------------|
| `providers` | `Provider[]` | No | Angular providers array |
| `zoneless` | `boolean` | Yes | Must be `true` for signal-based apps |

### `provideNativeAngular`

Provides the native renderer and platform services.

```typescript
import { provideNativeAngular } from '@angnative/platform';

bootstrapApplication(AppComponent, {
  providers: [
    provideZonelessChangeDetection(),
    provideNativeAngular(),
    // ...other providers
  ],
});
```

### `provideZonelessChangeDetection`

Enables zoneless change detection for signals-based apps.

```typescript
import { provideZonelessChangeDetection } from '@angnative/platform';
```

---

## @angnative/common — Native Primitives

All components are standalone, signal-friendly, and map to native platform views via the contract system.

### `NaViewComponent` (`<na-view>`)

Root layout container. Maps to `na-view` / `Custom:na-view`.

```typescript
import { NaViewComponent } from '@angnative/common';

@Component({
  imports: [NaViewComponent],
  template: `
    <na-view [style.flexDirection]="'column'" [style.gap]="'16px'" [style.padding]="'24px'">
      <!-- children -->
    </na-view>
  `
})
```

**Common Style Props:**
| Prop | Type | Description |
|------|------|-------------|
| `style.flexDirection` | `'row' \| 'column'` | Flex direction |
| `style.gap` | `string` | Gap between children (e.g., `'16px'`) |
| `style.padding` | `string` | Padding (e.g., `'24px'`) |
| `style.backgroundColor` | `string` | Background color |
| `style.width` / `style.height` | `string` | Dimensions |
| `style.alignItems` | `string` | Cross-axis alignment |
| `style.justifyContent` | `string` | Main-axis alignment |

### `NaTextComponent` (`<na-text>`)

Text display. Maps to `na-text` / `Custom:na-text`.

```typescript
<na-text [style.fontSize]="'18px'" [style.color]="'#0F172A'" [style.fontWeight]="'bold'">
  Hello AngNative
</na-text>
```

**Style Props:** `fontSize`, `color`, `fontWeight`, `fontStyle`, `textDecoration`, `textAlign`, `lineHeight`, `letterSpacing`

### `NaButtonComponent` (`<na-button>`) / `NaPressableComponent` (`<na-pressable>`)

Interactive elements. Map to `na-pressable` / `Custom:na-pressable`.

```typescript
import { NaButtonComponent, NaPressableComponent } from '@angnative/common';

<na-button (click)="onClick()" style="background-color: #4F46E5; padding: 14px 20px;">
  <na-text style="color: #FFFFFF;">Tap Me</na-text>
</na-button>

<na-pressable (press)="onPress()" (longPress)="onLongPress()">
  <na-text>Pressable Area</na-text>
</na-pressable>
```

**Events:**
| Event | Payload | Description |
|-------|---------|-------------|
| `click` | — | Tap/click |
| `press` | — | Finger down |
| `longPress` | — | Long press |

### `NaTextInputComponent` (`<na-text-input>`)

Text input field. Maps to `na-text-input` / `Custom:na-text-input`.

```typescript
<na-text-input
  [placeholder]="'Enter text...'"
  [value]="inputValue()"
  (valueChange)="inputValue.set($event)"
  [style.borderWidth]="'1px'"
  [style.borderColor]="'#CBD5E1'"
  [style.padding]="'12px'"
  [style.borderRadius]="'8px'"
/>
```

**Props:** `placeholder`, `value`, `secure` (boolean), `keyboardType`, `maxLength`

**Events:** `valueChange` (emits string), `focus`, `blur`, `submit`

### `NaSwitchComponent` (`<na-switch>`)

Toggle switch. Maps to `na-switch` / `Custom:na-switch`.

```typescript
<na-switch [checked]="isEnabled()" (checkedChange)="isEnabled.set($event)" />
```

### `NaImageComponent` (`<na-image>`)

Image display. Maps to `na-image` / `Custom:na-image`.

```typescript
<na-image [src]="'https://example.com/image.png'" [style.width]="'100px'" [style.height]="'100px'" />
```

### `NaScrollViewComponent` (`<na-scroll-view>`)

Scrollable container. Maps to `na-scroll-view` / `Custom:na-scroll-view`.

```typescript
<na-scroll-view [style.flex]="'1'">
  <na-view [style.flexDirection]="'column'" [style.gap]="'16px'">
    <!-- many children -->
  </na-view>
</na-scroll-view>
```

### `NaListComponent` (`<na-list>`)

Virtualized list. Maps to `na-list` / `Custom:na-list`.

```typescript
<na-list [items]="items()" [renderItem]="renderItem" [style.flex]="'1'" />
```

### `NaActivityIndicatorComponent` (`<na-activity-indicator>`)

Loading spinner. Maps to `na-activity-indicator` / `Custom:na-activity-indicator`.

```typescript
<na-activity-indicator [animating]="true" [style.color]="'#4F46E5'" [style.size]="'large'" />
```

### `NaCandlestickComponent` (`<na-candlestick>`)

Financial chart. Maps to `na-candlestick` / `Custom:na-candlestick`.

```typescript
<na-candlestick [bars]="candlestickDataJson" [style.height]="'300px'" />
```

**Props:** `bars` (JSON string: `{ opens, highs, lows, closes, timestamps }`)

### `NaDataGridComponent` (`<na-data-grid>`)

Virtualized data grid (AG Grid equivalent). Maps to `na-data-grid` / `Custom:na-data-grid`.

```typescript
<na-data-grid
  [rows]="gridRowsJson"
  (rowPress)="onRowPress($event)"
  [style.flex]="'1'"
/>
```

**Props:**
| Prop | Type | Description |
|------|------|-------------|
| `rows` | `string` | JSON: `{ columns: [{key,label,weight}], rows: [...], stableIdKey }` |

**Events:**
| Event | Payload | Description |
|-------|---------|-------------|
| `rowPress` | `{ id }` | Row tapped |

### `NaChartComponent` (`<na-chart>`)

Native charts (bar/line/pie). Maps to `na-chart` / `Custom:na-chart`.

```typescript
<na-chart [series]="chartSeriesJson" [style.height]="'240px'" />
```

**Props:**
| Prop | Type | Description |
|------|------|-------------|
| `series` | `string` | JSON: `{ kind: 'bar'|'line'|'pie', title, unit, entries: [{label,value,color}] }` |

### `NaCalendarComponent` (`<na-calendar>`)

Native month calendar. Maps to `na-calendar` / `Custom:na-calendar`.

```typescript
<na-calendar [events]="calendarEventsJson" />
```

**Props:**
| Prop | Type | Description |
|------|------|-------------|
| `events` | `string` | JSON: `{ year, month, events: [{day,time,title,category}] }` |

### `NaRichTextComponent` (`<na-rich-text>`)

Rich text editor surface. Maps to `na-rich-text` / `Custom:na-rich-text`.

```typescript
<na-rich-text [document]="documentJson" />
```

**Props:**
| Prop | Type | Description |
|------|------|-------------|
| `document` | `string` | JSON: `{ version, selection: [start,end], runs: [{text,marks,color}] }` |

### `NaCardComponent` (`<na-card>`)

Elevated card container. Maps to `na-card` / `Custom:na-card`.

```typescript
<na-card [style.padding]="'16px'" [style.gap]="'12px'">
  <na-text>Card Content</na-text>
</na-card>
```

---

## @angnative/router — Native Navigation

### `provideNativeRouter`

Provides native stack/tab navigation integrated with Angular Router.

```typescript
import { provideNativeRouter } from '@angnative/router/native';
import { provideRouter } from '@angular/router';

bootstrapApplication(AppComponent, {
  providers: [
    provideZonelessChangeDetection(),
    provideNativeAngular(),
    provideRouter(routes),
    provideNativeRouter({ routes, nativeOptions: { defaultTransition: 'slide' } }),
  ],
});
```

### `NativeNavigationController`

Platform-specific navigation controller interface.

```typescript
interface NativeNavigationController {
  pushScreen(config: NativeScreenConfig, options?: PushOptions): Promise<void>;
  popScreen(options?: PopOptions): Promise<void>;
  popToScreen(screenId: string, options?: PopOptions): Promise<void>;
  resetStack(configs: NativeScreenConfig[], options?: ResetOptions): Promise<void>;
  setTabs(tabs: NativeTabConfig[]): Promise<void>;
  selectTab(tabId: string): Promise<void>;
  getStack(): NativeScreenConfig[];
  getTabs(): NativeTabConfig[];
  navigateByUrl(url: string): Promise<boolean>;
  onNavigationEvent: Observable<NativeNavigationEvent>;
}
```

### Screen/Tab Config Types

```typescript
interface NativeScreenConfig {
  id: string;
  component: Type<any>;
  path: string;
  title?: string;
  showNavBar?: boolean;
  nativeOptions?: Record<string, any>;
}

interface NativeTabConfig {
  id: string;
  label: string;
  icon?: string;
  selectedIcon?: string;
  screen: NativeScreenConfig;
  badge?: number;
}
```

---

## @angnative/contract — Contract System

### `ELEMENT_TAGS`

Canonical element tags (`na-*` prefix).

```typescript
import { ELEMENT_TAGS } from '@angnative/contract';
// ELEMENT_TAGS.view === 'na-view'
// ELEMENT_TAGS.text === 'na-text'
// ELEMENT_TAGS.calendar === 'na-calendar'
// etc.
```

### `ELEMENT_CONTRACTS`

Element contract registry with styles, capabilities, accessibility.

```typescript
import { ELEMENT_CONTRACTS, getContract } from '@angnative/contract';

const contract = getContract('na-calendar');
// { tag: 'na-calendar', kind: 'calendar', nodeType: 'Custom:na-calendar', ... }
```

### Payload Validation

```typescript
import { validatePrimitivePayload } from '@angnative/contract';

const result = validatePrimitivePayload('calendar', jsonString);
// { ok: boolean, errors?: string[] }
```

### ANB1 Binary Protocol

Versioned binary protocol for command batches.

```typescript
import { ANB1, encodeBatch, decodeBatch } from '@angnative/contract/binary';
```

---

## @angnative/web — Web Target

### `bootstrapWebApp`

Bootstrap for browser (DOM backend).

```typescript
import { bootstrapWebApp } from '@angnative/web';

bootstrapWebApp(AppComponent, {
  providers: [provideNativeAngular()],
}).then(ref => console.log('Web app running'));
```

---

## @angnative/cli — Commands

```bash
# Check toolchain
angnative doctor

# Scaffold new app
angnative create my-app

# Run test suite
angnative test

# Inspect AOT element tree
angnative inspect

# Production build (AOT + esbuild + size)
angnative build

# Dev server with HMR
angnative dev
```

---

## Rust Crates (for Native Shell Authors)

| Crate | Purpose |
|-------|---------|
| `angnative-host-core` | Mutation application, shadow tree |
| `angnative-host-view` | PlatformOps trait, view creators |
| `angnative-host-layout` | Taffy 0.16 layout engine |
| `angnative-host-ffi` | C ABI for JNI / C-ABI |
| `angnative-host-engine` | QuickJS runtime + ANB1 protocol |
| `angnative-runtime-bridge` | Rust ↔ QuickJS bridge (tested) |
| `angnative-services-core` | Durable storage, networking, logging |
| `angnative-desktop-shell` | winit + wgpu desktop shell |

### Key Rust Types

```rust
// Command batch from Angular
struct CommandBatch { ops: Vec<PlatformOp> }

// Platform operations (sent over FFI)
enum PlatformOp {
    CreateNode { node_id: u64, node_type: NodeType },
    SetStyle { node_id: u64, key: String, value: String },
    SetText { node_id: u64, text: String },
    InsertChild { parent_id: u64, child_id: u64, index: u32 },
    RemoveChild { parent_id: u64, child_id: u64 },
    // ...
}

// Layout result from Taffy
struct LayoutResult { nodes: Vec<LayoutNode> }
struct LayoutNode { node_id: u64, x: f32, y: f32, width: f32, height: f32 }
```

---

## Error Handling

| Domain | Pattern |
|--------|---------|
| Angular | Standard `ErrorHandler`, `catchError` in effects |
| JNI Bridge | `JniBridge.lastErrorJson()` → diagnostic JSON |
| QuickJS | `RuntimeBridge.last_error()` → error string |
| Rust | `Result<T, AngNativeError>` with `thiserror` |

---

## Version Compatibility

| AngNative | Angular | Rust | Android API | iOS |
|-----------|---------|------|-------------|-----|
| 0.11.x | 22.3.x | nightly | 34 | 17 (sim) |

---

## Links

- [Getting Started](GETTING-STARTED.md)
- [Architecture](ARCHITECTURE.md)
- [Compatibility](COMPATIBILITY.md)
- [Comparison](COMPARISON.md)
- [Roadmap](ROADMAP.md)
- [Hosted Docs](https://moidiqbal.github.io/angnative/)