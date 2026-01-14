import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { environment } from 'src/environments/environment';
import { PORTAL_SERVICE, REPORT_API_URL } from 'src/app/core/constants/apiUrl.constants';

@Injectable({
  providedIn: 'root'
})
export class SbomReportService {
  endPoint = environment.apiUrl;

  constructor(private _http: HttpClient) { }

  async getSBOMReport(apiReq: any): Promise<any> {
    try {
      return await lastValueFrom(this._http.post(`${this.endPoint}${PORTAL_SERVICE.RESOLVE_SERVICE}${REPORT_API_URL.SBOM_REPORT}`, apiReq))
    }
    catch (err) {
      return err;
    }
  }

}
