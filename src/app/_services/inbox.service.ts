import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, Subject, of, throwError } from 'rxjs';
import { ApiService } from 'src/app/core/api.service';
import { environment } from 'src/environments/environment';
import * as FileSaver from 'file-saver';
import * as XLSX from 'xlsx';
const EXCEL_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8';
const EXCEL_EXTENSION = '.xlsx';


@Injectable({
  providedIn: 'root'
})
export class InboxService {
  endPoint = environment.apiUrl;
  private subject = new Subject<any>();

  constructor(private _http: HttpClient, private apiService: ApiService) { }

  /**
    *
    * @param  getEmeaTableInfo update request
    * @returns api response
    */

  async postApi(Api_url: string, data: any): Promise<Observable<any>> {

    return await (this._http.post(Api_url, data));

  }
  async getApi(Api_url: string): Promise<Observable<any>> {
    return await (this._http.get(Api_url));
  }
  async getApiImg(Api_url: string): Promise<Observable<any>> {
    return await (this._http.get(Api_url, {responseType: 'blob'}));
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
  
  getImg(url: string): Observable<any> {
	return this.apiService.getRequestImg(`${url}`, {Accept: "plain/text"}, {}, {responseType: "text" }).pipe(catchError(this.errorHandler));
  }
  
  errorHandler(error: any) {
    return throwError(() => error);
  }

}
