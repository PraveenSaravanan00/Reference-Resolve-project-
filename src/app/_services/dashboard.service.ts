import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, Subject, lastValueFrom } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  endPoint = environment.apiUrl;
  private subject = new Subject<any>();

  constructor(private _http: HttpClient) { }

  /**
   * @param  getRegion 
   * @returns api response
  */
  async getRegion(apiReq:any):Promise<any> {
    try {
      return await lastValueFrom(this._http.get(`${this.endPoint}/ResolveAp/getUserRegion`,{params:{userName:apiReq.userName}}))
    } 
    catch(err){
      return err;
    }
  }

  /**
   * @param  getCountries
   * @returns api response
  */
  async getCountries(apiReq:any):Promise<any> {
    try {
      return await lastValueFrom(this._http.get(`${this.endPoint}/ResolveAp/country/${apiReq.region}`))
    } 
    catch(err){
      return err;
    }
  }

  /**
   * @param  getCities 
   * @returns api response
  */
  async getCities(apiReq:any):Promise<any> {
    try {
      return await lastValueFrom(this._http.post(`${this.endPoint}/ResolveAp/cities`,apiReq))
    } 
    catch(err){
      return err;
    }
  }

  /**
   * @param  getVendors
   * @returns api response
  */
  async getVendors(apiReq:any):Promise<any> {
    try {
      return await lastValueFrom(this._http.get(`${this.endPoint}/ResolveAp/${apiReq.city}`))
    } 
    catch(err){
      return err;
    }
  }

  /**
   * @param  getDashboardData 
   * @returns api response
  */
  async getDashboardData(apiReq:any):Promise<any>{
    try {
      return await lastValueFrom(this._http.post(`${this.endPoint}/ResolveAp/dashboard`,apiReq))
    } 
    catch(err){
      return err;
    }
  }

  /**
   * @param getServiceCompletionData
  */

   async getServiceCompletionData(apiReq:any):Promise<any>{
    try {
      return await lastValueFrom(this._http.post(`${this.endPoint}/ResolveAp/ResolveAp/serviceCompletionGraph`,apiReq))
    } 
    catch(err){
      return err;
    }
  }

  /**
   * @param getServiceCompletionDrilldownGraph
   */
   async getServiceCompletionDrillDownData(apiReq:any):Promise<any>{
    try {
      return await lastValueFrom(this._http.post(`${this.endPoint}/ResolveAp/ResolveAp/drilldownserviceCompletionGraph`,apiReq))
    } 
    catch(err){
      return err;
    }
  }
}
