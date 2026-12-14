/**
 * NaTextInputComponent — native text input (`<na-text-input>`).
 *
 * Maps to `na-text-input` / Rust `NodeType::TextInput`. Two-way text binding
 * via `ngModel`; emits (input) on native text change.
 */
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { ChangeDetectionStrategy, Component, ElementRef, inject, Input, Output, EventEmitter } from '@angular/core';
import { ANGNATIVE_RENDERER_FACTORY } from '@angnative/core';
let NaTextInputComponent = class NaTextInputComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.value = '';
        this.disabled = false;
        this.input = new EventEmitter();
    }
    ngOnInit() {
        this.renderer.setValue(this.element, this.value);
        if (this.placeholder) {
            this.renderer.setProperty(this.element, 'placeholder', this.placeholder);
        }
        this.renderer.setProperty(this.element, 'disabled', this.disabled);
        const unlisten = this.renderer.listen(this.element, 'text-input', (event) => {
            const next = event?.text ?? event?.value ?? '';
            this.value = next;
            this.input.emit(next);
        });
        this.element.__textInputUnlisten = unlisten;
    }
    onInput(_event) {
        // Native text-input events arrive via the listen callback above.
    }
    /** Programmatic value update (ngModel writes here). */
    writeValue(value) {
        this.value = value ?? '';
        this.renderer.setValue(this.element, this.value);
    }
};
__decorate([
    Input()
], NaTextInputComponent.prototype, "value", void 0);
__decorate([
    Input()
], NaTextInputComponent.prototype, "placeholder", void 0);
__decorate([
    Input()
], NaTextInputComponent.prototype, "disabled", void 0);
__decorate([
    Output()
], NaTextInputComponent.prototype, "input", void 0);
NaTextInputComponent = __decorate([
    Component({
        selector: 'na-text-input',
        standalone: true,
        template: ``,
        changeDetection: ChangeDetectionStrategy.OnPush,
        host: {
            '(input)': 'onInput($event)',
        },
    })
], NaTextInputComponent);
export { NaTextInputComponent };
//# sourceMappingURL=na-text-input.component.js.map