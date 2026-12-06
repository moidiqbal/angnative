/**
 * NaMatFormFieldComponent — native Material form field (`<na-mat-form-field>`).
 *
 * Maps to `na-mat-form-field` / Rust `NodeType::Custom:na-mat-form-field`.
 * Wrapper for form field components (label, input, hint, error).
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

type MatFormFieldAppearance = 'fill' | 'outline' | 'standard';

@Component({
  selector: 'na-mat-form-field',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatFormFieldComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() appearance: MatFormFieldAppearance = 'fill';
  @Input() color: 'primary' | 'accent' | 'warn' = 'primary';
  @Input() floatLabel: 'auto' | 'always' | 'never' = 'auto';
  @Input() hideRequiredMarker = false;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'display', 'flex');
    this.renderer.setStyle(this.element, 'flexDirection', 'column');
    this.renderer.setStyle(this.element, 'width', '100%');
    this.renderer.setStyle(this.element, 'position', 'relative');

    if (this.appearance === 'fill') {
      this.renderer.setStyle(this.element, 'backgroundColor', 'rgba(0,0,0,0.04)');
      this.renderer.setStyle(this.element, 'borderRadius', '4px 4px 0 0');
    } else if (this.appearance === 'outline') {
      this.renderer.setStyle(this.element, 'border', '1px solid rgba(0,0,0,0.23)');
      this.renderer.setStyle(this.element, 'borderRadius', '4px');
    }
  }
}

/**
 * NaMatLabelComponent — form field label.
 */
@Component({
  selector: 'na-mat-label',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatLabelComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'fontSize', '14px');
    this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.6)');
    this.renderer.setStyle(this.element, 'marginBottom', '4px');
    this.renderer.setStyle(this.element, 'fontWeight', '400');
  }
}

/**
 * NaMatInputComponent — native Material input (`<na-mat-input>`).
 *
 * Maps to `na-mat-input` / Rust `NodeType::Custom:na-mat-input`.
 */
@Component({
  selector: 'na-mat-input',
  standalone: true,
  template: ``,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatInputComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() type: 'text' | 'password' | 'email' | 'number' | 'tel' | 'url' = 'text';
  @Input() placeholder = '';
  @Input() value = '';
  @Input() disabled = false;
  @Input() required = false;
  @Input() readonly = false;
  @Input() autocomplete = 'off';
  @Input() maxLength?: number;
  @Input() minLength?: number;
  @Input() pattern?: string;
  @Input() ariaLabel?: string;
  @Input() ariaDescribedBy?: string;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'width', '100%');
    this.renderer.setStyle(this.element, 'height', '48px');
    this.renderer.setStyle(this.element, 'fontSize', '16px');
    this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.87)');
    this.renderer.setStyle(this.element, 'backgroundColor', 'transparent');
    this.renderer.setStyle(this.element, 'border', 'none');
    this.renderer.setStyle(this.element, 'outline', 'none');
    this.renderer.setStyle(this.element, 'padding', '0');
    this.renderer.setStyle(this.element, 'fontFamily', 'inherit');

    this.renderer.setProperty(this.element, 'type', this.type);
    this.renderer.setProperty(this.element, 'placeholder', this.placeholder);
    this.renderer.setProperty(this.element, 'value', this.value);
    this.renderer.setProperty(this.element, 'disabled', this.disabled);
    this.renderer.setProperty(this.element, 'required', this.required);
    this.renderer.setProperty(this.element, 'readOnly', this.readonly);
    this.renderer.setProperty(this.element, 'autocomplete', this.autocomplete);

    if (this.maxLength) this.renderer.setProperty(this.element, 'maxLength', this.maxLength);
    if (this.minLength) this.renderer.setProperty(this.element, 'minLength', this.minLength);
    if (this.pattern) this.renderer.setProperty(this.element, 'pattern', this.pattern);
    if (this.ariaLabel) this.renderer.setProperty(this.element, 'aria-label', this.ariaLabel);
    if (this.ariaDescribedBy) this.renderer.setProperty(this.element, 'aria-describedby', this.ariaDescribedBy);
  }
}

/**
 * NaMatHintComponent — form field hint text.
 */
@Component({
  selector: 'na-mat-hint',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatHintComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() align: 'start' | 'end' = 'start';

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'fontSize', '12px');
    this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.38)');
    this.renderer.setStyle(this.element, 'marginTop', '4px');
    this.renderer.setStyle(this.element, 'textAlign', this.align === 'start' ? 'left' : 'right');
  }
}

/**
 * NaMatErrorComponent — form field error text.
 */
@Component({
  selector: 'na-mat-error',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatErrorComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'fontSize', '12px');
    this.renderer.setStyle(this.element, 'color', '#f44336');
    this.renderer.setStyle(this.element, 'marginTop', '4px');
  }
}