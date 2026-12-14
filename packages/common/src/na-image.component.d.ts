/**
 * NaImageComponent — native image (`<na-image>`).
 *
 * Maps to `na-image` / Rust `NodeType::Image`. Loads from `src` URI.
 */
import { type OnInit } from '@angular/core';
export declare class NaImageComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    src?: string;
    width?: string;
    height?: string;
    ngOnInit(): void;
}
//# sourceMappingURL=na-image.component.d.ts.map