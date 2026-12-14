/**
 * NaRichTextComponent — native rich-text surface (`<na-rich-text>`).
 *
 * Maps to `Custom:na-rich-text`. `attr:document` is an HTML-free JSON string
 * describing runs and marks; native shells may render it with real spans via
 * a `viewCreator`. No Tiptap/CKEditor code, DOM or WebView is bundled.
 */
import { type OnChanges, type OnInit, type SimpleChanges } from '@angular/core';
export declare class NaRichTextComponent implements OnInit, OnChanges {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    /** JSON string: { version, selection: [start,end], runs: [{text,marks:[...]}] }. */
    document: string;
    ngOnInit(): void;
    ngOnChanges(changes: SimpleChanges): void;
    private emit;
}
//# sourceMappingURL=na-rich-text.component.d.ts.map