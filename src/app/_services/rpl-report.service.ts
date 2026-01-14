import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, Subject, lastValueFrom } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class RplReportService {
  endPoint = environment.apiUrl;
  private subject = new Subject<any>();


  constructor(private _http: HttpClient) { }

   /**
   * @param getBulkReport
   *  @returns api response
   * 
  */
    async getBulkReport(apiReq:any):Promise<any> {
      try {
        return await lastValueFrom(this._http.get(`${this.endPoint}/ResolveAp/fileList`,{params:{region:apiReq.region,reportType:apiReq.reportType}}))
      } 
      catch(err){
        return err;
      }
    }
  
    /**
     * @param deleteFile
    */
  
    async deleteFile(apiReq:any):Promise<any> {
      try {
        return await lastValueFrom(this._http.get(`${this.endPoint}/ResolveAp/deleteFile`,{params:{fileName:apiReq.fileName,region:apiReq.region,reportType:apiReq.reportType}}))
      } 
      catch(err){
        return err;
      }
    }
    /**
     * 
     * @param apiReq 
     * @returns
     */
    async downloadFile(apiReq:any):Promise<any> {
      try {
        return await(this._http.get(`${this.endPoint}/ResolveAp/downloadFile`, apiReq))
      } 
      catch(err){
        return err;
      }
    }
  
    async generateReport(apiReq:any):Promise<any> {
      try {
        return await lastValueFrom(this._http.post(`${this.endPoint}/ResolveAp/generateRPLReport
        `,apiReq))
      } 
      catch(err){
        return err;
      }
    }

}
