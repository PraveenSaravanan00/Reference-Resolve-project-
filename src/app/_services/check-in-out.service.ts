import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, Subject, lastValueFrom } from 'rxjs';
import { environment } from 'src/environments/environment';


@Injectable({
  providedIn: 'root'
})
export class CheckInOutService {
  endPoint = environment.apiUrl;
  private subject = new Subject<any>();

  constructor(private _http: HttpClient) { }


  /**
  * @param getFseImage
  * @returns api Response
 */
  async getFseImage(apiReq: any): Promise<any> {
    try {
      return await lastValueFrom(this._http.post(`${this.endPoint}/ResolveAp/fetchCheckinImage`, {},{ params: { fseId: apiReq.fseId } }))
    }
    catch (err) {
      return err;
    }
  }

  async getFsePhoto(apiReq: any): Promise<any> {
    try {
      return await lastValueFrom(this._http.get(`${this.endPoint}/ResolveAp/fseDetails`, { params: { fseId: apiReq.fseId } }))
    }
    catch (err) {
      return err;
    }
  }

  async getFeedbackReasons(): Promise<any> {
    try {
      return await lastValueFrom(this._http.get(`${this.endPoint}/ResolveAp/feedbackReasons`))
    }
    catch (err) {
      return err;
    }
  }

  /**
  * @param getNotifStatus
  * @returns api Response
 */
  async postAction(apiReq: any): Promise<any> {
    try {
      return await lastValueFrom(this._http.get(`${this.endPoint}/ResolveAp/customer/customerAction/` + apiReq.uuId + `/` + apiReq.fseId + `/` + apiReq.customerAction))
    }
    catch (err) {
      return err;
    }
  }

  /**
   * @param getNotifStatus
   * @returns api Response
  */
  async submitRating(apiReq: any): Promise<any> {
    try {
      return await lastValueFrom(this._http.post(`${this.endPoint}/ResolveAp/saveCustomerFeedback`, apiReq))
    }
    catch (err) {
      return err;
    }
  }

  async rejectStatus(apiReq : any): Promise<any>{
    try{
      return await lastValueFrom(this._http.post(`${this.endPoint}/ResolveAp/saveCustomerFeedback`, apiReq))
    }
    catch (err) {
      return err;
    }
  }

  async rejectSkip(apiReq : any): Promise<any>{
    try{
      return await lastValueFrom(this._http.post(`${this.endPoint}/ResolveAp/saveCustomerFeedback`, apiReq))
    }
    catch (err) {
      return err;
    }
  }

  async getStatusOf(apiReq:any):Promise<any>{
    try{
      return await lastValueFrom(this._http.get(`${this.endPoint}/ResolveAp/duplicateActionCheckIn/` + apiReq.uuId + `/` + apiReq.fseId))
    }
    catch (err) {
      return err;
    }
  }

  /**
 * @param getNotifStatus
 * @returns api Response
*/
  async rescheduleAction(apiReq: any): Promise<any> {
    try {
      return await lastValueFrom(this._http.get(`${this.endPoint}/ResolveAp/reschedule-confirmation/` + apiReq.uuId + `/` + apiReq.fseId + `/` + apiReq.customerAction))
    }
    catch (err) {
      return err;
    }
  }

    /**
   * @param getDetails
   * @returns api Response
  */
     async getDetails(apiReq:any):Promise<any> {
      try {
        return await lastValueFrom(this._http.post(`${this.endPoint}/ResolveAp/getReScheduleDate`,apiReq))
      } 
      catch(err){
        return err;
      }
    }

      /**
   * @param getFseLiveLoc
   * @returns api Response
  */
      async getFseLiveLoc(fseId: any):Promise<any> {
        try {
          return await lastValueFrom(this._http.get(`${this.endPoint}/ResolveAp/getFseLiveLoc?fseId=${fseId}`))
        } 
        catch(err){
          return err;
        }
      }

      async getTranslation(language:any):Promise<any>{
        try{
          return await lastValueFrom(this._http.get(`${this.endPoint}/ResolveAp/getLangTranslateMap?langCode=` + language))
        }
        catch (err) {
          return err;
        }
      }
}
