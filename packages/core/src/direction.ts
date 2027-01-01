import type { ElementRegistry, NativeElement } from './native-element';

export const isDirectional = (key: string) =>
  key === 'direction' || /^(margin|padding)Inline(Start|End)$/.test(key);

/** Keep authored values separate from physical edges sent to the layout engine. */
export class DirectionResolver {
  private readonly resolved = new WeakMap<NativeElement, Map<string, string>>();
  dirty = false;
  enabled = false;

  apply(registry: ElementRegistry, emit: (id: number, key: string, value: string) => void) {
    if (!this.dirty) return;
    this.dirty = false;
    const seen = new Set<number>();
    const visit = (el: NativeElement, inherited: string) => {
      if (seen.has(el.id)) return;
      seen.add(el.id);
      const requested = String(el.styles.get('direction') ?? el.properties.get('dir') ??
        el.properties.get('attr:dir') ?? '').toLowerCase();
      const dir = requested === 'rtl' || requested === 'ltr' ? requested : inherited;
      const old = this.resolved.get(el);
      const next = new Map<string, string>();
      if (dir || old?.has('direction')) next.set('direction', dir || 'ltr');
      for (const prefix of ['margin', 'padding']) {
        for (const edge of ['Start', 'End']) {
          const logical = prefix + 'Inline' + edge;
          const physical = prefix + ((edge === 'Start') !== (dir === 'rtl') ? 'Left' : 'Right');
          const value = el.styles.get(logical);
          if (value !== undefined) next.set(physical, value);
        }
      }
      for (const [key, value] of next) {
        if (old?.get(key) !== value || key !== 'direction') emit(el.id, key, value);
      }
      for (const key of old?.keys() ?? []) {
        if (!next.has(key)) emit(el.id, key, el.styles.get(key) ?? el.styles.get(key.replace(/Left|Right/, '')) ?? '0px');
      }
      if (next.size || old) this.resolved.set(el, next);
      for (const id of el.children) if (registry.has(id)) visit(registry.get(id), dir);
    };
    for (const el of registry.all) {
      if (el.parentId === null || !registry.has(el.parentId)) visit(el, '');
    }
  }
}
