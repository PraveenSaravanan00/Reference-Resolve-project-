import { Injectable } from '@angular/core';
import { HttpHeaders, HttpClient, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, Subject } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  headerGet: any = {};
  headerPost: any = {};
  getHeaders: any = { 'Content-Type': 'application/json' }
  
  constructor(private http: HttpClient) { }
  
  formatErrors(error: HttpErrorResponse) {
    return throwError(() => error);
  }

  headers: HttpHeaders = new HttpHeaders();
  
  async getAPI(url: string): Promise<Observable<any>> {
		let uri = `${environment.apiUrl}${url}`;
    return await (this.http.get(uri));
  }
  
  async postAPI(url: string, data: any): Promise<Observable<any>> {
	let uri = `${environment.apiUrl}${url}`;
    return await (this.http.post(uri, data));
  }
  
  getRequestImg(url: string, customHeaders: Object = {}, params: any = {}, customListeners: Object = {}): Observable<any> {
	this.headerGet = { headers: { ...customHeaders }, params, ...customListeners }
	return this.http.get(url, this.headerGet).pipe(catchError(this.formatErrors));
  }
  
  getRequest(url: string, customHeaders: Object = {}, params: any = {}, customListeners: Object = {}): Observable<any> {
	let uri = `${environment.apiUrl}${url}`;
	this.headerGet = { headers: { ...customHeaders }, params, ...customListeners }
	return this.http.get(uri, this.headerGet).pipe(catchError(this.formatErrors));
  }

  postRequest(url: string, body: Object = {}, customHeaders: Object = {}, customListeners: Object = {}, params: object = {}): Observable<any> {
	let uri = `${environment.apiUrl}${url}`;
	this.headerPost = { headers: { ...this.getHeaders, ...customHeaders }, params, ...customListeners }
	return this.http.post(uri, JSON.stringify(body), this.headerPost).pipe(catchError(this.formatErrors));
  }

  uploadPostRequest(url: string, body: Object = {}, customHeaders: Object = {}, customListeners: Object = {}, params: object = {}): Observable<any> {
    let uri = `${environment.apiUrl}${url}`;
    return this.http.post(uri, body).pipe(catchError(this.formatErrors));
  }

  deleteRequest(url: string, customHeaders: Object = {}, params: Object = {}, customListeners: Object = {}): Observable<any> {
	let uri = `${environment.apiUrl}${url}`;
	this.headerGet = { headers: { ...customHeaders }, params, ...customListeners }
	return this.http.delete(uri, this.headerGet).pipe(catchError(this.formatErrors));
  }
}
