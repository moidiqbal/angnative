/**
 * NaMatAutocompleteComponent — native Material autocomplete (`<na-mat-autocomplete>`).
 */
import { type OnInit } from '@angular/core';
export declare class NaMatAutocompleteComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    panelClass: string | string[];
    autoActiveFirstOption: boolean;
    requireSelection: boolean;
    displayWith: (value: any) => string;
    ngOnInit(): void;
}
/**
 * NaMatAutocompleteTriggerComponent — autocomplete trigger (`<na-mat-autocomplete-trigger>`).
 */
export declare class NaMatAutocompleteTriggerComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    matAutocomplete?: NaMatAutocompleteComponent;
    matAutocompleteDisabled: boolean;
    ngOnInit(): void;
}
/**
 * NaMatSidenavContainerComponent — sidenav container (`<na-mat-sidenav-container>`).
 */
export declare class NaMatSidenavContainerComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    autosize: boolean;
    ngOnInit(): void;
}
/**
 * NaMatSidenavComponent — side navigation (`<na-mat-sidenav>`).
 */
export declare class NaMatSidenavComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    mode: 'over' | 'push' | 'side';
    opened: boolean;
    disableClose: boolean;
    position: 'start' | 'end';
    autoFocus: boolean;
    trapFocus: boolean;
    ngOnInit(): void;
}
/**
 * NaMatSidenavContentComponent — main content area (`<na-mat-sidenav-content>`).
 */
export declare class NaMatSidenavContentComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    ngOnInit(): void;
}
/**
 * NaMatListComponent — Material list (`<na-mat-list>`).
 */
export declare class NaMatListComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    dense: boolean;
    ngOnInit(): void;
}
/**
 * NaMatListItemComponent — list item (`<na-mat-list-item>`).
 */
export declare class NaMatListItemComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    disabled: boolean;
    lines: 1 | 2 | 3;
    dense: boolean;
    ngOnInit(): void;
}
/**
 * NaMatDividerComponent — Material divider (`<na-mat-divider>`).
 */
export declare class NaMatDividerComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    vertical: boolean;
    inset: boolean;
    ngOnInit(): void;
}
//# sourceMappingURL=na-mat-autocomplete-sidenav-list-divider.component.d.ts.map