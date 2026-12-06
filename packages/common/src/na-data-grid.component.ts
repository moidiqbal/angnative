/**
 * NaDataGridComponent — native virtualized data grid (`<na-data-grid>`).
 *
 * Maps to the `na-data-grid` contract / `Custom:na-data-grid` wire node. The
 * reusable grid payload arrives as a JSON **string** through `attr:rows`,
 * mirroring `attr:bars` on `<na-candlestick>`. This Angular API emits only
 * renderer mutations; the native virtualized view lives in native-ui-core via
 * its `viewCreator` hook. No DOM, WebView or device behavior is claimed here.
 */

import {ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  Input,
  type OnInit, RendererFactory2} from '@angular/core';
import { AngNativeRendererFactory2, NativeElement, ANGNATIVE_RENDERER_FACTORY } from '@angnative/core';
import { primitiveErrorKey, validatePrimitivePayload } from '@angnative/contract';

@Component({
  selector: 'na-data-grid',
  standalone: true,
  template: ``,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaDataGridComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(null, null);
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  /** JSON string: { columns: [{key,label,weight}], rows: [...], stableIdKey }. */
  @Input() rows = '{"columns":[],"rows":[]}';

  /**
   * Native shells dispatch a `rowPress` event with `{ id }`. The event name is
   * part of the contract; consumers bind `(rowPress)` in their template.
   */
  ngOnInit(): void {
    this.emit();
  }

  private emit(): void {
    this.renderer.setProperty(this.element, 'attr:rows', this.rows);
    const result = validatePrimitivePayload('dataGrid', this.rows);
    this.renderer.setProperty(
      this.element,
      primitiveErrorKey('dataGrid'),
      result.ok ? null : JSON.stringify(result.errors),
    );
  }
}
