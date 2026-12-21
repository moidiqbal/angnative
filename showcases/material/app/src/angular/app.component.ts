import { Component, signal } from '@angular/core';
import {
  NaViewComponent as NaView,
  NaTextComponent as NaText,
  NaMatButtonComponent as MatButton,
  NaMatCardComponent as MatCard,
  NaMatCardHeaderComponent as MatCardHeader,
  NaMatCardTitleComponent as MatCardTitle,
  NaMatCardContentComponent as MatCardContent,
  NaMatFormFieldComponent as MatFormField,
  NaMatLabelComponent as MatLabel,
  NaMatInputComponent as MatInput,
  NaMatHintComponent as MatHint,
  NaMatErrorComponent as MatError,
  NaMatSelectComponent as MatSelect,
  NaMatOptionComponent as MatOption,
  NaMatTableComponent as MatTable,
  NaMatTableContainerComponent as MatTableContainer,
  NaMatHeaderRowComponent as MatHeaderRow,
  NaMatRowComponent as MatRow,
  NaMatCellComponent as MatCell,
  NaMatHeaderCellComponent as MatHeaderCell,
  NaMatColumnDefComponent as MatColumnDef,
  NaMatToolbarComponent as MatToolbar,
  NaMatToolbarRowComponent as MatToolbarRow,
  NaMatRadioGroupComponent as MatRadioGroup,
  NaMatRadioButtonComponent as MatRadioButton,
  NaMatSlideToggleComponent as MatSlideToggle,
  NaMatSliderComponent as MatSlider,
  NaMatProgressSpinnerComponent as MatProgressSpinner,
  NaMatProgressBarComponent as MatProgressBar,
  NaMatChipComponent as MatChip,
  NaMatChipListComponent as MatChipList,
  NaMatMenuComponent as MatMenu,
  NaMatMenuTriggerComponent as MatMenuTrigger,
  NaMatMenuItemComponent as MatMenuItem,
  NaMatDatepickerComponent as MatDatepicker,
  NaMatDatepickerInputComponent as MatDatepickerInput,
  NaMatDatepickerToggleComponent as MatDatepickerToggle,
} from '@angnative/common';

