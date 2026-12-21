import { Component } from '@angular/core';
import {
  NaViewComponent as NaView,
  NaTextComponent as NaText,
  NaZorroButtonComponent,
  NaZorroInputComponent,
  NaZorroTableComponent,
  NaZorroModalComponent,
  NaZorroMessageComponent,
  NaZorroSelectComponent,
  NaZorroDatePickerComponent,
} from '@angnative/common';

@Component({
  selector: 'ngzorro-showcase',
  standalone: true,
  imports: [
    NaView, NaText,
    NaZorroButtonComponent, NaZorroInputComponent, NaZorroTableComponent,
    NaZorroModalComponent, NaZorroMessageComponent, NaZorroSelectComponent, NaZorroDatePickerComponent,
  ],
  template: `
    <na-view [style.flexDirection]="'column'" [style.padding]="'16px'" [style.gap]="'16px'">
      <na-text [style.fontSize]="'24px'" [style.fontWeight]="'bold'">AngNative NG-ZORRO Showcase</na-text>

      <!-- Buttons -->
      <na-view [style.flexDirection]="'column'" [style.gap]="'8px'">
        <na-text [style.fontSize]="'18px'" [style.fontWeight]="'bold'">Buttons</na-text>
        <na-view [style.flexDirection]="'row'" [style.gap]="'8px'" [style.flexWrap]="'wrap'">
          <na-nz-button nzType="primary" (click)="onButtonClick('Primary')">Primary</na-nz-button>
          <na-nz-button nzType="default" (click)="onButtonClick('Default')">Default</na-nz-button>
          <na-nz-button nzType="dashed" (click)="onButtonClick('Dashed')">Dashed</na-nz-button>
          <na-nz-button nzType="text" (click)="onButtonClick('Text')">Text</na-nz-button>
          <na-nz-button nzType="link" (click)="onButtonClick('Link')">Link</na-nz-button>
          <na-nz-button [nzDanger]="true" (click)="onButtonClick('Danger')">Danger</na-nz-button>
          <na-nz-button [nzDisabled]="true">Disabled</na-nz-button>
          <na-nz-button nzShape="circle" nzType="primary" (click)="onButtonClick('Circle')"><span nz-icon nzType="search"></span></na-nz-button>
          <na-nz-button nzShape="round" nzType="primary" (click)="onButtonClick('Round')">Round</na-nz-button>
          <na-nz-button nzSize="large" nzType="primary" (click)="onButtonClick('Large')">Large</na-nz-button>
          <na-nz-button nzSize="small" nzType="primary" (click)="onButtonClick('Small')">Small</na-nz-button>
          <na-nz-button [nzLoading]="true" nzType="primary">Loading</na-nz-button>
        </na-view>
      </na-view>

      <!-- Input -->
      <na-view [style.flexDirection]="'column'" [style.gap]="'8px'">
        <na-text [style.fontSize]="'18px'" [style.fontWeight]="'bold'">Input</na-text>
        <na-nz-input [nzValue]="inputValue" nzPlaceholder="Enter text..." [style.width]="'100%'"></na-nz-input>
        <na-text>Value: {{ inputValue }}</na-text>
        <na-nz-input [nzValue]="passwordValue" nzType="password" nzPlaceholder="Password" [style.width]="'100%'" [style.marginTop]="'8px'"></na-nz-input>
        <na-nz-input [nzValue]="searchValue" nzPlaceholder="Search" [nzAllowClear]="true" [nzPrefix]="'search'" [style.width]="'100%'" [style.marginTop]="'8px'"></na-nz-input>
      </na-view>

      <!-- Select -->
      <na-view [style.flexDirection]="'column'" [style.gap]="'8px'">
        <na-text [style.fontSize]="'18px'" [style.fontWeight]="'bold'">Select</na-text>
        <na-nz-select [nzValue]="selectedOption" nzPlaceHolder="Please select" [style.width]="'100%'">
          <option nzValue="option1">Option 1</option>
          <option nzValue="option2">Option 2</option>
          <option nzValue="option3">Option 3</option>
          <option nzValue="option4">Option 4</option>
        </na-nz-select>
        <na-text>Selected: {{ selectedOption }}</na-text>
      </na-view>

      <!-- Date Picker -->
      <na-view [style.flexDirection]="'column'" [style.gap]="'8px'">
        <na-text [style.fontSize]="'18px'" [style.fontWeight]="'bold'">Date Picker</na-text>
        <na-nz-date-picker [nzValue]="selectedDate" nzPlaceHolder="Select date" [style.width]="'100%'"></na-nz-date-picker>
        <na-text>Selected Date: {{ selectedDate }}</na-text>
      </na-view>

      <!-- Table -->
      <na-view [style.flexDirection]="'column'" [style.gap]="'8px'">
        <na-text [style.fontSize]="'18px'" [style.fontWeight]="'bold'">Table</na-text>
        <na-nz-table [nzData]="dataSource" [nzPageSize]="5" [nzShowPagination]="true" [nzShowSizeChanger]="true"></na-nz-table>
      </na-view>

      <!-- Modal -->
      <na-view [style.flexDirection]="'column'" [style.gap]="'8px'">
        <na-text [style.fontSize]="'18px'" [style.fontWeight]="'bold'">Modal</na-text>
        <na-nz-button nzType="primary" (click)="showModal()">Open Modal</na-nz-button>
        <na-nz-modal [nzVisible]="isModalVisible" nzTitle="NG-ZORRO Modal" [nzWidth]="400" [nzOkText]="'Confirm'" [nzCancelText]="'Cancel'" (nzOnOk)="handleOk()" (nzOnCancel)="handleCancel()">
          <na-text>This is a NG-ZORRO Modal component running natively!</na-text>
        </na-nz-modal>
      </na-view>

      <!-- Message -->
      <na-view [style.flexDirection]="'column'" [style.gap]="'8px'">
        <na-text [style.fontSize]="'18px'" [style.fontWeight]="'bold'">Message</na-text>
        <na-nz-button nzType="primary" (click)="showSuccess()">Show Success</na-nz-button>
        <na-nz-button nzType="default" [style.marginLeft]="'8px'" (click)="showError()">Show Error</na-nz-button>
        <na-nz-button nzType="default" [style.marginLeft]="'8px'" (click)="showWarning()">Show Warning</na-nz-button>
        <na-nz-button nzType="default" [style.marginLeft]="'8px'" (click)="showInfo()">Show Info</na-nz-button>
        <na-nz-message></na-nz-message>
      </na-view>
    </na-view>
  `,
  styles: [`
    :host {
      display: block;
    }
    .tag {
      display: inline-block;
      padding: 2px 8px;
      margin-right: 4px;
      background-color: #f0f0f0;
      border-radius: 4px;
      font-size: 12px;
    }
  `]
})
export class AppComponent {
  inputValue = '';
  passwordValue = '';
  searchValue = '';
  selectedOption = '';
  selectedDate: Date | null = null;
  isModalVisible = false;

