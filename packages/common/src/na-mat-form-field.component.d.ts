/**
 * NaMatFormFieldComponent — native Material form field (`<na-mat-form-field>`).
 *
 * Maps to `na-mat-form-field` / Rust `NodeType::Custom:na-mat-form-field`.
 * Wrapper for form field components (label, input, hint, error).
 */
import { type OnInit } from '@angular/core';
type MatFormFieldAppearance = 'fill' | 'outline' | 'standard';
export declare class NaMatFormFieldComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    appearance: MatFormFieldAppearance;
    color: 'primary' | 'accent' | 'warn';
    floatLabel: 'auto' | 'always' | 'never';
    hideRequiredMarker: boolean;
    ngOnInit(): void;
}
/**
 * NaMatLabelComponent — form field label.
 */
export declare class NaMatLabelComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    ngOnInit(): void;
}
/**
 * NaMatInputComponent — native Material input (`<na-mat-input>`).
 *
 * Maps to `na-mat-input` / Rust `NodeType::Custom:na-mat-input`.
 */
export declare class NaMatInputComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    type: 'text' | 'password' | 'email' | 'number' | 'tel' | 'url';
    placeholder: string;
    value: string;
    disabled: boolean;
    required: boolean;
    readonly: boolean;
    autocomplete: string;
    maxLength?: number;
    minLength?: number;
    pattern?: string;
    ariaLabel?: string;
    ariaDescribedBy?: string;
    ngOnInit(): void;
}
/**
 * NaMatHintComponent — form field hint text.
 */
export declare class NaMatHintComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    align: 'start' | 'end';
    ngOnInit(): void;
}
/**
 * NaMatErrorComponent — form field error text.
 */
export declare class NaMatErrorComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    ngOnInit(): void;
}
export {};
//# sourceMappingURL=na-mat-form-field.component.d.ts.map