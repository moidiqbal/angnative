/**
 * NaMatToolbarComponent — native Material toolbar (`<na-mat-toolbar>`).
 *
 * Maps to `na-mat-toolbar` / Rust `NodeType::Custom:na-mat-toolbar`.
 */
import {ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  Input,
  type OnInit, RendererFactory2} from '@angular/core';
import {
  AngNativeRendererFactory2,
  NativeElement, ANGNATIVE_RENDERER_FACTORY} from '@angnative/core';

type MatToolbarColor = 'primary' | 'accent' | 'warn';

@Component({
  selector: 'na-mat-toolbar',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatToolbarComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() color: MatToolbarColor = 'primary';
  @Input() dense = false;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'display', 'flex');
    this.renderer.setStyle(this.element, 'flexDirection', 'row');
    this.renderer.setStyle(this.element, 'alignItems', 'center');
    this.renderer.setStyle(this.element, 'height', this.dense ? '48px' : '64px');
    this.renderer.setStyle(this.element, 'padding', '0 16px');
    this.renderer.setStyle(this.element, 'color', 'white');
    this.renderer.setStyle(this.element, 'fontSize', '20px');
    this.renderer.setStyle(this.element, 'fontWeight', '500');

    switch (this.color) {
      case 'primary':
        this.renderer.setStyle(this.element, 'backgroundColor', '#3f51b5');
        break;
      case 'accent':
        this.renderer.setStyle(this.element, 'backgroundColor', '#ff4081');
        break;
      case 'warn':
        this.renderer.setStyle(this.element, 'backgroundColor', '#f44336');
        break;
    }
  }
}

/**
 * NaMatToolbarRowComponent — toolbar row for multi-row toolbars.
 */
@Component({
  selector: 'na-mat-toolbar-row',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatToolbarRowComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'display', 'flex');
    this.renderer.setStyle(this.element, 'flexDirection', 'row');
    this.renderer.setStyle(this.element, 'alignItems', 'center');
    this.renderer.setStyle(this.element, 'width', '100%');
  }
}

/**
 * NaMatSnackBarComponent — native Material snackbar (`<na-mat-snack-bar>`).
 */
@Component({
  selector: 'na-mat-snack-bar',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatSnackBarComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() horizontalPosition: 'start' | 'center' | 'end' | 'left' | 'right' = 'center';
  @Input() verticalPosition: 'top' | 'bottom' = 'bottom';
  @Input() duration = 5000;
  @Input() panelClass: string | string[] = '';

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'minWidth', '288px');
    this.renderer.setStyle(this.element, 'maxWidth', '568px');
    this.renderer.setStyle(this.element, 'minHeight', '48px');
    this.renderer.setStyle(this.element, 'padding', '14px 16px');
    this.renderer.setStyle(this.element, 'borderRadius', '4px');
    this.renderer.setStyle(this.element, 'backgroundColor', '#323232');
    this.renderer.setStyle(this.element, 'color', 'white');
    this.renderer.setStyle(this.element, 'fontSize', '14px');
    this.renderer.setStyle(this.element, 'fontWeight', '400');
    this.renderer.setStyle(this.element, 'lineHeight', '1.42857');
    this.renderer.setStyle(this.element, 'display', 'flex');
    this.renderer.setStyle(this.element, 'alignItems', 'center');
    this.renderer.setProperty(this.element, 'role', 'alert');
    this.renderer.setProperty(this.element, 'aria-live', 'polite');
    this.renderer.setProperty(this.element, 'aria-atomic', 'true');
  }
}

/**
 * NaMatSnackBarContainerComponent — snackbar container.
 */
@Component({
  selector: 'na-mat-snack-bar-container',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatSnackBarContainerComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'display', 'flex');
    this.renderer.setStyle(this.element, 'flexDirection', 'column');
    this.renderer.setStyle(this.element, 'gap', '8px');
    this.renderer.setStyle(this.element, 'padding', '16px');
    this.renderer.setStyle(this.element, 'position', 'fixed');
    this.renderer.setStyle(this.element, 'zIndex', '10000');
  }
}

/**
 * NaMatTooltipComponent — native Material tooltip (`<na-mat-tooltip>`).
 */
@Component({
  selector: 'na-mat-tooltip',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatTooltipComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() message = '';
  @Input() position: 'above' | 'below' | 'left' | 'right' | 'before' | 'after' = 'below';
  @Input() showDelay = 0;
  @Input() hideDelay = 0;
  @Input() disabled = false;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'maxWidth', '280px');
    this.renderer.setStyle(this.element, 'padding', '8px 16px');
    this.renderer.setStyle(this.element, 'borderRadius', '4px');
    this.renderer.setStyle(this.element, 'backgroundColor', 'rgba(97,97,97,0.9)');
    this.renderer.setStyle(this.element, 'color', 'white');
    this.renderer.setStyle(this.element, 'fontSize', '12px');
    this.renderer.setStyle(this.element, 'fontWeight', '400');
    this.renderer.setStyle(this.element, 'lineHeight', '1.42857');
    this.renderer.setStyle(this.element, 'zIndex', '1000');
    this.renderer.setStyle(this.element, 'position', 'absolute');
    this.renderer.setProperty(this.element, 'role', 'tooltip');
  }
}