import { createComponent, createEnvironmentInjector, RendererFactory2,
  type EnvironmentInjector, type ComponentRef } from '@angular/core';
import type { Mount } from './index.js';

/** Give each generation a child injector and its own removable host. */
export function angularMount(parent: EnvironmentInjector, factory: RendererFactory2, root: unknown): Mount {
  const renderer = factory.createRenderer(null, null);
  return remote => {
    const host = renderer.createElement('section');
    // Both AngNative factories share their underlying renderer across views.
    // Angular must only destroy the remote's nodes and listeners.
    // Angular may only destroy top-level nodes. The Rust registry also owns
    // descendant text and comment nodes, which must not outlive their subtree.
    const owned = new Set<unknown>();
    const scopedFactory: RendererFactory2 = {
      begin: () => factory.begin?.(),
      end: () => factory.end?.(),
      createRenderer(element, type) {
        const base = factory.createRenderer(element, type);
        return new Proxy(base, {
          get(target, key) {
            // The outlet owns the mount point, including its final removal.
            if (key === 'createElement' || key === 'createText' || key === 'createComment') {
              return (...args: unknown[]) => {
                const node = Reflect.apply(target[key], target, args);
                owned.add(node);
                return node;
              };
            }
            if (key === 'destroyNode') return (node: unknown) => {
              if (node !== host && owned.delete(node)) target.destroyNode?.(node);
            };
            if (key === 'destroy') return () => {};
            if (key === 'listen') return (node: unknown, event: string, cb: (e: unknown) => void, opts: any) =>
              target.listen(node, event, e => {
                const result = cb(e);
                if (ref && !ref.hostView.destroyed) ref.changeDetectorRef.detectChanges();
                return result;
              }, opts);
            const value = Reflect.get(target, key);
            return typeof value === 'function' ? value.bind(target) : value;
          },
        });
      },
    };
    const env = createEnvironmentInjector([
      ...(remote.providers ?? []), { provide: RendererFactory2, useValue: scopedFactory },
    ], parent);
    let ref: ComponentRef<unknown> | undefined;
    const dispose = () => {
      try { ref?.destroy(); }
      finally {
        try { env.destroy(); }
        finally {
          for (const node of Array.from(owned).reverse()) renderer.destroyNode?.(node);
          owned.clear();
          if (renderer.parentNode(host)) renderer.removeChild(root, host);
          renderer.destroyNode?.(host);
          factory.end?.();
        }
      }
    };
    try {
      renderer.appendChild(root, host);
      ref = createComponent(remote.component, { hostElement: host, environmentInjector: env });
      ref.changeDetectorRef.detectChanges();
    } catch (error) {
      dispose();
      throw error;
    }
    return dispose;
  };
}
