/**
 * NaMatChipComponent — native Material chip (`<na-mat-chip>`).
 */
import { type OnInit, EventEmitter } from '@angular/core';
export declare class NaMatChipComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    selected: boolean;
    selectable: boolean;
    removable: boolean;
    color: 'primary' | 'accent' | 'warn';
    disabled: boolean;
    readonly removed: EventEmitter<void>;
    ngOnInit(): void;
    private updateSelectedState;
    private getColorValue;
}
/**
 * NaMatChipListComponent — chip list container (`<na-mat-chip-list>`).
 */
export declare class NaMatChipListComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    ariaLabel?: string;
    ngOnInit(): void;
}
/**
 * NaMatMenuComponent — native Material menu (`<na-mat-menu>`).
 */
export declare class NaMatMenuComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    xPosition: 'before' | 'after';
    yPosition: 'above' | 'below';
    overlapTrigger: boolean;
    ngOnInit(): void;
}
/**
 * NaMatMenuTriggerComponent — menu trigger directive (`<na-mat-menu-trigger>`).
 */
export declare class NaMatMenuTriggerComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    matMenuTriggerFor?: NaMatMenuComponent;
    ngOnInit(): void;
}
/**
 * NaMatMenuItemComponent — menu item (`<na-mat-menu-item>`).
 */
export declare class NaMatMenuItemComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    disabled: boolean;
    ngOnInit(): void;
}
/**
 * NaMatDatepickerComponent — native Material datepicker (`<na-mat-datepicker>`).
 */
export declare class NaMatDatepickerComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    startView: 'month' | 'year' | 'multi-year';
    startAt?: Date;
    minDate?: Date;
    maxDate?: Date;
    dateFilter?: (date: Date | null) => boolean;
    touchUi: boolean;
    ngOnInit(): void;
}
/**
 * NaMatDatepickerInputComponent — datepicker input (`<na-mat-datepicker-input>`).
 */
export declare class NaMatDatepickerInputComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    matDatepicker?: NaMatDatepickerComponent;
    matDatepickerFilter?: (date: Date | null) => boolean;
    placeholder: string;
    disabled: boolean;
    required: boolean;
    min?: Date;
    max?: Date;
    ngOnInit(): void;
}
/**
 * NaMatDatepickerToggleComponent — datepicker toggle button (`<na-mat-datepicker-toggle>`).
 */
export declare class NaMatDatepickerToggleComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    matDatepicker?: NaMatDatepickerComponent;
    disabled: boolean;
    ngOnInit(): void;
}
//# sourceMappingURL=na-mat-chip-menu-datepicker.component.d.ts.map