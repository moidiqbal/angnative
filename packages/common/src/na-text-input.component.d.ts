/**
 * NaTextInputComponent — native text input (`<na-text-input>`).
 *
 * Maps to `na-text-input` / Rust `NodeType::TextInput`. Two-way text binding
 * via `ngModel`; emits (input) on native text change.
 */
import { type OnInit, EventEmitter } from '@angular/core';
export declare class NaTextInputComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    value: string;
    placeholder?: string;
    disabled: boolean;
    readonly input: EventEmitter<string>;
    ngOnInit(): void;
    onInput(_event: any): void;
    /** Programmatic value update (ngModel writes here). */
    writeValue(value: string): void;
}
//# sourceMappingURL=na-text-input.component.d.ts.map