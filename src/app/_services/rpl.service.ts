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
export class RplService {
  endPoint = environment.apiUrl;
  private subject = new Subject<any>();

  constructor(private _http: HttpClient) {}

  /**
   * @param getRplReport
   * @returns api Response
  */

  async getRplReport(apiReq:any):Promise<any> {
    try {
      return await lastValueFrom(this._http.post(`${this.endPoint}/ResolveAp/rplSoSearchPortal`,apiReq))
    } 
    catch(err){
      return err;
    }
  }

  /**
   * @param getRplReport
   * @returns api Response
  */

  async getRplDetails(apiReq:any):Promise<any> {
    try {
      return await lastValueFrom(this._http.post(`${this.endPoint}/ResolveAp/rplDetails`,apiReq))
    } 
    catch(err){
      return err;
    }
  }

  /**
   * @param getRplCategories
   * @returns api Response
  */

  async getRplCategories(apiReq:any):Promise<any> {
    try {
      return await lastValueFrom(this._http.get(`${this.endPoint}/ResolveAp/getCategoryDropdownList`,{params:{dropdownName:apiReq}}))
    } 
    catch(err){
      return err;
    }
  }

   /**
   * @param submitAckForm
   * @returns api Response
  */

    async submitAckForm(apiReq:any):Promise<any> {
      try {
        return await lastValueFrom(this._http.post(`${this.endPoint}/ResolveAp/rplSubmitPortal`,apiReq))
      } 
      catch(err){
        return err;
      }
    }

}
