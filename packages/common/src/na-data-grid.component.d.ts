/**
 * NaDataGridComponent — native virtualized data grid (`<na-data-grid>`).
 *
 * Maps to the `na-data-grid` contract / `Custom:na-data-grid` wire node. The
 * reusable grid payload arrives as a JSON **string** through `attr:rows`,
 * mirroring `attr:bars` on `<na-candlestick>`. This Angular API emits only
 * renderer mutations; the native virtualized view lives in native-ui-core via
 * its `viewCreator` hook. No DOM, WebView or device behavior is claimed here.
 */
import { type OnInit } from '@angular/core';
export declare class NaDataGridComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    /** JSON string: { columns: [{key,label,weight}], rows: [...], stableIdKey }. */
    rows: string;
    /**
     * Native shells dispatch a `rowPress` event with `{ id }`. The event name is
     * part of the contract; consumers bind `(rowPress)` in their template.
     */
    ngOnInit(): void;
    private emit;
}
//# sourceMappingURL=na-data-grid.component.d.ts.map