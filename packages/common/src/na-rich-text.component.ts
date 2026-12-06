/**
 * NaRichTextComponent — native rich-text surface (`<na-rich-text>`).
 *
 * Maps to `Custom:na-rich-text`. `attr:document` is an HTML-free JSON string
 * describing runs and marks; native shells may render it with real spans via
 * a `viewCreator`. No Tiptap/CKEditor code, DOM or WebView is bundled.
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
  selector: 'na-rich-text',
  standalone: true,
  template: ``,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaRichTextComponent implements OnInit, OnChanges {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(null, null);
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  /** JSON string: { version, selection: [start,end], runs: [{text,marks:[...]}] }. */
  @Input() document = '{"version":1,"selection":[0,0],"runs":[]}';

  ngOnInit(): void {
    this.emit();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['document'] && !changes['document'].firstChange) {
      this.emit();
    }
  }

  private emit(): void {
    this.renderer.setProperty(this.element, 'attr:document', this.document);
    const result = validatePrimitivePayload('richText', this.document);
    this.renderer.setProperty(
      this.element,
      primitiveErrorKey('richText'),
      result.ok ? null : JSON.stringify(result.errors),
    );
  }
}
