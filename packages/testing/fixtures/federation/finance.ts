import { Component, inject, InjectionToken } from '@angular/core';
const AREA = new InjectionToken<string>('Area');
@Component({
  standalone: true, selector: 'finance-home',
  styles: ['section { flex-direction: column; gap: 8px; }'],
  template: '<section><h2>{{ area }}</h2><p>12 invoices pending</p></section>',
})
class Finance { readonly area = inject(AREA); }
export const component = Finance;
export const providers = [{ provide: AREA, useValue: 'Finance' }];
