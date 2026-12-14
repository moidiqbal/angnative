/**
 * NaViewComponent — native view container (`<na-view>`).
 *
 * Maps to `na-view` / Rust `NodeType::View`. A layout container that accepts
 * any children and forwards @Input() style bindings to the native renderer.
 */
import { type OnInit } from '@angular/core';
export declare class NaViewComponent implements OnInit {
    private readonly rendererFactory;
    private readonly renderer;
    private readonly element;
    width?: string;
    height?: string;
    minWidth?: string;
    minHeight?: string;
    maxWidth?: string;
    maxHeight?: string;
    flex?: number;
    flexGrow?: number;
    flexShrink?: number;
    flexBasis?: string;
    flexDirection?: 'row' | 'row-reverse' | 'column' | 'column-reverse';
    flexWrap?: 'nowrap' | 'wrap' | 'wrap-reverse';
    justifyContent?: 'flex-start' | 'flex-end' | 'center' | 'space-between' | 'space-around' | 'space-evenly';
    alignItems?: 'stretch' | 'flex-start' | 'flex-end' | 'center' | 'baseline';
    alignSelf?: 'auto' | 'stretch' | 'flex-start' | 'flex-end' | 'center' | 'baseline';
    alignContent?: 'stretch' | 'flex-start' | 'flex-end' | 'center' | 'space-between' | 'space-around';
    gap?: string;
    margin?: string;
    padding?: string;
    position?: 'static' | 'relative' | 'absolute';
    top?: string;
    right?: string;
    bottom?: string;
    left?: string;
    opacity?: number;
    backgroundColor?: string;
    borderWidth?: string;
    borderColor?: string;
    borderRadius?: string;
    ngOnInit(): void;
    private setStyle;
}
//# sourceMappingURL=na-view.component.d.ts.map