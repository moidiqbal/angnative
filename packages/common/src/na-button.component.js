/**
 * NaButtonComponent — native button (`<na-button>`).
 *
 * Maps to `na-button` / Rust `NodeType::Button`. A pressable element with
 * button styling defaults and an (click) output.
 */
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { ChangeDetectionStrategy, Component, ElementRef, inject, Input, Output, EventEmitter } from '@angular/core';
import { ANGNATIVE_RENDERER_FACTORY } from '@angnative/core';
let NaButtonComponent = class NaButtonComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.disabled = false;
        this.click = new EventEmitter();
    }
    ngOnInit() {
        if (this.text !== undefined && this.text !== null) {
            this.renderer.setValue(this.element, String(this.text));
        }
        this.renderer.setProperty(this.element, 'disabled', this.disabled);
        const unlisten = this.renderer.listen(this.element, 'press', (_event) => {
            if (this.disabled)
                return;
            this.click.emit();
        });
        this.element.__pressUnlisten = unlisten;
    }
};
__decorate([
    Input()
], NaButtonComponent.prototype, "disabled", void 0);
__decorate([
    Input()
], NaButtonComponent.prototype, "text", void 0);
__decorate([
    Output()
], NaButtonComponent.prototype, "click", void 0);
NaButtonComponent = __decorate([
    Component({
        selector: 'na-button',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaButtonComponent);
export { NaButtonComponent };
//# sourceMappingURL=na-button.component.js.map