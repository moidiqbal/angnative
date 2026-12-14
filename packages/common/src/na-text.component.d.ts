/**
 * NaTextComponent — native text (`<na-text>`).
 *
 * Maps to `na-text` / Rust `NodeType::Text`. Renders text content via
 * `renderer.setValue`, with @Input() text style bindings.
 *
 * The `text` input is reactive: signal/template changes after init are
 * pushed to the native element through an input setter.
 */
import { type OnInit } from '@angular/core';
export declare class NaTextComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    private _text?;
    set text(value: string | undefined);
    get text(): string | undefined;
    color?: string;
    fontSize?: string;
    fontWeight?: 'normal' | 'bold' | '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900';
    fontStyle?: 'normal' | 'italic' | 'oblique';
    fontFamily?: string;
    textAlign?: 'start' | 'center' | 'end' | 'left' | 'right' | 'justify';
    textDecoration?: 'none' | 'underline' | 'line-through';
    lineHeight?: string | 'normal';
    letterSpacing?: string | 'normal';
    ngOnInit(): void;
    private setStyle;
}
//# sourceMappingURL=na-text.component.d.ts.map