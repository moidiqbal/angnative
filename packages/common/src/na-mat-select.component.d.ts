/**
 * NaMatSelectComponent — native Material select (`<na-mat-select>`).
 *
 * Maps to `na-mat-select` / Rust `NodeType::Custom:na-mat-select`.
 */
import { type OnInit, EventEmitter } from '@angular/core';
export declare class NaMatSelectComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    value: any;
    placeholder: string;
    disabled: boolean;
    required: boolean;
    multiple: boolean;
    panelClass: string;
    readonly selectionChange: EventEmitter<any>;
    ngOnInit(): void;
}
/**
 * NaMatOptionComponent — select option (`<na-mat-option>`).
 */
export declare class NaMatOptionComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    value: any;
    disabled: boolean;
    ngOnInit(): void;
}
/**
 * NaMatIconComponent — native Material icon (`<na-mat-icon>`).
 */
export declare class NaMatIconComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    fontSet: string;
    fontIcon?: string;
    inline: boolean;
    ngOnInit(): void;
}
/**
 * NaMatCheckboxComponent — native Material checkbox (`<na-mat-checkbox>`).
 */
export declare class NaMatCheckboxComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    checked: boolean;
    disabled: boolean;
    indeterminate: boolean;
    color: 'primary' | 'accent' | 'warn';
    readonly change: EventEmitter<boolean>;
    ngOnInit(): void;
    private updateCheckedState;
    private getColorValue;
}
//# sourceMappingURL=na-mat-select.component.d.ts.map