import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, Subject, lastValueFrom } from 'rxjs';
import { environment } from 'src/environments/environment';
import * as FileSaver from 'file-saver';
import * as XLSX from 'xlsx';
const EXCEL_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8';
const EXCEL_EXTENSION = '.xlsx';

@Injectable({
  providedIn: 'root'
})
export class EmeaIbmActveUserReportService {
  endPoint = environment.apiUrl;
  private subject = new Subject<any>();

  constructor(private _http: HttpClient) { }

  /**
   * @param  getVendors 
   * @returns api response
  */
   async getVendors(apiReq:any):Promise<any> {
    try {
      return await lastValueFrom(this._http.post(`${this.endPoint}/ResolveAp/getVendorNames`,apiReq))
    } 
    catch(err){
      return err;
    }
  }

  /**
   * @param getemeaIbmReport
   * @returns api Response
  */

   async getEmeaIbmReport(apiReq:any):Promise<any> {
    try {
      return await lastValueFrom(this._http.post(`${this.endPoint}/getEmeaIbmUserDetails`,apiReq))
    } 
    catch(err){
      return err;
    }
  }

  public exportAsExcelFile(json: any[], excelFileName: string): void {

    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(json);
    const workbook: XLSX.WorkBook = { Sheets: { 'data': worksheet }, SheetNames: ['data'] };
    const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    //const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });
    this.saveAsExcelFile(excelBuffer, excelFileName);
  }
  
  private saveAsExcelFile(buffer: any, fileName: string): void {
    const data: Blob = new Blob([buffer], {
      type: EXCEL_TYPE
    });
    FileSaver.saveAs(data, fileName + '_export_' + new Date().getTime() + EXCEL_EXTENSION);
  }

  
}
