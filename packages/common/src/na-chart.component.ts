/**
 * NaChartComponent — native chart surface (`<na-chart>`).
 *
 * Maps to `Custom:na-chart`. `attr:series` is a JSON string describing a native
 * reimplementation (kind/title/unit/entries); no ECharts code or DOM canvas is
 * bundled. Rendering belongs to a native `viewCreator`, not this Angular API.
 */

import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  Input,
  type OnInit,
} from '@angular/core';
import { AngNativeRendererFactory2, NativeElement } from '@angnative/core';
import { primitiveErrorKey, validatePrimitivePayload } from '@angnative/contract';

@Component({
  selector: 'na-chart',
  standalone: true,
  template: ``,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaChartComponent implements OnInit {
  private readonly renderer = inject(AngNativeRendererFactory2).createRenderer(null, null);
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  /** JSON string: { kind, title, unit, entries: [{label,value,color}] }. */
  @Input() series = '{"kind":"bar","title":"","unit":"","entries":[]}';

  ngOnInit(): void {
    this.emit();
  }

  private emit(): void {
    this.renderer.setProperty(this.element, 'attr:series', this.series);
    const result = validatePrimitivePayload('chart', this.series);
    this.renderer.setProperty(
      this.element,
      primitiveErrorKey('chart'),
      result.ok ? null : JSON.stringify(result.errors),
    );
  }
}
