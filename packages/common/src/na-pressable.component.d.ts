/**
 * NaPressableComponent — touchable native element (`<na-pressable>`).
 *
 * Maps to `na-pressable` / Rust `NodeType::Button`. Emits (press) on tap/click.
 */
import { type OnInit, EventEmitter } from '@angular/core';
export declare class NaPressableComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    disabled: boolean;
    readonly press: EventEmitter<void>;
    ngOnInit(): void;
    private setStyle;
}
//# sourceMappingURL=na-pressable.component.d.ts.map