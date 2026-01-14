import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import * as FileSaver from 'file-saver';
import * as XLSX from 'xlsx';
const EXCEL_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8';
const EXCEL_EXTENSION = '.xlsx';

@Injectable({
  providedIn: 'root'
})
export class CommonService {
  dataModel: any = {};
  woCountChange: Subject<any> = new Subject<any>();
  statusList: BehaviorSubject<any[]> = new BehaviorSubject<any[]>([]);  
  gtapCountChange: Subject<any> = new Subject<any>();
  constructor() { }
  
  setData(setter: string, data: any) {
	this.dataModel[setter] = data
  }

  getData(getter: string) {
	return this.dataModel[getter]
  }
  
  setCountChange(data: any) {
	this.woCountChange.next(data);
  }

  setGtapCountChange(data: any) {
    this.gtapCountChange.next(data);
  }

  setStatuList(data:any){
    this.statusList.next(data);
  }
	
  exportAsExcelFile(json: any[], excelFileName: string): void {
 	const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(json);
    const workbook: XLSX.WorkBook = { Sheets: { 'data': worksheet }, SheetNames: ['data'] };
    const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    //const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });
    this.saveAsExcelFile(excelBuffer, excelFileName);
  }

  saveAsExcelFile(buffer: any, fileName: string): void {
  	const data: Blob = new Blob([buffer], { type: EXCEL_TYPE });
    FileSaver.saveAs(data, fileName + '_export_' + new Date().getTime() + EXCEL_EXTENSION);
  }
}