@Component({
  selector: 'material-showcase',
  standalone: true,
  imports: [
    NaView, NaText,
    MatButton, MatCard, MatCardHeader, MatCardTitle, MatCardContent,
    MatFormField, MatLabel, MatInput, MatHint, MatError,
    MatSelect, MatOption,
    MatTable, MatTableContainer, MatHeaderRow, MatRow, MatCell, MatHeaderCell, MatColumnDef,
    MatToolbar, MatToolbarRow,
    MatRadioGroup, MatRadioButton,
    MatSlideToggle, MatSlider,
    MatProgressSpinner, MatProgressBar,
    MatChip, MatChipList,
    MatMenu, MatMenuTrigger, MatMenuItem,
    MatDatepicker, MatDatepickerInput, MatDatepickerToggle,
  ],
  template: `
    <na-view [style.flexDirection]="'column'" [style.padding]="'16px'" [style.gap]="'16px'">
      <na-text [style.fontSize]="'24px'" [style.fontWeight]="'bold'">AngNative Material Showcase</na-text>

      <!-- Buttons -->
      <na-mat-card>
        <na-mat-card-header>
          <na-mat-card-title>Buttons</na-mat-card-title>
        </na-mat-card-header>
        <na-mat-card-content>
          <na-view [style.flexDirection]="'row'" [style.gap]="'8px'" [style.flexWrap]="'wrap'">
            <na-mat-button [style.color]="'primary'" (click)="onButtonClick('Primary')">Primary</na-mat-button>
            <na-mat-button [style.color]="'accent'" (click)="onButtonClick('Accent')">Accent</na-mat-button>
            <na-mat-button [style.color]="'warn'" (click)="onButtonClick('Warn')">Warn</na-mat-button>
            <na-mat-button [style.disabled]="true">Disabled</na-mat-button>
          </na-view>
        </na-mat-card-content>
      </na-mat-card>

      <!-- Form Fields -->
      <na-mat-card>
        <na-mat-card-header>
          <na-mat-card-title>Form Fields</na-mat-card-title>
        </na-mat-card-header>
        <na-mat-card-content>
          <na-mat-form-field appearance="fill" [style.width]="'100%'">
            <na-mat-label>Email</na-mat-label>
            <na-mat-input placeholder="Enter email" [value]="email()" (input)="onEmailInput($event)"></na-mat-input>
            <na-mat-hint>We'll never share your email</na-mat-hint>
            @if (email() && !email().includes('@')) {
              <na-mat-error>Invalid email format</na-mat-error>
            }
          </na-mat-form-field>
          <na-mat-form-field appearance="outline" [style.width]="'100%'" [style.marginTop]="'16px'">
            <na-mat-label>Select</na-mat-label>
            <na-mat-select [value]="selectedOption()" (selectionChange)="selectedOption.set($event)">
              <na-mat-option [value]="'option1'">Option 1</na-mat-option>
              <na-mat-option [value]="'option2'">Option 2</na-mat-option>
              <na-mat-option [value]="'option3'">Option 3</na-mat-option>
            </na-mat-select>
          </na-mat-form-field>
        </na-mat-card-content>
      </na-mat-card>

      <!-- Table -->
      <na-mat-card>
        <na-mat-card-header>
          <na-mat-card-title>Data Table</na-mat-card-title>
        </na-mat-card-header>
        <na-mat-card-content>
          <na-mat-table-container>
            <na-mat-table [dataSource]="dataSource">
              <na-mat-column-def name="position">
                <na-mat-header-cell [column]="'position'">No.</na-mat-header-cell>
                @for (element of dataSource; track element.position) {
                  <na-mat-cell [column]="'position'">{{ element.position }}</na-mat-cell>
                }
              </na-mat-column-def>
              <na-mat-column-def name="name">
                <na-mat-header-cell [column]="'name'">Name</na-mat-header-cell>
                @for (element of dataSource; track element.position) {
                  <na-mat-cell [column]="'name'">{{ element.name }}</na-mat-cell>
                }
              </na-mat-column-def>
              <na-mat-column-def name="weight">
                <na-mat-header-cell [column]="'weight'">Weight</na-mat-header-cell>
                @for (element of dataSource; track element.position) {
                  <na-mat-cell [column]="'weight'">{{ element.weight }}</na-mat-cell>
                }
              </na-mat-column-def>
              <na-mat-column-def name="symbol">
                <na-mat-header-cell [column]="'symbol'">Symbol</na-mat-header-cell>
                @for (element of dataSource; track element.position) {
                  <na-mat-cell [column]="'symbol'">{{ element.symbol }}</na-mat-cell>
                }
              </na-mat-column-def>
              <na-mat-header-row [columns]="displayedColumns"></na-mat-header-row>
              @for (row of dataSource; track row.position; let i = $index) {
                <na-mat-row [columns]="displayedColumns" [index]="i"></na-mat-row>
              }
            </na-mat-table>
          </na-mat-table-container>
        </na-mat-card-content>
      </na-mat-card>

      <!-- Toolbar -->
      <na-mat-toolbar [style.color]="'primary'" [style.color]="'white'">
        <na-mat-toolbar-row>
          <span>AngNative Toolbar</span>
          <span [style.flex]="'1 1 auto'"></span>
          <na-mat-button>Menu</na-mat-button>
          <na-mat-button>Settings</na-mat-button>
        </na-mat-toolbar-row>
      </na-mat-toolbar>

      <!-- Radio, Toggle, Slider -->
      <na-mat-card>
        <na-mat-card-header>
          <na-mat-card-title>Radio, Toggle, Slider</na-mat-card-title>
        </na-mat-card-header>
        <na-mat-card-content>
          <na-mat-radio-group [value]="radioValue()" (change)="radioValue.set($event)" [style.display]="'flex'" [style.flexDirection]="'column'" [style.gap]="'8px'">
            <na-mat-radio-button [value]="'option1'">Option 1</na-mat-radio-button>
            <na-mat-radio-button [value]="'option2'">Option 2</na-mat-radio-button>
            <na-mat-radio-button [value]="'option3'">Option 3</na-mat-radio-button>
          </na-mat-radio-group>
          <na-mat-slide-toggle [checked]="toggleChecked()" (change)="toggleChecked.set($event)" [style.marginTop]="'16px'">Slide Toggle</na-mat-slide-toggle>
          <na-mat-slider [min]="0" [max]="100" [step]="1" [value]="sliderValue()" (input)="sliderValue.set($event)" (change)="sliderValue.set($event)" [style.marginTop]="'16px'" [style.width]="'100%'"></na-mat-slider>
        </na-mat-card-content>
      </na-mat-card>

      <!-- Progress -->
      <na-mat-card>
        <na-mat-card-header>
          <na-mat-card-title>Progress</na-mat-card-title>
        </na-mat-card-header>
        <na-mat-card-content>
          <na-mat-progress-spinner [mode]="'indeterminate'" [diameter]="40" [style.marginBottom]="'16px'"></na-mat-progress-spinner>
          <na-mat-progress-bar [mode]="'determinate'" [value]="progressValue()" [style.width]="'100%'" [style.marginTop]="'16px'"></na-mat-progress-bar>
        </na-mat-card-content>
      </na-mat-card>

      <!-- Chips -->
      <na-mat-card>
        <na-mat-card-header>
          <na-mat-card-title>Chips</na-mat-card-title>
        </na-mat-card-header>
        <na-mat-card-content>
          <na-mat-chip-list>
            <na-mat-chip>Chip 1</na-mat-chip>
            <na-mat-chip [removable]="true">Chip 2</na-mat-chip>
            <na-mat-chip [selected]="true">Selected</na-mat-chip>
          </na-mat-chip-list>
        </na-mat-card-content>
      </na-mat-card>

      <!-- Menu -->
      <na-mat-card>
        <na-mat-card-header>
          <na-mat-card-title>Menu</na-mat-card-title>
        </na-mat-card-header>
        <na-mat-card-content>
          <na-mat-menu #menu>
            <na-mat-menu-item>Action 1</na-mat-menu-item>
            <na-mat-menu-item>Action 2</na-mat-menu-item>
            <na-mat-menu-item [disabled]="true">Disabled</na-mat-menu-item>
          </na-mat-menu>
          <na-mat-menu-trigger [matMenuTriggerFor]="menu">
            <na-mat-button>Open Menu</na-mat-button>
          </na-mat-menu-trigger>
        </na-mat-card-content>
      </na-mat-card>

      <!-- Datepicker -->
      <na-mat-card>
        <na-mat-card-header>
          <na-mat-card-title>Datepicker</na-mat-card-title>
        </na-mat-card-header>
        <na-mat-card-content>
          <na-mat-datepicker #dp>
            <na-mat-datepicker-input [placeholder]="'Choose a date'" [matDatepicker]="dp"></na-mat-datepicker-input>
            <na-mat-datepicker-toggle [matDatepicker]="dp"></na-mat-datepicker-toggle>
          </na-mat-datepicker>
        </na-mat-card-content>
      </na-mat-card>
    </na-view>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class AppComponent {
  email = signal('');
  selectedOption = signal('option1');
  displayedColumns: string[] = ['position', 'name', 'weight', 'symbol'];
  dataSource = [
    { position: 1, name: 'Hydrogen', weight: 1.0079, symbol: 'H' },
    { position: 2, name: 'Helium', weight: 4.0026, symbol: 'He' },
    { position: 3, name: 'Lithium', weight: 6.941, symbol: 'Li' },
    { position: 4, name: 'Beryllium', weight: 9.0122, symbol: 'Be' },
    { position: 5, name: 'Boron', weight: 10.811, symbol: 'B' },
  ];

  radioValue = signal('option1');
  toggleChecked = signal(false);
  sliderValue = signal(50);
  progressValue = signal(75);
  step1Complete = signal(false);
  selectedDate = signal<Date | null>(null);
  autoCompleteOptions = ['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry'];

  onButtonClick(label: string) {
    console.log(`Button clicked: ${label}`);
  }

  onEmailInput(event: Event) {
    const target = event.target as HTMLInputElement;
    this.email.set(target.value);
  }

  onChipRemoved(event: Event) {
    console.log('Chip removed');
  }
}