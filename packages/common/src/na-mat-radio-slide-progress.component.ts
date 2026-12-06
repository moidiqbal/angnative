/**
 * NaMatRadioGroupComponent — native Material radio group (`<na-mat-radio-group>`).
 */
import {ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  Input,
  Output,
  type OnInit,
  EventEmitter, RendererFactory2} from '@angular/core';
import {
  AngNativeRendererFactory2,
  NativeElement, ANGNATIVE_RENDERER_FACTORY} from '@angnative/core';

@Component({
  selector: 'na-mat-radio-group',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatRadioGroupComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() value: any = null;
  @Input() disabled = false;
  @Input() ariaLabel?: string;
  @Input() ariaLabelledby?: string;
  @Output() readonly change = new EventEmitter<any>();

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'display', 'flex');
    this.renderer.setStyle(this.element, 'flexDirection', 'column');
    this.renderer.setStyle(this.element, 'gap', '8px');
    this.renderer.setProperty(this.element, 'role', 'radiogroup');
    this.renderer.setProperty(this.element, 'aria-disabled', this.disabled);
    if (this.ariaLabel) this.renderer.setProperty(this.element, 'aria-label', this.ariaLabel);
    if (this.ariaLabelledby) this.renderer.setProperty(this.element, 'aria-labelledby', this.ariaLabelledby);
  }
}

/**
 * NaMatRadioButtonComponent — native Material radio button (`<na-mat-radio-button>`).
 */
@Component({
  selector: 'na-mat-radio-button',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatRadioButtonComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() value: any;
  @Input() disabled = false;
  @Input() color: 'primary' | 'accent' | 'warn' = 'primary';
  @Output() readonly change = new EventEmitter<any>();

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'display', 'flex');
    this.renderer.setStyle(this.element, 'flexDirection', 'row');
    this.renderer.setStyle(this.element, 'alignItems', 'center');
    this.renderer.setStyle(this.element, 'gap', '8px');
    this.renderer.setProperty(this.element, 'role', 'radio');
    this.renderer.setProperty(this.element, 'aria-checked', 'false');
    this.renderer.setProperty(this.element, 'aria-disabled', this.disabled);

    const unlisten = this.renderer.listen(this.element, 'press', (_event) => {
      if (this.disabled) return;
      this.change.emit(this.value);
    });

    (this.element as any).__pressUnlisten = unlisten;
  }
}

/**
 * NaMatSlideToggleComponent — native Material slide toggle (`<na-mat-slide-toggle>`).
 */
@Component({
  selector: 'na-mat-slide-toggle',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatSlideToggleComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() checked = false;
  @Input() disabled = false;
  @Input() color: 'primary' | 'accent' | 'warn' = 'primary';
  @Input() labelPosition: 'before' | 'after' = 'after';
  @Output() readonly change = new EventEmitter<boolean>();

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'display', 'flex');
    this.renderer.setStyle(this.element, 'flexDirection', this.labelPosition === 'before' ? 'row-reverse' : 'row');
    this.renderer.setStyle(this.element, 'alignItems', 'center');
    this.renderer.setStyle(this.element, 'gap', '16px');
    this.renderer.setStyle(this.element, 'width', '58px');
    this.renderer.setStyle(this.element, 'height', '28px');
    this.renderer.setProperty(this.element, 'role', 'switch');
    this.renderer.setProperty(this.element, 'aria-checked', this.checked);
    this.renderer.setProperty(this.element, 'aria-disabled', this.disabled);

    this.updateThumb();

    const unlisten = this.renderer.listen(this.element, 'press', (_event) => {
      if (this.disabled) return;
      this.checked = !this.checked;
      this.updateThumb();
      this.change.emit(this.checked);
    });

    (this.element as any).__pressUnlisten = unlisten;
  }

  private updateThumb(): void {
    const color = this.getColorValue();
    if (this.checked) {
      this.renderer.setStyle(this.element, 'backgroundColor', `${color}80`);
      this.renderer.setStyle(this.element, 'borderColor', color);
    } else {
      this.renderer.setStyle(this.element, 'backgroundColor', 'rgba(0,0,0,0.26)');
      this.renderer.setStyle(this.element, 'borderColor', 'transparent');
    }
    this.renderer.setProperty(this.element, 'aria-checked', this.checked);
  }

  private getColorValue(): string {
    switch (this.color) {
      case 'primary': return '#3f51b5';
      case 'accent': return '#ff4081';
      case 'warn': return '#f44336';
      default: return '#3f51b5';
    }
  }
}

