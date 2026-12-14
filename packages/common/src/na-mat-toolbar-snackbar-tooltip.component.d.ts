/**
 * NaMatToolbarComponent — native Material toolbar (`<na-mat-toolbar>`).
 *
 * Maps to `na-mat-toolbar` / Rust `NodeType::Custom:na-mat-toolbar`.
 */
import { type OnInit } from '@angular/core';
type MatToolbarColor = 'primary' | 'accent' | 'warn';
export declare class NaMatToolbarComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    color: MatToolbarColor;
    dense: boolean;
    ngOnInit(): void;
}
/**
 * NaMatDialogComponent — native Material dialog (`<na-mat-dialog>`).
 */
export declare class NaMatDialogComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    id: string;
    role: string;
    ariaModal: boolean;
    ariaLabel: string;
    ariaLabelledby: string;
    ariaDescribedby: string;
    disableClose: boolean;
    hasBackdrop: boolean;
    panelClass: string | string[];
    width: string;
    height: string;
    minWidth: string;
    minHeight: string;
    maxWidth: string;
    maxHeight: string;
    position: {
        top?: string;
        bottom?: string;
        left?: string;
        right?: string;
    };
    autoFocus: boolean;
    restoreFocus: boolean;
    ngOnInit(): void;
}
/**
 * NaMatDialogTitleComponent — dialog title (`<na-mat-dialog-title>`).
 */
export declare class NaMatDialogTitleComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    ngOnInit(): void;
}
/**
 * NaMatDialogContentComponent — dialog content (`<na-mat-dialog-content>`).
 */
export declare class NaMatDialogContentComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    ngOnInit(): void;
}
/**
 * NaMatDialogActionsComponent — dialog actions (`<na-mat-dialog-actions>`).
 */
export declare class NaMatDialogActionsComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    align: 'start' | 'center' | 'end';
    ngOnInit(): void;
}
/**
 * NaMatDialogCloseComponent — dialog close button (`<na-mat-dialog-close>`).
 */
export declare class NaMatDialogCloseComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    dialogResult: any;
    ngOnInit(): void;
}
/**
 * NaMatToolbarRowComponent — toolbar row for multi-row toolbars.
 */
export declare class NaMatToolbarRowComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    ngOnInit(): void;
}
/**
 * NaMatSnackBarComponent — native Material snackbar (`<na-mat-snack-bar>`).
 */
export declare class NaMatSnackBarComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    horizontalPosition: 'start' | 'center' | 'end' | 'left' | 'right';
    verticalPosition: 'top' | 'bottom';
    duration: number;
    panelClass: string | string[];
    ngOnInit(): void;
}
/**
 * NaMatSnackBarContainerComponent — snackbar container.
 */
export declare class NaMatSnackBarContainerComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    ngOnInit(): void;
}
/**
 * NaMatTooltipComponent — native Material tooltip (`<na-mat-tooltip>`).
 */
export declare class NaMatTooltipComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    message: string;
    position: 'above' | 'below' | 'left' | 'right' | 'before' | 'after';
    showDelay: number;
    hideDelay: number;
    disabled: boolean;
    ngOnInit(): void;
}
export {};
//# sourceMappingURL=na-mat-toolbar-snackbar-tooltip.component.d.ts.map