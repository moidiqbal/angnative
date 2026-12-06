/**
 * NaMatButtonComponent — native Material button (`<na-mat-button>`).
 *
 * Maps to `na-mat-button` / Rust `NodeType::Custom:na-mat-button`.
 * Implements Material button variants: filled, outlined, text, icon.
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

type MatButtonVariant = 'filled' | 'outlined' | 'text' | 'icon';
type MatButtonColor = 'primary' | 'accent' | 'warn';

@Component({
  selector: 'na-mat-button',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatButtonComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() variant: MatButtonVariant = 'filled';
  @Input() color: MatButtonColor = 'primary';
  @Input() disabled = false;
  @Input() disableRipple = false;
  @Output() readonly click = new EventEmitter<void>();

  ngOnInit(): void {
    this.applyVariantStyles();
    this.applyColorStyles();
    this.renderer.setProperty(this.element, 'disabled', this.disabled);

    const unlisten = this.renderer.listen(this.element, 'press', (_event) => {
      if (this.disabled) return;
      this.click.emit();
    });

    (this.element as any).__pressUnlisten = unlisten;
  }

  private applyVariantStyles(): void {
    const baseStyles = {
      borderRadius: '4px',
      fontSize: '14px',
      fontWeight: '500',
      textTransform: 'uppercase',
      letterSpacing: '0.02857em',
      minHeight: '36px',
      padding: '0 16px',
    };

    switch (this.variant) {
      case 'filled':
        this.renderer.setStyle(this.element, 'backgroundColor', this.getColorValue());
        this.renderer.setStyle(this.element, 'color', 'white');
        this.renderer.setStyle(this.element, 'border', 'none');
        break;
      case 'outlined':
        this.renderer.setStyle(this.element, 'backgroundColor', 'transparent');
        this.renderer.setStyle(this.element, 'color', this.getColorValue());
        this.renderer.setStyle(this.element, 'border', `1px solid ${this.getColorValue()}`);
        break;
      case 'text':
        this.renderer.setStyle(this.element, 'backgroundColor', 'transparent');
        this.renderer.setStyle(this.element, 'color', this.getColorValue());
        this.renderer.setStyle(this.element, 'border', 'none');
        break;
      case 'icon':
        this.renderer.setStyle(this.element, 'backgroundColor', 'transparent');
        this.renderer.setStyle(this.element, 'color', this.getColorValue());
        this.renderer.setStyle(this.element, 'border', 'none');
        this.renderer.setStyle(this.element, 'padding', '8px');
        this.renderer.setStyle(this.element, 'minWidth', '40px');
        break;
    }

    Object.entries(baseStyles).forEach(([prop, value]) => {
      this.renderer.setStyle(this.element, prop, value);
    });
  }

  private applyColorStyles(): void {
    // Color is applied in applyVariantStyles based on variant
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