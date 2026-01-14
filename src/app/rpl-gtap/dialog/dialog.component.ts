import { Component, OnInit, Input, Output, EventEmitter, ChangeDetectorRef, ViewChild } from '@angular/core';
import { WorkOrderService } from '../../work-order/service';
import { Common, WorkOrder } from 'src/app/core/constants/messages';

import { forkJoin } from 'rxjs';
import { MatAccordion } from '@angular/material/expansion';
import * as moment from 'moment';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'work-order-dialog',
  templateUrl: './dialog.component.html',
  styleUrls: ['./dialog.component.scss']
})
export class DialogComponent implements OnInit {
  userName: string | null = sessionStorage.getItem('userName');
  timeZone: string | null = sessionStorage.getItem('timezone');
  isLoading: boolean = false;
  selecetedWoItem!: any;
  @Input() woDialog!: boolean;
  @Input() fseJobDetails!: any
  @Input() historyDetails: any[] = [];
  warrantyStatusLabel: any;
  SHistorystatusCode: any = {}
  statusCodeArr: any = [];
  statusCode: any = {};
  commonMessages: any = Common;
  caseDetailsLoading: boolean = false;
  parts: any = [];
  service: any=[];
  w1:any=[]
  highlightedRowIndex: number = 0;

  @Input() set woItem(value: any) {
    this.selecetedWoItem = value;
    this.getDialogData(value);
  }
  @Output() notify: EventEmitter<boolean> = new EventEmitter<boolean>();
  @ViewChild(MatAccordion) accordion!: MatAccordion;


  partDetailsCol = [
    { field: 'msdyn_name', header: 'Part Number', value: '', width: '15%' },
    { field: 'msdyn_description', value: '', header: 'Product Description', width: '25%' },
    { field: 'lvidg_partsmodel@OData.Community.Display.V1.FormattedValue', value: '', header: 'Part Model', width: '20%' },
    { field: 'lvidg_fspdispositioncode@OData.Community.Display.V1.FormattedValue', value: '', header: 'Disposition Code', width: '20%' },
    { field: 'lvidg_commoditycode', header: 'Commudity Code', width: '20%', value: '' },
  ];

  servicesCols = [
    { field: 'msdyn_lineorder', header: 'Line Order', width: '10%' },
    { field: '_lvidg_sapserviceproductid_value@OData.Community.Display.V1.FormattedValue', header: 'SAP Services', width: '12%' },
    { field: 'lvidg_productcategorycode@OData.Community.Display.V1.FormattedValue', header: 'Product Item Type', width: '15%' },
    { field: 'lvidg_accountingindicatorcode@OData.Community.Display.V1.FormattedValue', header: 'Accounting Indicator', width: '17%' },
    { field: 'msdyn_description', header: 'Description', width: '12%' },
    { field: 'lvidg_workorderservicestatuscode@OData.Community.Display.V1.FormattedValue', header: 'WO Service Status', width: '14%' },
    { field: '_lvidg_closingcodelookup_value', header: 'Closing Code', width: '20%' }
  ];
  serviceHistoryCols = [
    { field: 'caseNumber', header: 'Case Number', width: '12%' },
    { field: 'workOrderId', header: 'Work Order Number', width: '13%' },
    { field: 'caseTitle', header: 'Case Title', width: '20%' },
    { field: 'warrantyStatus', header: 'Warranty Status', width: '11%' },
    { field: 'caseStatus', header: 'Case Status', width: '12%' },
    { field: 'createOn', header: 'Created AT', width: '16%' },
    { field: 'closeAt', header: 'Closed AT', width: '16%' },
  ]

  partDetailsValue!: any[];
  partDetails: any
  services!: any[];
  SHistorysWo!: any[];
  SHistorysCase!: any[];
  ServiceHistory: any[] = []

