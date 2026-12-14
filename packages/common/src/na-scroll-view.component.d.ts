/**
 * NaScrollViewComponent — native scroll view (`<na-scroll-view>`).
 *
 * Maps to `na-scroll-view` / Rust `NodeType::ScrollView`. A scrollable
 * container that accepts any children.
 */
import { type OnInit } from '@angular/core';
export declare class NaScrollViewComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    width?: string;
    height?: string;
    ngOnInit(): void;
}
//# sourceMappingURL=na-scroll-view.component.d.ts.map