/**
 * NaMatTableComponent — native Material table (`<na-mat-table>`).
 *
 * Maps to `na-mat-table` / Rust `NodeType::Custom:na-mat-table`.
 * Virtualized data table with sorting and pagination support.
 */
import { type OnInit } from '@angular/core';
export declare class NaMatTableComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    dataSource: any[];
    trackBy: (index: number, item: any) => any;
    multiTemplateDataRows: boolean;
    ngOnInit(): void;
}
/**
 * NaMatTableContainerComponent — scrollable table container.
 */
export declare class NaMatTableContainerComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    ngOnInit(): void;
}
/**
 * NaMatHeaderRowComponent — table header row.
 */
export declare class NaMatHeaderRowComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    columns: string[];
    ngOnInit(): void;
}
/**
 * NaMatRowComponent — table data row.
 */
export declare class NaMatRowComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    columns: string[];
    index: number;
    ngOnInit(): void;
}
/**
 * NaMatCellComponent — table data cell.
 */
export declare class NaMatCellComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    column: string;
    ngOnInit(): void;
}
/**
 * NaMatHeaderCellComponent — table header cell.
 */
export declare class NaMatHeaderCellComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    column: string;
    sortable: boolean;
    ngOnInit(): void;
}
/**
 * NaMatColumnDefComponent — column definition.
 */
export declare class NaMatColumnDefComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    name: string;
    ngOnInit(): void;
}
/**
 * NaMatSortComponent — table sorting directive.
 */
export declare class NaMatSortComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    active: string;
    direction: 'asc' | 'desc';
    ngOnInit(): void;
}
/**
 * NaMatSortHeaderComponent — sortable header.
 */
export declare class NaMatSortHeaderComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    start: 'asc' | 'desc';
    disableClear: boolean;
    ngOnInit(): void;
}
/**
 * NaMatPaginatorComponent — table pagination.
 */
export declare class NaMatPaginatorComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    length: number;
    pageSize: number;
    pageSizeOptions: number[];
    showFirstLastButtons: boolean;
    hidePageSize: boolean;
    ngOnInit(): void;
}
//# sourceMappingURL=na-mat-table.component.d.ts.map