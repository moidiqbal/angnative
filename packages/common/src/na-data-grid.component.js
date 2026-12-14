/**
 * NaDataGridComponent — native virtualized data grid (`<na-data-grid>`).
 *
 * Maps to the `na-data-grid` contract / `Custom:na-data-grid` wire node. The
 * reusable grid payload arrives as a JSON **string** through `attr:rows`,
 * mirroring `attr:bars` on `<na-candlestick>`. This Angular API emits only
 * renderer mutations; the native virtualized view lives in native-ui-core via
 * its `viewCreator` hook. No DOM, WebView or device behavior is claimed here.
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
let NaDataGridComponent = class NaDataGridComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        /** JSON string: { columns: [{key,label,weight}], rows: [...], stableIdKey }. */
        this.rows = '{"columns":[],"rows":[]}';
    }
    /**
     * Native shells dispatch a `rowPress` event with `{ id }`. The event name is
     * part of the contract; consumers bind `(rowPress)` in their template.
     */
    ngOnInit() {
        this.emit();
    }
    emit() {
        this.renderer.setProperty(this.element, 'attr:rows', this.rows);
        const result = validatePrimitivePayload('dataGrid', this.rows);
        this.renderer.setProperty(this.element, primitiveErrorKey('dataGrid'), result.ok ? null : JSON.stringify(result.errors));
    }
};
__decorate([
    Input()
], NaDataGridComponent.prototype, "rows", void 0);
NaDataGridComponent = __decorate([
    Component({
        selector: 'na-data-grid',
        standalone: true,
        template: ``,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaDataGridComponent);
export { NaDataGridComponent };
//# sourceMappingURL=na-data-grid.component.js.map