  caseDeatilsInfo = [{ id: 'lvidg_ordercasenumber', label: 'Case Number', value: '' },
  { id: 'msdyn_name', label: 'WO Number', value: '' },
  { id: 'lvidg_servicedeliveryinstructions', label: 'CEC Instruction', value: '' },
  { id: 'lvidg_diagnosticreasoncode@OData.Community.Display.V1.FormattedValue', label: 'Diagnostic Reason', value: '' },
  { id: '_msdyn_workordertype_value@OData.Community.Display.V1.FormattedValue', label: 'Work Order Type', value: '' },
  { id: 'lvidg_workorderstatuscode@OData.Community.Display.V1.FormattedValue', label: 'Work Order Status', value: '' },
  { id: 'lvidg_repeatrepaircode@OData.Community.Display.V1.FormattedValue', label: 'Repeat Repair', value: '' },
  { id: 'lvidg_repaircount@OData.Community.Display.V1.FormattedValue', label: 'Repeat Frequency', value: '' },
  { id: 'lvidg_ordertypecode@OData.Community.Display.V1.FormattedValue', label: 'Order Type', value: '' },
  { id: 'lvidg_prioritycode@OData.Community.Display.V1.FormattedValue', label: 'WO Priority', value: '' },
  { id: 'lvidg_actualservicedeliverytypecode@OData.Community.Display.V1.FormattedValue', label: 'Actual Service Type', value: '' },
  { id: 'lvidg_actualservicelevelcode@OData.Community.Display.V1.FormattedValue', label: 'Actual Service Level', value: '' },
  { id: 'lvidg_hasaccidentaldamageprotection@OData.Community.Display.V1.FormattedValue', label: 'Accidental Damage Protection', value: '' },
  { id: 'necpc_diagnosticnote@OData.Community.Display.V1.FormattedValue', label: 'Diagnostic Notes', value: '' },
  { id: 'necpc_repairnote@OData.Community.Display.V1.FormattedValue', label: 'Repair Notes', value: '' },
  ];

