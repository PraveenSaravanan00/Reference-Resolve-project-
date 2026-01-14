import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Table } from 'primeng/table';
import * as moment from 'moment';
import JSZip from 'jszip';
import * as FileSaver from 'file-saver';
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable';
import { AuditService } from './audit.service';
import { Common } from 'src/app/core/constants/messages';
import { ToasterService } from '../core';
import { formatDate } from '@angular/common';

import * as XLSX from 'xlsx';
import { TranslateService } from '@ngx-translate/core';
const EXCEL_EXTENSION = '.xlsx';
const EXCEL_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8';

@Component({
  selector: 'app-audit-reports',
  templateUrl: './audit-reports.component.html',
  styleUrls: ['./audit-reports.component.scss']
})
export class AuditReportsComponent implements OnInit {

  commonMessages: any = Common;
  @ViewChild('dt1') dt1!: Table;
  isLoading: boolean = false;
  auditData: any[] = [];
  auditReportData: any = [];
  DataCopy: any = {};

  filtersData: any = [];
  filters = {
    date: [moment().startOf('month'), moment().endOf('month')],
    region: '',
    city: '',
    KADM: '',
    SDE: '',
    auditType: ''
  }
  paramRegion : string = '';
  today: any = new Date();
  regionsList: any = [];
  citiesList: any = [];
  KADM_List: any = [];
  SDE_List: any = [];
  auditTypes: any = ['Laptop','Mobile']
  pdfLinePosition: number = 30
  ranges: any = {
    'Today': [moment(), moment()],
    'Yesterday': [moment().subtract(1, 'days'), moment().subtract(1, 'days')],
    'Last 7 Days': [moment().subtract(6, 'days'), moment()],
    'This Month': [moment().startOf('month'), moment().endOf('month')],
  }
  selectedDates: any = { startDate: null, endDate: null };
  dateLimit :any = "30"
  
  getMaxDate(): any {
    return formatDate(this.today.setDate(this.today.getDate()), 'yyyy-MM-dd', 'en');
  }

  constructor(
    private auditService: AuditService,
    private route: ActivatedRoute,
    private _http: HttpClient,
    private toasterService: ToasterService,
    private translateService: TranslateService,
  ) {        
   }


  ngOnInit(): void {
    this.selectedDates.startDate = moment().startOf('month');
    this.selectedDates.endDate = moment().endOf('month');
    this.paramRegion = this.route.snapshot.paramMap.get('region')!;
    // this.filters.region = this.route.snapshot.paramMap.get('region')!;
    this.filters.date = this.selectedDates;
    let data = {
      fromDate: moment().startOf('month'),
      region: this.paramRegion,
      toDate: moment().endOf('month')
    }
    this.isLoading = true;    
    this.auditService.getAuditSummaryData(data).subscribe((res: any) => {
      this.isLoading = false;
      this.DataCopy = res && res['output'] ? res['output'] : {};
      this.filtersData = res && res['output'] ? res['output']['auditFilters'] : [];
      this.getRegionsList();
      this.getCitiesList();
      this.getSDEsList();
      this.KADM_List = res && res['output'] ? res['output']['sdm'] : [];
      this.auditData = [...this.DataCopy['auditMobile'], ...this.DataCopy['auditPc']];
      this.auditData = this.auditData.sort(
        (p1:any, p2:any) => (p1.date < p2.date) ? 1 : (p1.date > p2.date) ? -1 : 0);
    })
  }

  ngDoCheck(): void {
    this.getLanguage();
  }

  getLanguage() {
   let language = localStorage.getItem('selectedLanguage') || 'en';
   this.translateService.use(language);
  }

  getTranslation(key: string) {
    return key;
    // return this.translateService.instant(key);
  }
  
  getAuditData(data: any) {
    this.isLoading = true;
    this.auditData = [];    
    this.auditService.getAuditSummaryData(data).subscribe((res: any) => {
      this.isLoading = false;
      this.DataCopy = res && res['output'] ? res['output'] : {};
      this.auditData = [...this.DataCopy['auditMobile'], ...this.DataCopy['auditPc']];
      this.auditData = this.auditData.sort(
        (p1:any, p2:any) => (p1.date < p2.date) ? 1 : (p1.date > p2.date) ? -1 : 0);
    })
  }

  getRegionsList() {
    this.regionsList.length == 0 ?
    this.regionsList = this.removeDuplicates(this.filtersData['laptopCenterRegion'].concat(this.filtersData['mobileCenterRegion'])) : '';
    this.regionsList.sort();    
  }

  getCitiesList() {
    this.citiesList.length == 0 ?
    this.citiesList = this.removeDuplicates(this.filtersData['laptopCenterCity'].concat(this.filtersData['mobileCenterCity'])) : '';
    this.citiesList.sort();
  }

