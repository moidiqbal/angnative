import { Component, inject, InjectionToken } from '@angular/core';
const AREA = new InjectionToken<string>('Area');
@Component({
  standalone: true, selector: 'inventory-home',
  styles: ['section { flex-direction: column; gap: 8px; }'],
  template: '<section><h2>{{ area }}</h2><p>38 items in stock</p></section>',
})
class Inventory { readonly area = inject(AREA); }
export const component = Inventory;
export const providers = [{ provide: AREA, useValue: 'Inventory' }];