  dataSource = [
    { name: 'John Brown', age: 32, address: 'New York No. 1 Lake Park', tags: ['Nice', 'Developer'] },
    { name: 'Jim Green', age: 42, address: 'London No. 1 Lake Park', tags: ['Loser', 'Designer'] },
    { name: 'Joe Black', age: 32, address: 'Sydney No. 1 Lake Park', tags: ['Cool', 'Manager'] },
    { name: 'Jon Snow', age: 28, address: 'Ottawa No. 2 Lake Park', tags: ['Nice', 'Developer'] },
    { name: 'Jill White', age: 35, address: 'Berlin No. 3 Lake Park', tags: ['Cool', 'Designer'] },
    { name: 'Jack Black', age: 45, address: 'Paris No. 4 Lake Park', tags: ['Loser', 'Manager'] },
  ];

  onButtonClick(label: string) {
    console.log(`NG-ZORRO Button clicked: ${label}`);
  }

  showModal() {
    this.isModalVisible = true;
  }

  handleOk() {
    console.log('Modal OK clicked');
    this.isModalVisible = false;
  }

  handleCancel() {
    console.log('Modal Cancel clicked');
    this.isModalVisible = false;
  }

  showSuccess() {
    console.log('Show success message');
  }

  showError() {
    console.log('Show error message');
  }

  showWarning() {
    console.log('Show warning message');
  }

  showInfo() {
    console.log('Show info message');
  }
}