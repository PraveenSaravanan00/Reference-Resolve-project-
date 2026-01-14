import { Injectable } from '@angular/core';
import { ApiService } from '../core';
import { Observable } from 'rxjs';
import { MSN_APPROVE_URL, PORTAL_SERVICE } from '../core/constants/apiUrl.constants';

@Injectable({
  providedIn: 'root'
})
export class MsnApprovalService {

  constructor(private apiService: ApiService) { }

  getApproveReject(body: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${MSN_APPROVE_URL.MSN_VALIDATION}${MSN_APPROVE_URL.APPROVAL}${MSN_APPROVE_URL.UPDATE}`, body);
  }

  getMsnList(body: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${MSN_APPROVE_URL.MSN_VALIDATION}${MSN_APPROVE_URL.APPROVAL_REQUEST}${MSN_APPROVE_URL.FIND_ALL}`, body);
  }
}