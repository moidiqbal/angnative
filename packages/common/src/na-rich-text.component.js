/**
 * NaRichTextComponent — native rich-text surface (`<na-rich-text>`).
 *
 * Maps to `Custom:na-rich-text`. `attr:document` is an HTML-free JSON string
 * describing runs and marks; native shells may render it with real spans via
 * a `viewCreator`. No Tiptap/CKEditor code, DOM or WebView is bundled.
 */
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { ChangeDetectionStrategy, Component, ElementRef, inject, Input } from '@angular/core';
import { ANGNATIVE_RENDERER_FACTORY } from '@angnative/core';
import { primitiveErrorKey, validatePrimitivePayload } from '@angnative/contract';
let NaRichTextComponent = class NaRichTextComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        /** JSON string: { version, selection: [start,end], runs: [{text,marks:[...]}] }. */
        this.document = '{"version":1,"selection":[0,0],"runs":[]}';
    }
    ngOnInit() {
        this.emit();
    }
    ngOnChanges(changes) {
        if (changes['document'] && !changes['document'].firstChange) {
            this.emit();
        }
    }
    emit() {
        this.renderer.setProperty(this.element, 'attr:document', this.document);
        const result = validatePrimitivePayload('richText', this.document);
        this.renderer.setProperty(this.element, primitiveErrorKey('richText'), result.ok ? null : JSON.stringify(result.errors));
    }
};
__decorate([
    Input()
], NaRichTextComponent.prototype, "document", void 0);
NaRichTextComponent = __decorate([
    Component({
        selector: 'na-rich-text',
        standalone: true,
        template: ``,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaRichTextComponent);
export { NaRichTextComponent };
//# sourceMappingURL=na-rich-text.component.js.map