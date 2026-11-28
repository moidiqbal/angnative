//
// component-harness.ts — Node-only standalone Angular component harness.
//
// Mounts a real standalone component with @angnative/core's Renderer2 and
// replays the emitted CommandBatches through FakeBackend (the TS reference
// backend). No emulator, WebView, DOM, or QuickJS runtime is required.
//
// Scope note: the Phase 0.6 design mentions "ReferenceEngine", but that type is
// Rust-only (crates/angnative-host-engine/src/reference_engine.rs). The TS
// counterpart used here is FakeBackend — it applies the same wire commands and
// exposes the same node/mutation snapshot used by the conformance suite.
//
// Importing @angular/platform-browser-dynamic first loads @angular/compiler so
// partially-compiled primitives (@angnative/common) and JIT fixture components
// can be linked. This module is test-only; it must not be imported by devices.
//

import '@angular/platform-browser-dynamic';
import {
  APP_ID,
  DOCUMENT,
  createComponent,
  createEnvironmentInjector,
  destroyPlatform,
  platformCore,
  type ComponentRef,
  type EnvironmentInjector,
  type Provider,
  type Type,
} from '@angular/core';
import { AngNativeRendererFactory2 } from '@angnative/core';
import { decodeBatch, type Command } from '@angnative/contract/protocol';
import { provideNativeAngular } from '@angnative/platform';
import { FakeBackend, type FakeBackendResult, type NodeSnapshot } from './fake-backend';

export interface NativeComponentHarnessOptions {
  /** Extra Angular providers for the component under test. */
  providers?: Provider[];
  /** Stable APP_ID; defaults to 'angnative-harness'. */
  appId?: string;
}

function assertNoUnexpected(
  actual: readonly string[],
  expected: readonly string[],
  context: string,
): void {
  const missing = expected.filter((kind) => !actual.includes(kind));
  const extra = actual.filter((kind) => !expected.includes(kind));
  if (missing.length > 0 || extra.length > 0) {
    const detail = [
      `Harness mutation mismatch (${context})`,
      `  expected: [${expected.join(', ')}]`,
      `  actual:   [${actual.join(', ')}]`,
      missing.length ? `  missing:  [${missing.join(', ')}]` : null,
      extra.length ? `  unexpected: [${extra.join(', ')}]` : null,
    ].filter(Boolean).join('\n');
    throw new Error(detail);
  }
}

/**
 * A mounted component plus the native mutations it emitted.
 *
 * `flush()` (also called by `detectChanges()` and `dispatchEvent()`) drains the
 * renderer's pending batch into `batches`, decodes it and replays the commands
 * through FakeBackend so `result` always reflects all flushed mutations.
 */
export class NativeComponentHarness<T> {
  private readonly backend = new FakeBackend();
  private readonly decoded: Command[] = [];
  private readonly seenBatchCount = { value: 0 };
  private destroyed = false;

  constructor(
    readonly componentRef: ComponentRef<T>,
    private readonly injector: EnvironmentInjector,
    private readonly factory: AngNativeRendererFactory2,
    private readonly batches: string[],
    options: NativeComponentHarnessOptions = {},
  ) {
    void options;
    this.replay();
  }

  get instance(): T { return this.componentRef.instance; }

  /** Raw CommandBatch JSON strings emitted so far. */
  get batchJson(): readonly string[] { return this.batches.slice(); }

  /** All decoded commands from every flushed batch, in emission order. */
  get commands(): readonly Command[] { return this.decoded.slice(); }

  /** Mutation kinds in emission order (accepted and unexpected alike). */
  get mutationKinds(): readonly string[] { return this.decoded.map((c) => c.kind); }

  /** FakeBackend node/mutation snapshot after replaying every flushed batch. */
  get result(): FakeBackendResult { return this.backend.snapshot(); }

  /** Run a change-detection tick, then flush the resulting batch. */
  detectChanges(): this {
    this.componentRef.changeDetectorRef.markForCheck();
    this.componentRef.changeDetectorRef.detectChanges();
    this.flush();
    return this;
  }

  /** Flush any pending renderer mutations without running change detection. */
  flush(): this {
    this.factory.end();
    this.replay();
    return this;
  }

  /** Route a native event to the Angular listener registered on `nodeId`. */
  dispatchEvent(nodeId: number, eventName: string, payload: unknown = {}): boolean {
    const renderer = this.factory.getRenderer();
    const delivered = renderer.dispatchNativeEvent(nodeId, eventName, payload);
    // A real zoneless host schedules a tick after an event; the harness runs it
    // synchronously so listeners that mutate state produce visible commands.
    this.detectChanges();
    return delivered;
  }

  /** Find replayed nodes by predicate (e.g. `n => n.nodeType === 'Button'`). */
  findNodes(predicate: (node: NodeSnapshot) => boolean): NodeSnapshot[] {
    return [...this.result.nodes.values()].filter(predicate);
  }

  /** Fail if the emitted mutation kinds differ from `expected` (exact match). */
  expectMutations(expected: readonly string[]): void {
    assertNoUnexpected(this.mutationKinds, expected, 'full run');
  }

  /** Fail if any mutation of `kind` was emitted (negative/teeth assertion). */
  expectNoMutation(kind: string): void {
    if (this.mutationKinds.includes(kind)) {
      throw new Error(`Harness emitted unexpected mutation: ${kind}`);
    }
  }

  /** Destroy the component, flush teardown mutations, release the platform. */
  destroy(): void {
    if (this.destroyed) return;
    this.componentRef.destroy();
    this.factory.end();
    this.replay();
    this.injector.destroy();
    destroyPlatform();
    this.destroyed = true;
  }

  private replay(): void {
    while (this.seenBatchCount.value < this.batches.length) {
      const json = this.batches[this.seenBatchCount.value++]!;
      const batch = decodeBatch(json);
      for (const command of batch.commands) {
        this.backend.runCommand(command);
        this.decoded.push(command);
      }
    }
  }
}

/**
 * Mount `component` with the native renderer and a flushing fake backend.
 * Synchronous: JIT compilation happens when the component is first created.
 */
export function mountNativeComponent<T>(
  component: Type<T>,
  options: NativeComponentHarnessOptions = {},
): NativeComponentHarness<T> {
  const batches: string[] = [];
  const parent = platformCore().injector as EnvironmentInjector;
  const injector = createEnvironmentInjector([
    { provide: APP_ID, useValue: options.appId ?? 'angnative-harness' },
    // createComponent() asks Angular for a style host document even though the
    // native renderer never touches the DOM. A minimal token value is enough.
    { provide: DOCUMENT, useValue: { head: {} } },
    ...provideNativeAngular({ flush: { onFlush: (json: string) => batches.push(json) } }),
    ...(options.providers ?? []),
  ], parent, 'angnative-component-harness');

  const componentRef = createComponent(component, { environmentInjector: injector });
  const factory = injector.get(AngNativeRendererFactory2);
  const harness = new NativeComponentHarness<T>(componentRef, injector, factory, batches, options);
  // createComponent() already performs the initial creation pass; flushing here
  // avoids a spurious second change-detection tick.
  harness.flush();
  return harness;
}
