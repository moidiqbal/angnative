/**
 * NaMatButtonComponent — native Material button (`<na-mat-button>`).
 *
 * Maps to `na-mat-button` / Rust `NodeType::Custom:na-mat-button`.
 * Implements Material button variants: filled, outlined, text, icon.
 */
import { type OnInit, EventEmitter } from '@angular/core';
type MatButtonVariant = 'filled' | 'outlined' | 'text' | 'icon';
type MatButtonColor = 'primary' | 'accent' | 'warn';
export declare class NaMatButtonComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    variant: MatButtonVariant;
    color: MatButtonColor;
    disabled: boolean;
    disableRipple: boolean;
    readonly click: EventEmitter<void>;
    ngOnInit(): void;
    private applyVariantStyles;
    private applyColorStyles;
    private getColorValue;
}
export {};
//# sourceMappingURL=na-mat-button.component.d.ts.map