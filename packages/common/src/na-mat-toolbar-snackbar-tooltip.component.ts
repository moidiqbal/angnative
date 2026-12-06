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
 * NaMatDialogComponent — native Material dialog (`<na-mat-dialog>`).
 */
@Component({
  selector: 'na-mat-dialog',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatDialogComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() id = '';
  @Input() role = 'dialog';
  @Input() ariaModal = true;
  @Input() ariaLabel = '';
  @Input() ariaLabelledby = '';
  @Input() ariaDescribedby = '';
  @Input() disableClose = false;
  @Input() hasBackdrop = true;
  @Input() panelClass: string | string[] = '';
  @Input() width = '';
  @Input() height = '';
  @Input() minWidth = '';
  @Input() minHeight = '';
  @Input() maxWidth = '80vw';
  @Input() maxHeight = '80vh';
  @Input() position: { top?: string; bottom?: string; left?: string; right?: string } = {};
  @Input() autoFocus = true;
  @Input() restoreFocus = true;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'display', 'flex');
    this.renderer.setStyle(this.element, 'flexDirection', 'column');
    this.renderer.setStyle(this.element, 'backgroundColor', 'white');
    this.renderer.setStyle(this.element, 'borderRadius', '4px');
    this.renderer.setStyle(this.element, 'boxShadow', '0 11px 15px -7px rgba(0,0,0,0.2), 0 24px 38px 3px rgba(0,0,0,0.14), 0 9px 46px 8px rgba(0,0,0,0.12)');
    this.renderer.setStyle(this.element, 'outline', '0');
    this.renderer.setStyle(this.element, 'maxWidth', this.maxWidth);
    this.renderer.setStyle(this.element, 'maxHeight', this.maxHeight);
    if (this.width) this.renderer.setStyle(this.element, 'width', this.width);
    if (this.height) this.renderer.setStyle(this.element, 'height', this.height);
    if (this.minWidth) this.renderer.setStyle(this.element, 'minWidth', this.minWidth);
    if (this.minHeight) this.renderer.setStyle(this.element, 'minHeight', this.minHeight);
    if (this.position.top) this.renderer.setStyle(this.element, 'top', this.position.top);
    if (this.position.bottom) this.renderer.setStyle(this.element, 'bottom', this.position.bottom);
    if (this.position.left) this.renderer.setStyle(this.element, 'left', this.position.left);
    if (this.position.right) this.renderer.setStyle(this.element, 'right', this.position.right);
    this.renderer.setProperty(this.element, 'role', this.role);
    this.renderer.setProperty(this.element, 'aria-modal', this.ariaModal);
    if (this.ariaLabel) this.renderer.setProperty(this.element, 'aria-label', this.ariaLabel);
    if (this.ariaLabelledby) this.renderer.setProperty(this.element, 'aria-labelledby', this.ariaLabelledby);
    if (this.ariaDescribedby) this.renderer.setProperty(this.element, 'aria-describedby', this.ariaDescribedby);
  }
}

/**
 * NaMatDialogTitleComponent — dialog title (`<na-mat-dialog-title>`).
 */
@Component({
  selector: 'na-mat-dialog-title',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatDialogTitleComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'padding', '16px 24px');
    this.renderer.setStyle(this.element, 'fontSize', '20px');
    this.renderer.setStyle(this.element, 'fontWeight', '500');
    this.renderer.setStyle(this.element, 'lineHeight', '1.3');
    this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.87)');
  }
}

/**
 * NaMatDialogContentComponent — dialog content (`<na-mat-dialog-content>`).
 */
@Component({
  selector: 'na-mat-dialog-content',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatDialogContentComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'padding', '0 24px 16px');
    this.renderer.setStyle(this.element, 'fontSize', '14px');
    this.renderer.setStyle(this.element, 'lineHeight', '1.5');
    this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.87)');
    this.renderer.setStyle(this.element, 'overflow', 'auto');
  }
}

/**
 * NaMatDialogActionsComponent — dialog actions (`<na-mat-dialog-actions>`).
 */
@Component({
  selector: 'na-mat-dialog-actions',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatDialogActionsComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() align: 'start' | 'center' | 'end' = 'end';

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'padding', '8px 16px 8px 8px');
    this.renderer.setStyle(this.element, 'display', 'flex');
    this.renderer.setStyle(this.element, 'flexWrap', 'wrap');
    this.renderer.setStyle(this.element, 'alignItems', 'center');
    this.renderer.setStyle(this.element, 'justifyContent', this.align === 'end' ? 'flex-end' : this.align === 'center' ? 'center' : 'flex-start');
    this.renderer.setStyle(this.element, 'gap', '8px');
  }
}

/**
 * NaMatDialogCloseComponent — dialog close button (`<na-mat-dialog-close>`).
 */
@Component({
  selector: 'na-mat-dialog-close',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatDialogCloseComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() dialogResult: any;

  ngOnInit(): void {
    this.renderer.setProperty(this.element, 'type', 'button');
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