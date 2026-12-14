/**
 * NaChartComponent — native chart surface (`<na-chart>`).
 *
 * Maps to `Custom:na-chart`. `attr:series` is a JSON string describing a native
 * reimplementation (kind/title/unit/entries); no ECharts code or DOM canvas is
 * bundled. Rendering belongs to a native `viewCreator`, not this Angular API.
 */
import { type OnInit } from '@angular/core';
export declare class NaChartComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    /** JSON string: { kind, title, unit, entries: [{label,value,color}] }. */
    series: string;
    ngOnInit(): void;
    private emit;
}
//# sourceMappingURL=na-chart.component.d.ts.map