/**
 * NaZorroButtonComponent — native NG-ZORRO button (`<na-nz-button>`).
 *
 * Maps to `na-nz-button` / Rust `NodeType::Custom:na-nz-button`.
 */
import { type OnInit } from '@angular/core';
type NzButtonType = 'default' | 'primary' | 'dashed' | 'text' | 'link';
type NzButtonShape = 'default' | 'circle' | 'round';
type NzButtonSize = 'large' | 'small' | 'default';
export declare class NaZorroButtonComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    nzType: NzButtonType;
    nzShape: NzButtonShape;
    nzSize: NzButtonSize;
    nzLoading: boolean;
    nzDisabled: boolean;
    nzGhost: boolean;
    nzDanger: boolean;
    nzBlock: boolean;
    nzIcon: string;
    nzSearch: boolean;
    nzTitle: string;
    ngOnInit(): void;
}
/**
 * NaZorroInputComponent — native NG-ZORRO input (`<na-nz-input>`).
 */
export declare class NaZorroInputComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    nzValue: string;
    nzPlaceholder: string;
    nzType: 'text' | 'password' | 'number' | 'textarea';
    nzSize: 'large' | 'small' | 'default';
    nzDisabled: boolean;
    nzReadOnly: boolean;
    nzMaxLength: number | null;
    nzShowCount: boolean;
    nzAutoSize: boolean;
    nzMinRows: number;
    nzMaxRows: number;
    nzAddOnBefore: string;
    nzAddOnAfter: string;
    nzPrefix: string;
    nzSuffix: string;
    nzAllowClear: boolean;
    nzStatus: 'error' | 'warning' | '';
    nzBorderless: boolean;
    nzAutocomplete: string;
    nzEnterSubmit: boolean;
    nzInputMode: 'text' | 'none' | 'decimal' | 'numeric' | 'tel' | 'search' | 'email' | 'url';
    ngOnInit(): void;
}
/**
 * NaZorroTableComponent — native NG-ZORRO table (`<na-nz-table>`).
 */
export declare class NaZorroTableComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    nzData: any[];
    nzColumns: any[];
    nzPageSize: number;
    nzPageIndex: number;
    nzTotal: number;
    nzShowPagination: boolean;
    nzShowSizeChanger: boolean;
    nzPageSizeOptions: number[];
    nzFrontEndPagination: boolean;
    nzShowQuickJumper: boolean;
    nzLoading: boolean;
    nzBordered: boolean;
    nzSize: 'large' | 'small' | 'default' | 'middle';
    nzTitle: string;
    nzFooter: string;
    nzNoResult: string;
    nzScroll: {
        x?: string;
        y?: string;
    };
    nzShowHeader: boolean;
    nzTableLayout: 'fixed' | 'auto';
    ngOnInit(): void;
}
/**
 * NaZorroModalComponent — native NG-ZORRO modal (`<na-nz-modal>`).
 */
export declare class NaZorroModalComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    nzTitle: string;
    nzContent: string;
    nzVisible: boolean;
    nzWidth: number;
    nzClosable: boolean;
    nzCloseIcon: string;
    nzMask: boolean;
    nzMaskClosable: boolean;
    nzKeyboard: boolean;
    nzCentered: boolean;
    nzBodyStyle: Record<string, string>;
    nzWrapClassName: string;
    nzZIndex: number;
    nzOkText: string;
    nzCancelText: string;
    nzOkType: string;
    nzOkDanger: boolean;
    nzOkLoading: boolean;
    nzOnOk: (() => void) | null;
    nzOnCancel: (() => void) | null;
    nzAfterClose: (() => void) | null;
    nzFooter: any;
    nzCloseOnNavigation: boolean;
    ngOnInit(): void;
}
/**
 * NaZorroMessageComponent — native NG-ZORRO message (`<na-nz-message>`).
 */
export declare class NaZorroMessageComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    nzTop: number;
    nzDuration: number;
    nzMaxCount: number;
    nzPauseOnHover: boolean;
    nzRtl: boolean;
    nzPrefixCls: string;
    ngOnInit(): void;
}
/**
 * NaZorroSelectComponent — native NG-ZORRO select (`<na-nz-select>`).
 */
export declare class NaZorroSelectComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    nzOptions: any[];
    nzPlaceHolder: string;
    nzValue: any;
    nzMode: 'default' | 'multiple' | 'tags' | 'combobox';
    nzDisabled: boolean;
    nzAllowClear: boolean;
    nzShowSearch: boolean;
    nzFilterOption: boolean;
    nzServerSearch: boolean;
    nzShowArrow: boolean;
    nzLoading: boolean;
    nzSize: 'large' | 'small' | 'default';
    nzDropdownMatchSelectWidth: boolean;
    nzDropdownStyle: Record<string, string>;
    nzDropdownClassName: string;
    nzMaxTagCount: number;
    nzMaxTagPlaceholder: ((omittedValues: any[]) => any) | null;
    nzNotFoundContent: string;
    nzCustomFilter: any;
    nzAutoFocus: boolean;
    nzBackfill: boolean;
    nzStatus: 'error' | 'warning' | '';
    nzBorderless: boolean;
    nzVirtual: boolean;
    nzOptionLabelProp: string;
    nzOptionValueProp: string;
    nzOptionGroupLabelProp: string;
    nzOptionGroupChildrenProp: string;
    nzSuffixIcon: string;
    nzRemoveIcon: string;
    nzClearIcon: string;
    nzMenuItemSelectedIcon: string;
    ngOnInit(): void;
}
/**
 * NaZorroDatePickerComponent — native NG-ZORRO date picker (`<na-nz-date-picker>`).
 */
export declare class NaZorroDatePickerComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    nzValue: Date | Date[] | null;
    nzPlaceHolder: string;
    nzFormat: string;
    nzDisabled: boolean;
    nzDisabledDate: ((current: Date) => boolean) | null;
    nzMode: 'date' | 'month' | 'year' | 'week';
    nzPicker: 'date' | 'week' | 'month' | 'quarter' | 'year';
    nzSize: 'large' | 'small' | 'default';
    nzAllowClear: boolean;
    nzShowNow: boolean;
    nzShowTime: {
        nzFormat?: string;
        nzHourStep?: number;
        nzMinuteStep?: number;
        nzSecondStep?: number;
    } | null;
    nzShowWeek: boolean;
    nzLocale: any;
    nzDropdownClassName: string;
    nzDropdownStyle: Record<string, string>;
    nzSuffixIcon: string;
    nzClearIcon: string;
    nzSuperNextIcon: string;
    nzSuperPrevIcon: string;
    nzNextIcon: string;
    nzPrevIcon: string;
    nzCellRender: ((current: Date) => any) | null;
    nzDateRender: ((current: Date) => any) | null;
    nzRenderExtraFooter: (() => any) | null;
    nzStatus: 'error' | 'warning' | '';
    nzBorderless: boolean;
    nzInputReadOnly: boolean;
    ngOnInit(): void;
    private formatDate;
    private formatSingleDate;
}
export {};
//# sourceMappingURL=na-zorro-components.component.d.ts.map