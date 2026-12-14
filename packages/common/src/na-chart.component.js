/**
 * NaChartComponent — native chart surface (`<na-chart>`).
 *
 * Maps to `Custom:na-chart`. `attr:series` is a JSON string describing a native
 * reimplementation (kind/title/unit/entries); no ECharts code or DOM canvas is
 * bundled. Rendering belongs to a native `viewCreator`, not this Angular API.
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
let NaChartComponent = class NaChartComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        /** JSON string: { kind, title, unit, entries: [{label,value,color}] }. */
        this.series = '{"kind":"bar","title":"","unit":"","entries":[]}';
    }
    ngOnInit() {
        this.emit();
    }
    emit() {
        this.renderer.setProperty(this.element, 'attr:series', this.series);
        const result = validatePrimitivePayload('chart', this.series);
        this.renderer.setProperty(this.element, primitiveErrorKey('chart'), result.ok ? null : JSON.stringify(result.errors));
    }
};
__decorate([
    Input()
], NaChartComponent.prototype, "series", void 0);
NaChartComponent = __decorate([
    Component({
        selector: 'na-chart',
        standalone: true,
        template: ``,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaChartComponent);
export { NaChartComponent };
//# sourceMappingURL=na-chart.component.js.map