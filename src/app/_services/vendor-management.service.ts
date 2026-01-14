import { Injectable } from '@angular/core';
import { ApiService } from '../core';
import { Observable } from 'rxjs';
import { VENDOR_MANAGEMENT_URL, PORTAL_SERVICE } from '../core/constants/apiUrl.constants';

@Injectable({
  providedIn: 'root'
})
export class VendorManagementService {

  constructor(private apiService: ApiService) { }

  // getApproveReject(body: any): Observable<any[]> {
  //   return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${VENDOR_MANAGEMENT_URL.MSN_VALIDATION}${VENDOR_MANAGEMENT_URL.APPROVAL}${VENDOR_MANAGEMENT_URL.UPDATE}`, body);
  // }

  // getMsnList(body: any): Observable<any[]> {
  //   return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${VENDOR_MANAGEMENT_URL.MSN_VALIDATION}${VENDOR_MANAGEMENT_URL.APPROVAL_REQUEST}${VENDOR_MANAGEMENT_URL.FIND_ALL}`, body);
  // }

}
