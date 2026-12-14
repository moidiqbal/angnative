/**
 * NaCalendarComponent — native month calendar surface (`<na-calendar>`).
 *
 * Maps to `Custom:na-calendar`. `attr:events` is a JSON string describing a
 * native month-view reimplementation; no FullCalendar code or DOM is bundled.
 * Rendering belongs to a native `viewCreator`, not this Angular API.
 */
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { ChangeDetectionStrategy, Component, ElementRef, inject, Input } from '@angular/core';
import { ANGNATIVE_RENDERER_FACTORY } from '@angnative/core';
import { primitiveErrorKey, validatePrimitivePayload } from '@angnative/contract';
let NaCalendarComponent = class NaCalendarComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        /** JSON string: { year, month, events: [{day,time,title,category}] }. */
        this.events = '{"year":2026,"month":10,"events":[]}';
    }
    ngOnInit() {
        this.emit();
    }
    emit() {
        this.renderer.setProperty(this.element, 'attr:events', this.events);
        const result = validatePrimitivePayload('calendar', this.events);
        this.renderer.setProperty(this.element, primitiveErrorKey('calendar'), result.ok ? null : JSON.stringify(result.errors));
    }
};
__decorate([
    Input()
], NaCalendarComponent.prototype, "events", void 0);
NaCalendarComponent = __decorate([
    Component({
        selector: 'na-calendar',
        standalone: true,
        template: ``,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaCalendarComponent);
export { NaCalendarComponent };
//# sourceMappingURL=na-calendar.component.js.map