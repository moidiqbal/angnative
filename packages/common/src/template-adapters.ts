import { booleanAttribute, Component, Directive, EventEmitter, Input, Output } from '@angular/core';

/** Import instead of the corresponding browser modules in a native build. */
@Directive({
  standalone: true,
  selector: 'mat-card,mat-card-content,mat-card-actions,mat-toolbar,mat-form-field',
  host: { '[style.flex-direction]': 'direction' },
})
export class NativeMaterialContainer {
  @Input() direction: 'row' | 'column' = 'column';
}

@Directive({
  standalone: true,
  selector: 'mat-label,mat-hint,mat-error,mat-card-title,mat-card-subtitle,mat-spinner,mat-progress-spinner',
})
export class NativeMaterialContent {}

/** Keep the Angular default value accessor on the actual input. */
@Directive({
  standalone: true,
  selector: 'input[matInput],textarea[matInput],button[mat-button],button[mat-raised-button],input[pInputText]',
})
export class NativeControlAttributes {}

@Component({
  selector: 'p-button',
  standalone: true,
  template: '<button [disabled]="disabled" (click)="onClick.emit($event)">{{ label }}</button>',
})
export class NativePrimeButtonAdapter {
  @Input() label = '';
  @Input({ transform: booleanAttribute }) disabled = false;
  @Output() readonly onClick = new EventEmitter<unknown>();
}
