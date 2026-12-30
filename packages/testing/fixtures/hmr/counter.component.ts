import { Component, computed, signal } from '@angular/core';

/** Plain Angular component. Edit the label while the preview is running. */
@Component({
  selector: 'demo-counter',
  standalone: true,
  template: `<section><h2>Counter</h2><button (click)="increment()">Count: {{ count() }}</button><p>Double: {{ twice() }}</p></section>`,
})
export class HmrCounterComponent {
  readonly count = signal(0);
  readonly twice = computed(() => this.count() * 2);
  increment(): void { this.count.update(n => n + 1); }
}
