/**
 * NaCardComponent — native composite card surface (`<na-card>`).
 *
 * Maps to `Custom:na-card`. `attr:card` is an HTML-free JSON string describing
 * title/subtitle/actions; hosts may build real native widgets via viewCreator.
 * No DOM, WebView or third-party design-library runtime is bundled.
 */
import { type OnChanges, type OnInit, type SimpleChanges } from '@angular/core';
export declare class NaCardComponent implements OnInit, OnChanges {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    /** JSON string: { title, subtitle?, actions?: [{ id, label }] }. */
    card: string;
    ngOnInit(): void;
    ngOnChanges(changes: SimpleChanges): void;
    private emit;
}
//# sourceMappingURL=na-card.component.d.ts.map