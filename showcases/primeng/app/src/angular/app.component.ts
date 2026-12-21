import { Component } from '@angular/core';
import {
  NaViewComponent as NaView,
  NaTextComponent as NaText,
  NaPrimeButtonComponent,
  NaPrimeInputTextComponent,
  NaPrimeTableComponent,
  NaPrimeDialogComponent,
  NaPrimeToastComponent,
  NaPrimeDropdownComponent,
  NaPrimeCalendarComponent,
} from '@angnative/common';

@Component({
  selector: 'primeng-showcase',
  standalone: true,
  imports: [
    NaView, NaText,
    NaPrimeButtonComponent, NaPrimeInputTextComponent, NaPrimeTableComponent,
    NaPrimeDialogComponent, NaPrimeToastComponent, NaPrimeDropdownComponent, NaPrimeCalendarComponent,
  ],
  template: `
    <na-view [style.flexDirection]="'column'" [style.padding]="'16px'" [style.gap]="'16px'">
      <na-text [style.fontSize]="'24px'" [style.fontWeight]="'bold'">AngNative PrimeNG Showcase</na-text>

      <!-- Buttons -->
      <na-view [style.flexDirection]="'column'" [style.gap]="'8px'">
        <na-text [style.fontSize]="'18px'" [style.fontWeight]="'bold'">Buttons</na-text>
        <na-view [style.flexDirection]="'row'" [style.gap]="'8px'" [style.flexWrap]="'wrap'">
          <na-p-button label="Primary" icon="pi pi-check" (onClick)="onButtonClick('Primary')"></na-p-button>
          <na-p-button label="Secondary" icon="pi pi-times" severity="secondary" (onClick)="onButtonClick('Secondary')"></na-p-button>
          <na-p-button label="Success" icon="pi pi-check" severity="success" (onClick)="onButtonClick('Success')"></na-p-button>
          <na-p-button label="Info" icon="pi pi-info" severity="info" (onClick)="onButtonClick('Info')"></na-p-button>
          <na-p-button label="Warning" icon="pi pi-exclamation-triangle" severity="warning" (onClick)="onButtonClick('Warning')"></na-p-button>
          <na-p-button label="Danger" icon="pi pi-times" severity="danger" (onClick)="onButtonClick('Danger')"></na-p-button>
          <na-p-button label="Disabled" icon="pi pi-ban" [disabled]="true"></na-p-button>
          <na-p-button label="Raised" icon="pi pi-plus" [raised]="true" (onClick)="onButtonClick('Raised')"></na-p-button>
          <na-p-button label="Rounded" icon="pi pi-star" [rounded]="true" (onClick)="onButtonClick('Rounded')"></na-p-button>
          <na-p-button label="Outlined" icon="pi pi-search" [outlined]="true" (onClick)="onButtonClick('Outlined')"></na-p-button>
          <na-p-button label="Text" icon="pi pi-heart" [text]="true" (onClick)="onButtonClick('Text')"></na-p-button>
        </na-view>
      </na-view>

      <!-- Input Text -->
      <na-view [style.flexDirection]="'column'" [style.gap]="'8px'">
        <na-text [style.fontSize]="'18px'" [style.fontWeight]="'bold'">Input Text</na-text>
        <na-p-input-text [value]="inputValue" placeholder="Type something..." [style.width]="'100%'"></na-p-input-text>
        <na-text>Value: {{ inputValue }}</na-text>
      </na-view>

      <!-- Dropdown -->
      <na-view [style.flexDirection]="'column'" [style.gap]="'8px'">
        <na-text [style.fontSize]="'18px'" [style.fontWeight]="'bold'">Dropdown</na-text>
        <na-p-dropdown [options]="dropdownOptions" placeholder="Select an option" [style.width]="'100%'"></na-p-dropdown>
        <na-text>Selected: {{ selectedDropdown }}</na-text>
      </na-view>

      <!-- Calendar -->
      <na-view [style.flexDirection]="'column'" [style.gap]="'8px'">
        <na-text [style.fontSize]="'18px'" [style.fontWeight]="'bold'">Calendar</na-text>
        <na-p-calendar [value]="selectedDate" [showIcon]="true" [style.width]="'100%'"></na-p-calendar>
        <na-text>Selected Date: {{ selectedDate }}</na-text>
      </na-view>

      <!-- Table -->
      <na-view [style.flexDirection]="'column'" [style.gap]="'8px'">
        <na-text [style.fontSize]="'18px'" [style.fontWeight]="'bold'">Table</na-text>
        <na-p-table [value]="products" [paginator]="true" [rows]="5"></na-p-table>
      </na-view>

      <!-- Dialog -->
      <na-view [style.flexDirection]="'column'" [style.gap]="'8px'">
        <na-text [style.fontSize]="'18px'" [style.fontWeight]="'bold'">Dialog</na-text>
        <na-p-button label="Show Dialog" icon="pi pi-external-link" (onClick)="showDialog()"></na-p-button>
        <na-p-dialog [visible]="displayDialog" header="PrimeNG Dialog" [style]="{ width: '400px' }">
          <na-text>This is a PrimeNG Dialog component running natively!</na-text>
          <na-view [style.flexDirection]="'row'" [style.justifyContent]="'flex-end'" [style.gap]="'8px'" [style.marginTop]="'16px'">
            <na-p-button label="Cancel" icon="pi pi-times" [text]="true" (onClick)="displayDialog = false"></na-p-button>
            <na-p-button label="Confirm" icon="pi pi-check" (onClick)="confirmDialog()"></na-p-button>
          </na-view>
        </na-p-dialog>
      </na-view>

      <!-- Toast -->
      <na-view [style.flexDirection]="'column'" [style.gap]="'8px'">
        <na-text [style.fontSize]="'18px'" [style.fontWeight]="'bold'">Toast</na-text>
        <na-p-button label="Show Success Toast" icon="pi pi-check-circle" severity="success" (onClick)="showSuccessToast()"></na-p-button>
        <na-p-button label="Show Error Toast" icon="pi pi-times-circle" severity="danger" [style.marginLeft]="'8px'" (onClick)="showErrorToast()"></na-p-button>
        <na-p-toast></na-p-toast>
      </na-view>
    </na-view>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class AppComponent {
  inputValue = '';
  dropdownOptions = [
    { label: 'Option 1', value: 'option1' },
    { label: 'Option 2', value: 'option2' },
    { label: 'Option 3', value: 'option3' },
    { label: 'Option 4', value: 'option4' },
  ];
  selectedDropdown = 'option1';
  selectedDate: Date | null = null;
  displayDialog = false;

  products = [
    { code: 'PRD001', name: 'Laptop', category: 'Electronics', price: 1200 },
    { code: 'PRD002', name: 'Mouse', category: 'Electronics', price: 25 },
    { code: 'PRD003', name: 'Keyboard', category: 'Electronics', price: 75 },
    { code: 'PRD004', name: 'Monitor', category: 'Electronics', price: 300 },
    { code: 'PRD005', name: 'Headphones', category: 'Electronics', price: 150 },
    { code: 'PRD006', name: 'Webcam', category: 'Electronics', price: 80 },
    { code: 'PRD007', name: 'USB Hub', category: 'Electronics', price: 35 },
    { code: 'PRD008', name: 'Cable', category: 'Electronics', price: 15 },
  ];

  onButtonClick(label: string) {
    console.log(`PrimeNG Button clicked: ${label}`);
  }

  showDialog() {
    this.displayDialog = true;
  }

  confirmDialog() {
    console.log('Dialog confirmed');
    this.displayDialog = false;
  }

  showSuccessToast() {
    console.log('Show success toast');
  }

  showErrorToast() {
    console.log('Show error toast');
  }
}