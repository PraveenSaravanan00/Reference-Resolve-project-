import { Component, OnInit, Input, Output, EventEmitter, ElementRef } from '@angular/core';
import { WorkOrderService } from '../service/work-order.service';
import { ToasterService } from 'src/app/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { Common } from 'src/app/core/constants/messages';
import { WORK_ORDER_TABLE } from '../work-order.column';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'edit-columns',
  templateUrl: './edit-columns.component.html',
  styleUrls: ['./edit-columns.component.scss']
})
export class EditColumnsComponent implements OnInit {

  userName: string | null = sessionStorage.getItem('userName');
  isAllSelected = false;
  addRemoveColumns = false;
  commonMessages: any = Common;
  woTable: any = WORK_ORDER_TABLE;
  
  columns: any = this.woTable.COLUMNS;

  columnList: any[] = [];
  @Input() editColumns!: boolean;
  @Input() selectedColumns: any[] = [];
  @Input() DefaultColumns: any[] = [];

  @Input() set setColumns(value: any[]) {
    this.columnList = value;
    let data: any = sessionStorage.getItem('wo-saved-columns');
    if(data) {
      this.selectedColumns = JSON.parse(data);
    }
    this.createColumnList(this.columnList);
    this.createListToDisplay();
    this.isAllSelected = (this.selectedColumns.length === this.columnList.length);
  }

  @Output() cancelEvent: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Output() submitColumnsEvent: EventEmitter<any> = new EventEmitter<any>();

  constructor(
    private workOrderService: WorkOrderService,
    private el: ElementRef,
    private translateService: TranslateService) {
  }

  ngOnInit(): void {
 
  }

  ngDoCheck(): void {
    this.getLanguage();
  }

  getLanguage() {
   let language = localStorage.getItem('selectedLanguage') || 'en';
   this.translateService.use(language);
  }

  getTranslation(key: string) {
    return this.translateService.instant(key);
  }

  createColumnList(list: any[]) {
    console.log('list', list);
    for(let key of list) {
      if(!this.columns.find((data: any) => data.field === key)) {
        this.columns.push({ field: key, header: `${this.getFormatedLabel(key)}`, width: '140px', tooltip: key });
      }
    }
  }

  createListToDisplay() {
    let list = [];
    for(let data of this.selectedColumns) {
      if(this.columnList.find(key => key === data.field)) {
        list.push(data.field)
      }
    }
    let keys = ['fseDelayedList', 'fseDropdownResponse', 'fseId', 'updatedByFullName' ,'dueCase', 'status', 'msdStatusLabel', 'soId', 'serviceReport', 'selcetedFse', 'rescheduleFlag']
    for(let key of this.columnList) {
      if(!keys.includes(key))
      if(!list.find(column => column === key)) {
        list.push(key);
      }
    }
    this.columnList = [...list];
  }

  cancel() {
    this.cancelEvent.emit(false);
  }

  drop(event: CdkDragDrop<string[]>) {
    moveItemInArray(this.columnList, event.previousIndex, event.currentIndex);
  }


  isSelected(key: string) {
    if (this.selectedColumns.find(data => data.field === key)) {
      return true
    }
    return false;
  }

  getLabel(key: string) {
    let column = this.columns.find((data: any) => data.field === key)
    if (column) {
      return column.header;
    }
    return key;
  }

  getFormatedLabel(key: string) {
    return key.replace(/(?!^)([A-Z]|\d+)/g, " $1");
  }

  onSelectColumn(event: any, key: string) {
    if(this.selectedColumns.find(data => data.field === key)) {
      this.selectedColumns = this.selectedColumns.filter(data => data.field !== key);
    } else {
      let column = this.columns.find((data: any) => data.field === key);
      this.selectedColumns.push(column);
    }
  }

  
  onSelectAll() {
    this.selectedColumns = [];
    this.isAllSelected = !this.isAllSelected;
    if(this.isAllSelected) {
      for(let column of this.columns) {
        this.selectedColumns.push(column);
      }
    }
  }

  saveColumns() {
    let temp = [];
    for(let data of this.columnList) {
      let column = this.selectedColumns.find(column => column.field === data)
      if(column) {
        temp.push(column);
      }
    }
    let data = {
      "userName": this.userName,
      "sessionFields":  JSON.stringify(temp)
    }
    this.workOrderService.updateWOColumns(data).subscribe((res: any) => {
    } , error => {
    })
    sessionStorage.setItem('wo-saved-columns', JSON.stringify(temp));
    this.submitColumnsEvent.emit(temp);
  }

  resetColumns() {
    this.selectedColumns = [...this.DefaultColumns];
    this.createColumnList(this.columnList);
    this.createListToDisplay();
    this.saveColumns();
  }  

}
