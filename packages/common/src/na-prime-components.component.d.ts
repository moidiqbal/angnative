/**
 * NaPrimeButtonComponent — native PrimeNG button (`<na-p-button>`).
 *
 * Maps to `na-p-button` / Rust `NodeType::Custom:na-p-button`.
 */
import { type OnInit } from '@angular/core';
type PrimeButtonType = 'button' | 'submit' | 'reset';
type PrimeButtonSeverity = 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'danger' | 'help';
type PrimeButtonSize = 'small' | 'large' | '';
export declare class NaPrimeButtonComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    label: string;
    icon: string;
    iconPos: 'left' | 'right';
    badge: string;
    severity: PrimeButtonSeverity;
    size: PrimeButtonSize;
    raised: boolean;
    rounded: boolean;
    outlined: boolean;
    text: boolean;
    loading: boolean;
    disabled: boolean;
    type: PrimeButtonType;
    tabIndex: number;
    ngOnInit(): void;
}
/**
 * NaPrimeInputTextComponent — native PrimeNG input text (`<na-p-input-text>`).
 */
export declare class NaPrimeInputTextComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    value: string;
    placeholder: string;
    type: 'text' | 'password' | 'email' | 'number' | 'tel' | 'url';
    name: string;
    disabled: boolean;
    readonly: boolean;
    required: boolean;
    size: 'small' | 'large' | '';
    fluid: boolean;
    autocomplete: string;
    maxlength: number | null;
    minlength: number | null;
    pattern: string;
    ariaLabel: string;
    ariaLabelledby: string;
    ariaDescribedby: string;
    inputId: string;
    inputStyle: Record<string, string>;
    inputStyleClass: string;
    ngOnInit(): void;
}
/**
 * NaPrimeTableComponent — native PrimeNG table (`<na-p-table>`).
 */
export declare class NaPrimeTableComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    value: any[];
    columns: any[];
    selectionMode: 'single' | 'multiple' | '';
    selection: any;
    dataKey: string;
    paginator: boolean;
    rows: number;
    first: number;
    totalRecords: number;
    rowsPerPageOptions: number[];
    sortMode: 'single' | 'multiple';
    sortField: string;
    sortOrder: number;
    multiSortMeta: any[];
    filterFields: string[];
    globalFilterFields: string[];
    filterDelay: number;
    filterMatchMode: 'startsWith' | 'contains' | 'endsWith' | 'equals' | 'notEquals' | 'in' | 'lt' | 'lte' | 'gt' | 'gte';
    filterLocale: string;
    emptyMessage: string;
    loading: boolean;
    loadingIcon: string;
    scrollable: boolean;
    scrollHeight: string;
    frozenWidth: string;
    frozenValue: any[];
    frozenColumns: any[];
    resizableColumns: boolean;
    columnResizeMode: 'fit' | 'expand';
    reorderableColumns: boolean;
    rowHover: boolean;
    rowExpandMode: 'single' | 'multiple';
    expandedRows: any[];
    rowGroupMode: 'rowspan' | 'subheader';
    showGridlines: boolean;
    showColumnHeaders: boolean;
    showRowHover: boolean;
    stripedRows: boolean;
    responsiveLayout: 'scroll' | 'stack';
    breakpoints: Record<string, string>;
    exportFilename: string;
    style: Record<string, string>;
    styleClass: string;
    tableStyle: Record<string, string>;
    tableStyleClass: string;
    ngOnInit(): void;
}
/**
 * NaPrimeDialogComponent — native PrimeNG dialog (`<na-p-dialog>`).
 */
export declare class NaPrimeDialogComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    header: string;
    visible: boolean;
    modal: boolean;
    style: Record<string, string>;
    styleClass: string;
    headerStyle: Record<string, string>;
    contentStyle: Record<string, string>;
    footerStyle: Record<string, string>;
    baseZIndex: number;
    position: 'center' | 'top' | 'bottom' | 'left' | 'right' | 'topleft' | 'topright' | 'bottomleft' | 'bottomright';
    showHeader: boolean;
    closeOnEscape: boolean;
    dismissableMask: boolean;
    rtl: boolean;
    closable: boolean;
    draggable: boolean;
    resizable: boolean;
    appendTo: 'body' | HTMLElement;
    autoZIndex: boolean;
    focusOnShow: boolean;
    focusTrap: boolean;
    transitionOptions: string;
    maskTransitionOptions: string;
    breakpoints: Record<string, string>;
    maximizable: boolean;
    minimized: boolean;
    closeIcon: string;
    ngOnInit(): void;
}
/**
 * NaPrimeToastComponent — native PrimeNG toast (`<na-p-toast>`).
 */
