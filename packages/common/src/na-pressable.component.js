/**
 * NaPressableComponent — touchable native element (`<na-pressable>`).
 *
 * Maps to `na-pressable` / Rust `NodeType::Button`. Emits (press) on tap/click.
 */
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { ChangeDetectionStrategy, Component, ElementRef, inject, Input, Output, EventEmitter } from '@angular/core';
import { ANGNATIVE_RENDERER_FACTORY } from '@angnative/core';
let NaPressableComponent = class NaPressableComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.disabled = false;
        this.press = new EventEmitter();
    }
    ngOnInit() {
        this.renderer.setProperty(this.element, 'disabled', this.disabled);
        // Listen for native press events from the platform shell / Rust host.
        const unlisten = this.renderer.listen(this.element, 'press', (_event) => {
            if (this.disabled)
                return;
            this.press.emit();
        });
        // Store the unlisten function so the component can clean up.
        this.element.__pressUnlisten = unlisten;
    }
    setStyle(key, value) {
        if (value === undefined || value === null)
            return;
        this.renderer.setStyle(this.element, key, value);
    }
};
__decorate([
    Input()
], NaPressableComponent.prototype, "disabled", void 0);
__decorate([
    Output()
], NaPressableComponent.prototype, "press", void 0);
NaPressableComponent = __decorate([
    Component({
        selector: 'na-pressable',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaPressableComponent);
export { NaPressableComponent };
//# sourceMappingURL=na-pressable.component.js.map