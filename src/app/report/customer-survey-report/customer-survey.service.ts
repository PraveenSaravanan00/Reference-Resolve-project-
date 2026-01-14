import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, throwError, of } from 'rxjs';
import { environment } from 'src/environments/environment';
import * as FileSaver from 'file-saver';
import * as XLSX from 'xlsx';
import { ApiService } from 'src/app/core/api.service';
import { PORTAL_SERVICE, REPORT_API_URL } from 'src/app/core/constants/apiUrl.constants';
const EXCEL_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8';
const EXCEL_EXTENSION = '.xlsx';

@Injectable({
  providedIn: 'root'
})
export class CustomerSurveyService {
  endPoint = environment.apiUrl;
  constructor(private _http: HttpClient, private apiService: ApiService) { }
  /**
   * @param getReport
   * @returns api Response
  */

  getFilters(body: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${REPORT_API_URL.CUSTOMER_SURVEY_REPORT_FILTERS}`, body).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }

  getReport(body: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${REPORT_API_URL.CUSTOMER_SURVEY_REPORT}`, body).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }

  errorHandler(error: any): void {
    throwError(() => error);
  }

  public exportAsExcelFile(json: any[], excelFileName: string): void {
    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(json);
    const workbook: XLSX.WorkBook = { Sheets: { 'data': worksheet }, SheetNames: ['data'] };
    const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    this.saveAsExcelFile(excelBuffer, excelFileName);
  }

  private saveAsExcelFile(buffer: any, fileName: string): void {
    const data: Blob = new Blob([buffer], {
      type: EXCEL_TYPE
    });
    FileSaver.saveAs(data, fileName + '_export_' + new Date().getTime() + EXCEL_EXTENSION);
  }

}