  constructor(private workOrderService: WorkOrderService, private changeDetector: ChangeDetectorRef, private translateService: TranslateService) {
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

  cancel() {
    if (!this.woDialog) {
      this.notify.emit(false);
    }
  }

  getDialogData(value: any) {    
    this.isLoading = true;
    const historyDataSet = {
      fseId: value.fseId ? value.fseId : 'NA',
      searchRequestType: value.searchReqtype,
      soId: value.soId ? value.soId : 'NA',
      soNumber: value.soNumber ? value.soNumber : 'NA',
      userName: this.userName,
      timeZone: this.timeZone
    };
    const fseDataSet = {
      fseId: value.fseId ? value.fseId : 'NA',
      soNumber: value.soNumber ? value.soNumber : 'NA',
      searchRequestType: value.searchReqtype,
      soId: value.soId ? value.soId : 'NA',
      userName: this.userName,
      timeZone: this.timeZone

    };
    const serviceHistorydata = {
      caseNumber: null,
      locationId: null,
      mtm: "",
      serialNumber: value.machinceSerialNumber ? value.machinceSerialNumber : 'NA'
    }
    forkJoin([
      // this.workOrderService.getWorkOrderHistory(historyDataSet),
      // this.workOrderService.getFseJobDetails(fseDataSet),
      this.workOrderService.getServiceHistoryList(serviceHistorydata)
    ]).subscribe((res: any) => {
      // this.historyDetails = res[0]['output'] ? res[0]['output'] : [];
      // this.fseJobDetails = res[1]['output'] ? res[1]['output'] : [];
      this.services = this.fseJobDetails['fseService'] ? this.fseJobDetails['fseService'] : [];
      this.SHistorysWo = res[0]['output']['relatedWO'] ? res[0]['output']['relatedWO'] : [];
      this.SHistorysCase = res[0]['output']['relatedCase'] ? res[0]['output']['relatedCase'] : [];
      let statusCode = res[0]['output']['statusCode']
      this.SHistorystatusCode = res[0]['output']['statusCode'] ? res[0]['output']['statusCode'] : [];

      //var wo = this.SHistorysWo
      var wopop = this.SHistorysWo.map(wo=>{
        return this.w1 =wo.workOrderId
       })
      this.workOrderData(wopop[0])

      let historydata = this.SHistorysWo.map(workorder => {
        const user = this.SHistorysCase.find(relatedcase => relatedcase.caseNumber === workorder.caseNumber) || {}
        this.warrantyStatusLabel = workorder.warrantyStatus
        const warrantyExpireDate = moment(this.warrantyStatusLabel).utc().format('YYYY-MM-DD');
        const Today = moment(new Date()).utc().format('YYYY-MM-DD');
        const currentDate = new Date(Today)
        const warrantydate = new Date(warrantyExpireDate)
        const now = currentDate.valueOf();
        const expire = warrantydate.valueOf();

        if (expire < now) {
          const data = {
            caseNumber: workorder.caseNumber,
            workOrderId: workorder.workOrderId,
            caseTitle: user.caseTitle,
            warrantyStatus: 'Out Of Warranty',
            caseStatus: user.caseStatus,
            createOn: moment(workorder.createOn).utc().format('DD-MMM-yyyy  hh:mm A'),
            closeAt: workorder.closeAt === "" ? 'N/A' :  moment(workorder.closeAt).utc().format('DD-MMM-yyyy  hh:mm A')
          }
          return data;
        }
        else {
          const data = {
            caseNumber: workorder.caseNumber,
            workOrderId: workorder.workOrderId,
            caseTitle: user.caseTitle,
            warrantyStatus: 'In Warranty',
            caseStatus: user.caseStatus,
            createOn: moment(workorder.createOn).utc().format('DD-MMM-yyyy hh:mm A'),
            closeAt: workorder.closeAt === "" ? 'N/A' :  moment(workorder.closeAt).utc().format('DD-MMM-yyyy  hh:mm A')
          }
          return data
        }

      });
      this.ServiceHistory = historydata
      this.ServiceHistory.map(data => {
        for (const key in statusCode) {
          if (statusCode.hasOwnProperty(key)) {
            if (data.caseStatus === key) {
              data.caseStatus = statusCode[key]
            }
          }
        }
      })

      //this.isLoading = false;
      this.changeDetector.detectChanges();
    })
  }

  Workorder(item: any, fields: any, rowIndex:number) {
    if (item.field === 'workOrderId') {
      this.workOrderData(fields)
      this.highlightedRowIndex = rowIndex;
      this.isLoading = true;
    }
  }

  workOrderData(order: any) {
    this.isLoading = true;
    this.selecetedWoItem.soNumber = order
    this.workOrderService.getworkOrder(order).subscribe((res: any) => {
      this.caseDetailsLoading = true
      const caseeDeatilsInfo = res['value']
      this.caseDeatilsInfo.forEach((data, index) => {
        this.caseDeatilsInfo[index].value = caseeDeatilsInfo[0][data.id] ? caseeDeatilsInfo[0][data.id] : 'NA';
      })
      this.parts = caseeDeatilsInfo[0]['msdyn_msdyn_workorder_msdyn_workorderproduct_WorkOrder'] ? caseeDeatilsInfo[0]['msdyn_msdyn_workorder_msdyn_workorderproduct_WorkOrder'] : [];
      this.service = caseeDeatilsInfo[0]['msdyn_msdyn_workorder_msdyn_workorderservice_WorkOrder'] ? caseeDeatilsInfo[0]['msdyn_msdyn_workorder_msdyn_workorderservice_WorkOrder'] : [];
      this.isLoading = false;
    })
  }

  showReason(history: any): string {
    return history.reason!.trim().toUpperCase() == "OTHERS"
      ? history.reasonOthers
      : history.reason
  }

}
