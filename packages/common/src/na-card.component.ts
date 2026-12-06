/**
 * NaCardComponent — native composite card surface (`<na-card>`).
 *
 * Maps to `Custom:na-card`. `attr:card` is an HTML-free JSON string describing
 * title/subtitle/actions; hosts may build real native widgets via viewCreator.
 * No DOM, WebView or third-party design-library runtime is bundled.
 */

import {ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  Input,
  type OnChanges,
  type OnInit,
  type SimpleChanges, RendererFactory2} from '@angular/core';
import { AngNativeRendererFactory2, NativeElement, ANGNATIVE_RENDERER_FACTORY } from '@angnative/core';
import { primitiveErrorKey, validatePrimitivePayload } from '@angnative/contract';

@Component({
  selector: 'na-card',
  standalone: true,
  template: ``,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaCardComponent implements OnInit, OnChanges {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(null, null);
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  /** JSON string: { title, subtitle?, actions?: [{ id, label }] }. */
  @Input() card = '{"title":"","subtitle":"","actions":[]}';

  ngOnInit(): void {
    this.emit();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['card'] && !changes['card'].firstChange) {
      this.emit();
    }
  }

  private emit(): void {
    this.renderer.setProperty(this.element, 'attr:card', this.card);
    const result = validatePrimitivePayload('card', this.card);
    this.renderer.setProperty(
      this.element,
      primitiveErrorKey('card'),
      result.ok ? null : JSON.stringify(result.errors),
    );
  }
}
