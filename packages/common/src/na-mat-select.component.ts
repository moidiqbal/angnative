/**
 * NaMatSelectComponent — native Material select (`<na-mat-select>`).
 *
 * Maps to `na-mat-select` / Rust `NodeType::Custom:na-mat-select`.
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
  selector: 'na-mat-select',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatSelectComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() value: any = null;
  @Input() placeholder = '';
  @Input() disabled = false;
  @Input() required = false;
  @Input() multiple = false;
  @Input() panelClass = '';
  @Output() readonly selectionChange = new EventEmitter<any>();

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'display', 'flex');
    this.renderer.setStyle(this.element, 'flexDirection', 'row');
    this.renderer.setStyle(this.element, 'alignItems', 'center');
    this.renderer.setStyle(this.element, 'justifyContent', 'space-between');
    this.renderer.setStyle(this.element, 'minHeight', '48px');
    this.renderer.setStyle(this.element, 'padding', '0 16px');
    this.renderer.setStyle(this.element, 'borderRadius', '4px');
    this.renderer.setStyle(this.element, 'border', '1px solid rgba(0,0,0,0.23)');
    this.renderer.setStyle(this.element, 'backgroundColor', 'white');
    this.renderer.setStyle(this.element, 'fontSize', '16px');
    this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.87)');
    this.renderer.setProperty(this.element, 'disabled', this.disabled);
    this.renderer.setProperty(this.element, 'required', this.required);

    const unlisten = this.renderer.listen(this.element, 'press', (_event) => {
      if (this.disabled) return;
      // In a real implementation, this would open the options panel
      this.selectionChange.emit(this.value);
    });

    (this.element as any).__pressUnlisten = unlisten;
  }
}

/**
 * NaMatOptionComponent — select option (`<na-mat-option>`).
 */
@Component({
  selector: 'na-mat-option',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatOptionComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() value: any;
  @Input() disabled = false;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'minHeight', '48px');
    this.renderer.setStyle(this.element, 'padding', '0 16px');
    this.renderer.setStyle(this.element, 'fontSize', '16px');
    this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.87)');
    this.renderer.setProperty(this.element, 'disabled', this.disabled);
  }
}

/**
 * NaMatIconComponent — native Material icon (`<na-mat-icon>`).
 */
@Component({
  selector: 'na-mat-icon',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatIconComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() fontSet = 'material-icons';
  @Input() fontIcon?: string;
  @Input() inline = false;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'display', this.inline ? 'inline-flex' : 'flex');
    this.renderer.setStyle(this.element, 'alignItems', 'center');
    this.renderer.setStyle(this.element, 'justifyContent', 'center');
    this.renderer.setStyle(this.element, 'width', '24px');
    this.renderer.setStyle(this.element, 'height', '24px');
    this.renderer.setStyle(this.element, 'fontSize', '24px');
    this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.54)');
    this.renderer.setProperty(this.element, 'fontFamily', this.fontSet);

    if (this.fontIcon) {
      this.renderer.setValue(this.element, this.fontIcon);
    }
  }
}

/**
 * NaMatCheckboxComponent — native Material checkbox (`<na-mat-checkbox>`).
 */
@Component({
  selector: 'na-mat-checkbox',
  standalone: true,
  template: ``,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatCheckboxComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() checked = false;
  @Input() disabled = false;
  @Input() indeterminate = false;
  @Input() color: 'primary' | 'accent' | 'warn' = 'primary';
  @Output() readonly change = new EventEmitter<boolean>();

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'width', '18px');
    this.renderer.setStyle(this.element, 'height', '18px');
    this.renderer.setStyle(this.element, 'borderRadius', '2px');
    this.renderer.setStyle(this.element, 'border', '2px solid rgba(0,0,0,0.54)');
    this.renderer.setStyle(this.element, 'display', 'flex');
    this.renderer.setStyle(this.element, 'alignItems', 'center');
    this.renderer.setStyle(this.element, 'justifyContent', 'center');
    this.renderer.setProperty(this.element, 'checked', this.checked);
    this.renderer.setProperty(this.element, 'disabled', this.disabled);
    this.renderer.setProperty(this.element, 'indeterminate', this.indeterminate);
    this.renderer.setProperty(this.element, 'role', 'checkbox');
    this.renderer.setProperty(this.element, 'aria-checked', this.checked);

    this.updateCheckedState();

    const unlisten = this.renderer.listen(this.element, 'press', (_event) => {
      if (this.disabled) return;
      this.checked = !this.checked;
      this.updateCheckedState();
      this.change.emit(this.checked);
    });

    (this.element as any).__pressUnlisten = unlisten;
  }

  private updateCheckedState(): void {
    if (this.indeterminate) {
      this.renderer.setStyle(this.element, 'backgroundColor', this.getColorValue());
      this.renderer.setStyle(this.element, 'borderColor', this.getColorValue());
      this.renderer.setValue(this.element, '−');
    } else if (this.checked) {
      this.renderer.setStyle(this.element, 'backgroundColor', this.getColorValue());
      this.renderer.setStyle(this.element, 'borderColor', this.getColorValue());
      this.renderer.setValue(this.element, '✓');
    } else {
      this.renderer.setStyle(this.element, 'backgroundColor', 'transparent');
      this.renderer.setStyle(this.element, 'borderColor', 'rgba(0,0,0,0.54)');
      this.renderer.setValue(this.element, '');
    }
    this.renderer.setProperty(this.element, 'aria-checked', this.checked ? 'true' : this.indeterminate ? 'mixed' : 'false');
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