  getSDEsList() {
    this.SDE_List.length == 0 ?    
    // this.SDE_List = this.removeDuplicates(this.filtersData['mobileCenterSde'].concat(this.filtersData['pcCenterSde'])) : '';
    this.SDE_List = this.removeDuplicates(this.filtersData['engineerSde']) : '';
    this.SDE_List.sort();
  }

  removeDuplicates(array: any) {
    return [...new Set(array)];
  }

  applyDropdownfilter(value: string, status: string) {
    this.dt1.filter(value, status, 'contains')
  }

  changeDates(range: any) {
    if(range.startDate){
      this.selectedDates.startDate = range.startDate;
      this.selectedDates.endDate = range.endDate;
      let data = {
        "fromDate": range.startDate?.format('YYYY-MM-DD'),
        "region": this.paramRegion,
        "toDate": range.endDate?.format('YYYY-MM-DD')
      }
      this.getAuditData(data);
    }    
  }

  downloadSummary() {
    // this.auditService.exportAsExcelFile(this.auditData, 'Summary_');
    let element = document.getElementById('content');
    const ws: XLSX.WorkSheet =XLSX.utils.table_to_sheet(element);
 
    /* generate workbook and add the worksheet */
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1'); 
    /* save to file */  
    XLSX.writeFile(wb, `Summary_${new Date().toLocaleDateString()}.xlsx`);
  }

  downloadAllReports() {
    this.isLoading = true;
    let data = {
      pudoId: "",
      region: this.paramRegion,
      requestType: "",
      startDate: this.selectedDates.startDate?.format('YYYY-MM-DD'),
      endDate: this.selectedDates.endDate?.format('YYYY-MM-DD'),
      userName: ""
    }
    this.auditService.getAuditReportData(data).subscribe((res: any) => {
      if (res['status']) {
        this.isLoading = false;
        JSON.stringify(res) === '{}' ?
          this.toasterService.showToast(this.getTranslation('No Data Found'), 'warning') :
          this.createZip(res['output']);
      } else { 
        this.toasterService.showToast(res?.message, 'error');
        this.isLoading = false;
      }
      
    })
  }

  async getPdf(mData: any): Promise<any> {
     const response = await fetch(mData.auditFile,);
    const blob = await response.blob();
    return blob;
  }

  async createZip(data: any) {
    if (this.dt1?.filteredValue?.length <= 0) {
      this.toasterService.showToast(this.getTranslation('No Data Found'), 'warning');
      this.isLoading = false;

    } else {
      const zip = new JSZip() || undefined;
      const name = 'Audits_' + moment().format('DDMMYYYY') + '.zip';
      data.forEach(async (item: any) => {
        this.isLoading = true;
        if(item.hasOwnProperty('mobileReport') &&  !item.mobileReport.length) {
          this.isLoading = false;
        }
        if(item.hasOwnProperty('mobileReport') && item.mobileReport.length && this.filters.auditType !== 'Laptop') {
          for(let mData of item.mobileReport)
          if(mData.auditFile) {
           let blob =  this.getPdf(mData)
            zip.file(`${mData.type}_${mData.vendorId}_${mData.auditDate}_${mData.auditUniqId}` + '.pdf', blob, { binary: true });  
          }
        } else if(this.filters.auditType !== 'Mobile') {
          this.isLoading = true;
          const reports = Object.keys(item).filter(list => list !== 'mobileReport' );
          if(!reports.length) {
            this.isLoading = false;
          }
          reports.forEach((value, i) => {
            this.pdfLinePosition = 30;
            let reportDate = moment(item[value].auditDate).format('DDMMYYYY');
            let pdfBlob = this.returnPdf(item[value]);
            zip.file(`${item[value].type}_${item[value].vendorId}_${reportDate}` + '.pdf', pdfBlob, { binary: true });                
          });
        }
      });
      zip.generateAsync({ type: 'blob' }).then((blob) => {
        if (blob) {
          FileSaver.saveAs(blob, name);
          this.isLoading = false;
        }
      });
    }
  }

