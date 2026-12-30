/** Development-only host for a single standalone AOT component. */
import {
  createComponent, createEnvironmentInjector, Injector, isSignal, isWritableSignal,
  reflectComponentType, RendererFactory2, type EnvironmentInjector, type Type, type ApplicationConfig,
} from '@angular/core';
import type { AngNativeRenderer } from '@angnative/core/renderer';

type Factory = RendererFactory2 & { getRenderer(): AngNativeRenderer };
type Fields = Record<string, unknown>;
interface Host {
  factory: Factory;
  root: unknown;
  active?: { snapshot(): Map<string, unknown>; destroy(): void; detect(): void };
}

function createHost(factory: Factory, web: boolean): Host {
  const renderer = factory.getRenderer();
  const root = web ? renderer.selectRootElement('angnative-root') : renderer.createElement('na-view');
  const host: Host = { factory, root };

  // The renderer and mount point belong to the preview, not an individual
  // component generation. Angular destroys component renderers on ref.destroy().
  const destroyNode = renderer.destroyNode!;
  renderer.destroyNode = node => { if (node !== root) destroyNode(node); };
  renderer.destroy = () => {};
  const listen = renderer.listen.bind(renderer);
  renderer.listen = (target, event, callback, options) => listen(target, event, value => {
    const result = callback(value);
    host.active?.detect();
    return result;
  }, options);
  // A bound native text property is content, not a DOM attribute.
  const setProperty = renderer.setProperty.bind(renderer);
  renderer.setProperty = (el, key, value) => {
    if (key === 'text') renderer.setValue(el, String(value ?? ''));
    else setProperty(el, key, value);
  };
  return host;
}

export function componentModule(
  exports: Fields, id: string, makeFactory: () => Factory, web: boolean,
) {
  const components = Object.values(exports).filter((value): value is Type<Fields> =>
    typeof value === 'function' && reflectComponentType(value as Type<unknown>)?.isStandalone === true);
  if (components.length !== 1) throw new Error('HMR preview requires one exported standalone component');
  const component = components[0]!;
  // Each reload is a separately bundled realm-local module. Share only the
  // host, never Angular's per-bundle injector or signal implementation.
  const key = Symbol.for('angnative.hmr.component.' + id);
  const realm = globalThis as typeof globalThis & { [key: symbol]: Host };
  return {
    factory() {
      const host = realm[key] ??= createHost(makeFactory(), web);
      const renderer = host.factory.getRenderer();
      const env = createEnvironmentInjector(
        [...((exports['appConfig'] as ApplicationConfig | undefined)?.providers ?? []),
          { provide: RendererFactory2, useValue: host.factory }],
        Injector.NULL as EnvironmentInjector,
      );
      const previous = host.active;
      const state = previous?.snapshot();
      const registry = renderer.getRegistry();
      // createComponent runs creation instructions immediately. Never sweep
      // nodes allocated by the incoming generation during outgoing cleanup.
      const outgoing = Array.from(registry.all).reverse().filter(node => node !== host.root);
      const ref = createComponent(component, { environmentInjector: env, hostElement: host.root as Element });
      for (const [name, value] of state ?? []) {
        const field = ref.instance[name];
        if (isWritableSignal(field) && typeof field() === typeof value) field.set(value);
      }
      previous?.destroy();
      for (const node of outgoing) renderer.destroyNode?.(node);
      const active = {
        snapshot() {
          const values = new Map<string, unknown>();
          for (const [name, field] of Object.entries(ref.instance)) {
            if (isSignal(field) && isWritableSignal(field)) values.set(name, field());
          }
          return values;
        },
        detect() { ref.changeDetectorRef.detectChanges(); },
        destroy() {
          ref.destroy();
          env.destroy();
        },
      };
      host.active = active;
      active.detect();
      return ref.instance;
    },
    hooks: {},
  };
}