/**
 * NaMatSliderComponent — native Material slider (`<na-mat-slider>`).
 */
@Component({
  selector: 'na-mat-slider',
  standalone: true,
  template: ``,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatSliderComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() value = 0;
  @Input() min = 0;
  @Input() max = 100;
  @Input() step = 1;
  @Input() disabled = false;
  @Input() invert = false;
  @Input() thumbLabel = false;
  @Input() tickInterval = 0;
  @Output() readonly input = new EventEmitter<number>();
  @Output() readonly change = new EventEmitter<number>();

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'width', '100%');
    this.renderer.setStyle(this.element, 'height', '56px');
    this.renderer.setProperty(this.element, 'role', 'slider');
    this.renderer.setProperty(this.element, 'aria-valuemin', this.min);
    this.renderer.setProperty(this.element, 'aria-valuemax', this.max);
    this.renderer.setProperty(this.element, 'aria-valuenow', this.value);
    this.renderer.setProperty(this.element, 'aria-disabled', this.disabled);
    this.renderer.setProperty(this.element, 'aria-orientation', 'horizontal');
  }
}

/**
 * NaMatProgressSpinnerComponent — native Material progress spinner (`<na-mat-progress-spinner>`).
 */
@Component({
  selector: 'na-mat-progress-spinner',
  standalone: true,
  template: ``,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatProgressSpinnerComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() value: number | null = null;
  @Input() mode: 'determinate' | 'indeterminate' = 'indeterminate';
  @Input() diameter = 40;
  @Input() strokeWidth = 3;
  @Input() color: 'primary' | 'accent' | 'warn' = 'primary';

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'width', `${this.diameter}px`);
    this.renderer.setStyle(this.element, 'height', `${this.diameter}px`);
    this.renderer.setStyle(this.element, 'border', `${this.strokeWidth}px solid currentColor`);
    this.renderer.setStyle(this.element, 'borderTopColor', 'transparent');
    this.renderer.setStyle(this.element, 'borderRadius', '50%');
    this.renderer.setProperty(this.element, 'role', 'progressbar');
    this.renderer.setProperty(this.element, 'aria-valuemin', 0);
    this.renderer.setProperty(this.element, 'aria-valuemax', 100);
    this.renderer.setProperty(this.element, 'aria-valuenow', this.value ?? 0);

    const color = this.getColorValue();
    this.renderer.setStyle(this.element, 'color', color);
  }

  private getColorValue(): string {
    switch (this.color) {
      case 'primary': return '#3f51b5';
      case 'accent': return '#ff4081';
      case 'warn': return '#f44336';
      default: return '#3f51b5';
    }
  }
}

/**
 * NaMatProgressBarComponent — native Material progress bar (`<na-mat-progress-bar>`).
 */
@Component({
  selector: 'na-mat-progress-bar',
  standalone: true,
  template: ``,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatProgressBarComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() value: number | null = null;
  @Input() bufferValue: number | null = null;
  @Input() mode: 'determinate' | 'indeterminate' | 'buffer' | 'query' = 'indeterminate';
  @Input() color: 'primary' | 'accent' | 'warn' = 'primary';

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'height', '4px');
    this.renderer.setStyle(this.element, 'backgroundColor', 'rgba(0,0,0,0.12)');
    this.renderer.setStyle(this.element, 'borderRadius', '2px');
    this.renderer.setStyle(this.element, 'overflow', 'hidden');
    this.renderer.setProperty(this.element, 'role', 'progressbar');
    this.renderer.setProperty(this.element, 'aria-valuemin', 0);
    this.renderer.setProperty(this.element, 'aria-valuemax', 100);
    this.renderer.setProperty(this.element, 'aria-valuenow', this.value ?? 0);

    const color = this.getColorValue();
    this.renderer.setStyle(this.element, 'backgroundColor', color);
  }

  private getColorValue(): string {
    switch (this.color) {
      case 'primary': return '#3f51b5';
      case 'accent': return '#ff4081';
      case 'warn': return '#f44336';
      default: return '#3f51b5';
    }
  }
}