/**
 * NaButtonComponent — native button (`<na-button>`).
 *
 * Maps to `na-button` / Rust `NodeType::Button`. A pressable element with
 * button styling defaults and an (click) output.
 */
import { type OnInit, EventEmitter } from '@angular/core';
export declare class NaButtonComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    disabled: boolean;
    text?: string;
    readonly click: EventEmitter<void>;
    ngOnInit(): void;
}
//# sourceMappingURL=na-button.component.d.ts.map