/**
 * NaCalendarComponent — native month calendar surface (`<na-calendar>`).
 *
 * Maps to `Custom:na-calendar`. `attr:events` is a JSON string describing a
 * native month-view reimplementation; no FullCalendar code or DOM is bundled.
 * Rendering belongs to a native `viewCreator`, not this Angular API.
 */
import { type OnInit } from '@angular/core';
export declare class NaCalendarComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    /** JSON string: { year, month, events: [{day,time,title,category}] }. */
    events: string;
    ngOnInit(): void;
    private emit;
}
//# sourceMappingURL=na-calendar.component.d.ts.map