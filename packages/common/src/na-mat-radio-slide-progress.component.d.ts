/**
 * NaMatRadioGroupComponent — native Material radio group (`<na-mat-radio-group>`).
 */
import { type OnInit, EventEmitter } from '@angular/core';
export declare class NaMatRadioGroupComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    value: any;
    disabled: boolean;
    ariaLabel?: string;
    ariaLabelledby?: string;
    readonly change: EventEmitter<any>;
    ngOnInit(): void;
}
/**
 * NaMatRadioButtonComponent — native Material radio button (`<na-mat-radio-button>`).
 */
export declare class NaMatRadioButtonComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    value: any;
    disabled: boolean;
    color: 'primary' | 'accent' | 'warn';
    readonly change: EventEmitter<any>;
    ngOnInit(): void;
}
/**
 * NaMatSlideToggleComponent — native Material slide toggle (`<na-mat-slide-toggle>`).
 */
export declare class NaMatSlideToggleComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    checked: boolean;
    disabled: boolean;
    color: 'primary' | 'accent' | 'warn';
    labelPosition: 'before' | 'after';
    readonly change: EventEmitter<boolean>;
    ngOnInit(): void;
    private updateThumb;
    private getColorValue;
}
/**
 * NaMatSliderComponent — native Material slider (`<na-mat-slider>`).
 */
export declare class NaMatSliderComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    value: number;
    min: number;
    max: number;
    step: number;
    disabled: boolean;
    invert: boolean;
    thumbLabel: boolean;
    tickInterval: number;
    readonly input: EventEmitter<number>;
    readonly change: EventEmitter<number>;
    ngOnInit(): void;
}
/**
 * NaMatProgressSpinnerComponent — native Material progress spinner (`<na-mat-progress-spinner>`).
 */
export declare class NaMatProgressSpinnerComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    value: number | null;
    mode: 'determinate' | 'indeterminate';
    diameter: number;
    strokeWidth: number;
    color: 'primary' | 'accent' | 'warn';
    ngOnInit(): void;
    private getColorValue;
}
/**
 * NaMatProgressBarComponent — native Material progress bar (`<na-mat-progress-bar>`).
 */
export declare class NaMatProgressBarComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    value: number | null;
    bufferValue: number | null;
    mode: 'determinate' | 'indeterminate' | 'buffer' | 'query';
    color: 'primary' | 'accent' | 'warn';
    ngOnInit(): void;
    private getColorValue;
}
//# sourceMappingURL=na-mat-radio-slide-progress.component.d.ts.map