  async returnPdf(object: any) {
    if (object['kpiDetails'].length > 0) {
      object['summaryList']['Kpi Details'] = object['kpiDetails'];
      object['summaryList']['Kpi Details'].forEach((form: any) => {
        form['Name'] = form.kpiName;
        form['Source'] = form.kpiSource;
        form['Target'] = form.kpiTarget;
        form['Value'] = form.kpiValue;
        delete form.kpiId;
        delete form.kpiPudoId;
        delete form.kpiauditId;
        delete form.kpiusername;
        delete form.kpiName;
        delete form.kpiTarget;
        delete form.kpiSource;
        delete form.kpiValue;
      })
    }
    if (object['actionItem'].length > 0) {
      object['summaryList']['Action Item'] = object['actionItem'];
      object['summaryList']['Action Item'].forEach((form: any) => {
        form['Item'] = form.actionItem;
        form['Owner'] = form.actionOwner;
        form['Date'] = form.actionDueDate;
        form['Time'] = form.actionDueTime;
        form['Remark'] = form.actionRemark;
        delete form.actionItem;
        delete form.actionOwner;
        delete form.actionDueDate;
        delete form.actionDueTime;
        delete form.actionRemark;
        delete form.actionObservation;
        delete form.actionType;
        delete form.actionAuditId;
        delete form.actionUserName;
        delete form.actionPudoId;
      })
    }
    var doc = new jsPDF("portrait", "pt", "letter");
    doc.setFontSize(12);
    doc.text(`Audit Type : ${object.type}`, 50, this.pdfLinePosition + 10);
    doc.text(`City : ${object.city}`, 50, this.pdfLinePosition + 30);
    doc.text(`State : ${object.state}`, 50, this.pdfLinePosition + 50);
    doc.text(`No.of CCO : ${object.noOfCco}`, 50, this.pdfLinePosition + 70);

    doc.text(`DESC Name : ${object.dseName}`, 250, this.pdfLinePosition + 10);
    doc.text(`Monthly Call Vol : ${object.monthlyCalVol}`, 250, this.pdfLinePosition + 30);
    doc.text(`Audit Date : ${object.auditDate}`, 250, this.pdfLinePosition + 50);
    doc.text(`No. of Engs : ${object.noOfEngs}`, 250, this.pdfLinePosition + 70);
    // var width = doc.getTextWidth('Text');
    // var dim = doc.getTextDimensions('Text');

    var forms = Object.keys(object['summaryList'])
    var reportList: any = [];
    forms.forEach(item => {
      object['summaryList'][item].forEach((form: any) => {
        delete form.formName;
        delete form.auditId;
        delete form.auditDate;
      })
      let obj = {
        formName: item,
        summaryDetails: object['summaryList'][item]
      }
      reportList.push(obj)
    })
    // Report Summary
    doc.text(`Report Summary`, 50, this.pdfLinePosition + 100);
    var col1 = ["Form Name","Total Activities","No Of Yes","Score"];
    var rows1: any = [];
    Object.entries(object['scoreDetails']).forEach(entry => {
      const [key, value] = entry;
      var temp: any = [];
      temp.push(key)
      // count of no of activities
      let totalActivities = object['summaryList'][key].length;
      temp.push(totalActivities)
      // count of no of answers as yes
      let yesCount = 0;
      object['summaryList'][key].forEach((question:any) => {
      if (question.answer === "Yes") {
        yesCount++;
      }
      });
      temp.push(yesCount);
      temp.push(value);
      rows1.push(temp);
    });
    autoTable(doc, {
      head: [col1],
      body: rows1,
      startY: this.pdfLinePosition + 105,
      didDrawPage: (d: any) => {
        this.pdfLinePosition = (d.cursor.y)
      },
    })
     // Table Report
    reportList.forEach((table: any) => {
      doc.text(`Form Name : ${table.formName}`, 50, this.pdfLinePosition + 50)
      var col: any = [];
      col.push(...Object.keys(table.summaryDetails[0]));
      var rows: any = [];
      table['summaryDetails'].forEach((element: any) => {
        var temp: any = [];
        temp.push(Object.values(element));
        rows.push(...temp);
      });
      this.removeDuplicates(col);
      let col1: string[] = col.map((item: string) => {
        return item.replace(/(?:^\w|[A-Z]|\b\w)/g, (letter, index) => index > 0 ? letter.toLowerCase() : letter.toUpperCase()).replace(/\s+/g, '')
      })
      autoTable(doc, {
        head: [col1],
        body: rows,
        startY: this.pdfLinePosition + 60,
        didDrawPage: (d: any) => {
          this.pdfLinePosition = (d.cursor.y)
        },
      });
    });

    // Images in report
    doc.text(`Images`, 40, this.pdfLinePosition + 50);
    const imagePromises = object.auditImage.map((imageUrl: string) => {      
      return new Promise((resolve, reject) => {
        this._http.get(imageUrl, { responseType: 'blob' }).subscribe((blob: Blob) => {
          const reader = new FileReader();
          reader.readAsDataURL(blob);
          reader.onloadend = () => {
            const base64data = reader.result?.toString().split(',')[1];
            resolve({ data: base64data, width: 500 });
          };
        }, reject);
      });
    });
    const images = await Promise.all(imagePromises);
    images.forEach((image: any, i: number) => {
      doc.addPage("a4", "p");
      doc.addImage(image.data, 'JPEG', 50, 50, 360, 480);
    });
    doc.setFont("helvetica");
    return doc.output('blob');
  }
}