import { Injectable } from '@angular/core';
import { catchError, Observable, of, throwError } from 'rxjs';

import * as XLSX from 'xlsx';
const EXCEL_EXTENSION = '.xlsx';
const EXCEL_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8';
import * as FileSaver from 'file-saver';
import { ApiService } from 'src/app/core/api.service';
import { AUDIT_REPORT, FSE_API_URL, PORTAL_SERVICE } from 'src/app/core/constants/apiUrl.constants';


@Injectable({
  providedIn: 'root'
})
export class AuditService {

  constructor(
    private apiService: ApiService
  ) { }

    /**
   * Handle the error
   * @param {any} error
   */
    errorHandler(error: any): void {
      throwError(() => error);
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
    FileSaver.saveAs(data, fileName + new Date().toLocaleDateString() + EXCEL_EXTENSION);
  }

  // getAuditData(): Observable<any[]> {
  //   return this.apiService.getRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${AUDIT_REPORT.AUDIT_DATA}`).pipe(
  //     catchError(err => {
  //       this.errorHandler(err);
  //       return of([]);
  //     })
  //   );
  // } 
  
  getAuditSummaryData(body:any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${AUDIT_REPORT.AUDIT_SUMMARY}`,body).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }  
  
  getAuditReportData(body:any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${AUDIT_REPORT.AUDIT_REPORTS}`,body).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }

}

