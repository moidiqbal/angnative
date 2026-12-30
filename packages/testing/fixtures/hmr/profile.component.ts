import { Component, inject, InjectionToken } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  NativeMaterialContainer, NativeMaterialContent, NativeControlAttributes, NativePrimeButtonAdapter,
} from '@angnative/common/template-adapters';

const TITLE = new InjectionToken<string>('Profile title');
export const appConfig = { providers: [{ provide: TITLE, useValue: 'Edit profile' }] };

@Component({
  selector: 'demo-profile',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, NativeMaterialContainer, NativeMaterialContent,
    NativeControlAttributes, NativePrimeButtonAdapter],
  styles: [`
    mat-card { gap: 8px; }
    .fields { display: flex; flex-direction: row; gap: 12px; }
    input { width: 150px; height: 52px; }
    @media (max-width: 600px) {
      .fields { flex-direction: column; }
    }
  `],
  template: `
    <mat-card>
      <mat-card-title>{{ title }}</mat-card-title>
      <div class="fields">
        <input matInput placeholder="First name" [formControl]="first" />
        <input pInputText placeholder="Last name" [(ngModel)]="last" />
      </div>
      <p>{{ first.value }} {{ last }}</p>
      <p-button label="Reset" [disabled]="first.invalid" (onClick)="first.reset()" />
    </mat-card>
  `,
})
export class ProfileComponent {
  readonly title = inject(TITLE);
  readonly first = new FormControl('', { nonNullable: true, validators: Validators.required });
  last = '';
}
