/**
 * NaMatExpansionPanelComponent — native Material expansion panel (`<na-mat-expansion-panel>`).
 */
import { type OnInit, EventEmitter } from '@angular/core';
export declare class NaMatExpansionPanelComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    expanded: boolean;
    disabled: boolean;
    hideToggle: boolean;
    displayMode: 'default' | 'flat' | 'accordion';
    readonly opened: EventEmitter<void>;
    readonly closed: EventEmitter<void>;
    ngOnInit(): void;
    private updateExpandedState;
}
/**
 * NaMatExpansionPanelHeaderComponent — expansion panel header (`<na-mat-expansion-panel-header>`).
 */
export declare class NaMatExpansionPanelHeaderComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    expanded: boolean;
    disabled: boolean;
    ngOnInit(): void;
}
/**
 * NaMatExpansionPanelTitleComponent — expansion panel title (`<na-mat-expansion-panel-title>`).
 */
export declare class NaMatExpansionPanelTitleComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    ngOnInit(): void;
}
/**
 * NaMatExpansionPanelDescriptionComponent — expansion panel description (`<na-mat-expansion-panel-description>`).
 */
export declare class NaMatExpansionPanelDescriptionComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    ngOnInit(): void;
}
/**
 * NaMatStepperComponent — native Material stepper (`<na-mat-stepper>`).
 */
export declare class NaMatStepperComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    linear: boolean;
    orientation: 'horizontal' | 'vertical';
    labelPosition: 'bottom' | 'end';
    selectedIndex: number;
    ngOnInit(): void;
}
/**
 * NaMatStepComponent — stepper step (`<na-mat-step>`).
 */
export declare class NaMatStepComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    label: string;
    errorMessage?: string;
    completed: boolean;
    editable: boolean;
    optional: boolean;
    state: 'number' | 'edit' | 'done' | 'error';
    ngOnInit(): void;
}
/**
 * NaMatTabsComponent — native Material tabs (`<na-mat-tabs>`).
 */
export declare class NaMatTabsComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    selectedIndex: number;
    animationDuration: number;
    disableRipple: boolean;
    ngOnInit(): void;
}
/**
 * NaMatTabGroupComponent — tab group (`<na-mat-tab-group>`).
 */
export declare class NaMatTabGroupComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    selectedIndex: number;
    dynamicHeight: boolean;
    preserveContent: boolean;
    animationDuration: number;
    ngOnInit(): void;
}
/**
 * NaMatTabComponent — individual tab (`<na-mat-tab>`).
 */
export declare class NaMatTabComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    label: string;
    disabled: boolean;
    icon?: string;
    ngOnInit(): void;
}
/**
 * NaMatTabLabelComponent — tab label (`<na-mat-tab-label>`).
 */
export declare class NaMatTabLabelComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    disabled: boolean;
    ngOnInit(): void;
}
//# sourceMappingURL=na-mat-expansion-stepper-tabs.component.d.ts.map