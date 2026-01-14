import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { Observable, Subject ,lastValueFrom} from 'rxjs';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ManageridService {

  approverList: any[] = []
  managerList: any[] = []
  allApproverList: any = [];
  accessCodeList: any = [];
  endPoint = environment.apiUrl;
  private subject = new Subject<any>();
  
  constructor(private _http: HttpClient) { }

  async getManageIdReport(apiReq:any):Promise<any> {
    try {
      return await lastValueFrom(this._http.post(`${this.endPoint}/ResolveAp/getAllEngineers`,apiReq))
    } 
    catch(err){
      return err;
    }
  }
  async manageGetApi(Api_url:any): Promise<Observable<any>> {
    return await (this._http.get(Api_url));
  }
  async getAllManager(apiReq:any):Promise<any> {
    try {
      return await lastValueFrom(this._http.post(`${this.endPoint}/ResolveAp/getAllManger`,apiReq))
    } 
    catch(err){
      return err;
    }
  }
  async getAllApprover(apiReq:any):Promise<any> {
    try {
      return await lastValueFrom(this._http.post(`${this.endPoint}/ResolveAp/getAllApprover`,apiReq))
    } 
    catch(err){
      return err;
    }
  }
  async searchUser(apiReq:any):Promise<any> {
    try {
      return await lastValueFrom(this._http.post(`${this.endPoint}/ResolveAp/searchUser`,apiReq))
    } 
    catch(err){
      return err;
    }
  }
  async updateEng(apiReq:any):Promise<any> {
    try {
      return await lastValueFrom(this._http.post(`${this.endPoint}/ResolveAp/updateEngineer`,apiReq))
    } 
    catch(err){
      return err;
    }
  }
  async deleteEng(apiReq:any):Promise<any> {
    try {
      return await lastValueFrom(this._http.post(`${this.endPoint}/ResolveAp/rejectEngineer`,apiReq))
    } 
    catch(err){
      return err;
    }
  }
  
  async getSubVendorDetails(apiReq:any):Promise<any> {
    try {
      return await lastValueFrom(this._http.post(`${this.endPoint}/ResolveAp/getSubVendorDetails`,apiReq))
    } 
    catch(err){
      return err;
    }
  }
  async getRequestType(apiReq:any):Promise<any> {
    try {
      return await lastValueFrom(this._http.post(`${this.endPoint}/ResolveAp/getAccessCode`, apiReq))
    } 
    catch(err){
      return err;
    }
  }
  async addSubVendor(apiReq:any):Promise<any> {
    try {
      return await lastValueFrom(this._http.post(`${this.endPoint}/ResolveAp/addSubVendor`,apiReq))
    } 
    catch(err){
      return err;
    }
  }
  async updateBulkEng(apiReq:any):Promise<any> {
    try {
      return await lastValueFrom(this._http.post(`${this.endPoint}/ResolveAp/approveBulkEngineers`,apiReq))
    } 
    catch(err){
      return err;
    }
  }
  async removeBulkEng(apiReq:any):Promise<any> {
    try {
      return await lastValueFrom(this._http.post(`${this.endPoint}/ResolveAp/rejectBulkEngineers`,apiReq))
    } 
    catch(err){
      return err;
    }
  }
  async getAllApproverList(apiReq:any):Promise<any> {
    try {
      return await lastValueFrom(this._http.get(`${this.endPoint}/ResolveAp/getVendorsByRegion/`+ apiReq.region))
    } 
    catch(err){
      return err;
    }
  }

  async getActivEngineers(apiReq:any):Promise<any> {
    try {
      return await lastValueFrom(this._http.post(`${this.endPoint}/ResolveAp/getFseActiveUserReport`,apiReq))
    } 
    catch(err){
      return err;
    }
  }
}
