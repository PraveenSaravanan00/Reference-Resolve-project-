import { Injectable } from '@angular/core';
import { Observable } from 'rxjs/internal/Observable';
import { of } from 'rxjs/internal/observable/of';
import { throwError } from 'rxjs/internal/observable/throwError';
import { catchError } from 'rxjs/internal/operators/catchError';
import { ApiService } from 'src/app/core/api.service';
import { ISG_API_URL, PORTAL_SERVICE } from 'src/app/core/constants/apiUrl.constants';

import * as FileSaver from 'file-saver';
import * as XLSX from 'xlsx';
const EXCEL_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8';
const EXCEL_EXTENSION = '.xlsx';

@Injectable({
  providedIn: 'root'
})
export class IsgInboxService {

  constructor(
    private apiService: ApiService
  ) { }

  //  Error Handling  
  errorHandler(error: any) {
    return throwError(() => error);
  }

  // Inbox Cases
  inboxList(body: any): Observable<any[]> {
    return this.apiService.postRequest
      (`${PORTAL_SERVICE.RESOLVE_SERVICE}${ISG_API_URL.INBOX_LIST}`, body).pipe(
        catchError(err => {
          this.errorHandler(err);
          return of([]);
        })
      );
  }

  importIsgData(data: any) {
    return this.apiService.uploadPostRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${ISG_API_URL.ISG_IMPORT}`, data);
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