export declare class NaPrimeToastComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'top-center' | 'bottom-center' | 'center';
    baseZIndex: number;
    showTransitionOptions: string;
    hideTransitionOptions: string;
    life: number;
    progressBar: boolean;
    group: boolean;
    preventDuplicates: boolean;
    closeIcon: string;
    escapeKey: boolean;
    style: Record<string, string>;
    styleClass: string;
    ngOnInit(): void;
}
/**
 * NaPrimeDropdownComponent — native PrimeNG dropdown (`<na-p-dropdown>`).
 */
export declare class NaPrimeDropdownComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    options: any[];
    optionLabel: string;
    optionValue: string;
    optionGroupLabel: string;
    optionGroupChildren: string;
    optionDisabled: string;
    defaultLabel: string;
    placeholder: string;
    disabled: boolean;
    filter: boolean;
    filterBy: string;
    filterMatchMode: 'startsWith' | 'contains' | 'endsWith' | 'equals' | 'custom';
    filterPlaceholder: string;
    filterLocale: string;
    filterValue: string;
    showClear: boolean;
    editable: boolean;
    maxLength: number;
    appendTo: 'body' | HTMLElement;
    autoZIndex: boolean;
    baseZIndex: number;
    autoOptionFocus: boolean;
    autoWidth: boolean;
    scrollHeight: string;
    virtualScrollerOptions: any;
    style: Record<string, string>;
    styleClass: string;
    panelStyle: Record<string, string>;
    panelStyleClass: string;
    optionStyle: Record<string, string>;
    optionStyleClass: string;
    groupStyle: Record<string, string>;
    groupStyleClass: string;
    dropdownIcon: string;
    clearIcon: string;
    filterIcon: string;
    loadingIcon: string;
    filterInputAutoFocus: boolean;
    autoDisplayFirst: boolean;
    required: boolean;
    name: string;
    inputId: string;
    ariaLabel: string;
    ariaLabelledby: string;
    ariaDescribedby: string;
    tabIndex: number;
    ngOnInit(): void;
}
/**
 * NaPrimeCalendarComponent — native PrimeNG calendar (`<na-p-calendar>`).
 */
export declare class NaPrimeCalendarComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    value: Date | Date[] | null;
    selectionMode: 'single' | 'multiple' | 'range';
    dateFormat: string;
    placeholder: string;
    disabled: boolean;
    readonly: boolean;
    required: boolean;
    showIcon: boolean;
    icon: string;
    showTime: boolean;
    hourFormat: string;
    timeOnly: boolean;
    stepHour: number;
    stepMinute: number;
    stepSecond: number;
    showSeconds: boolean;
    showButtonBar: boolean;
    todayButtonStyleClass: string;
    clearButtonStyleClass: string;
    showOtherMonths: boolean;
    selectOtherMonths: boolean;
    defaultDate: Date | null;
    minDate: Date | null;
    maxDate: Date | null;
    disabledDates: any[];
    disabledDays: number[];
    view: 'date' | 'month' | 'year' | 'time';
    numberOfMonths: number;
    keepInvalid: boolean;
    appendTo: 'body' | HTMLElement;
    autoZIndex: boolean;
    baseZIndex: number;
    touchUI: boolean;
    style: Record<string, string>;
    styleClass: string;
    panelStyle: Record<string, string>;
    panelStyleClass: string;
    inputStyle: Record<string, string>;
    inputStyleClass: string;
    name: string;
    inputId: string;
    ariaLabel: string;
    ariaLabelledby: string;
    ariaDescribedby: string;
    tabIndex: number;
    ngOnInit(): void;
}
export {};
//# sourceMappingURL=na-prime-components.component.d.ts.map