import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http';
import { EMPTY, Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AuthService } from './auth.service';
import { ERROR } from './constants/messages';
import { Router } from '@angular/router';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  errors = new Map([
    [504, ERROR['ERROR_504']],
    [500, ERROR['ERROR_500']],
    [404, ERROR['ERROR_404']],
    [502, ERROR['ERROR_502']],
    [503, ERROR['ERROR_503']],
    [400, ERROR['ERROR_400']],
    [409, ERROR['ERROR_409']],
    [502, ERROR['ERROR_502']],
    [0, ERROR['ERROR_0']]
  ])

  constructor(private authService: AuthService, private router: Router) { }

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

    return next.handle(request).pipe(catchError(err => {
      if (err.status === 401) {
        this.authService.logout();
        this.router.navigate(['/login']);
        return EMPTY;
      } else {
        // if (err.status === 504 || err.status === 503 || err.status === 500 || err.status === 500) {
        //   return throwError(() => ({ message: this.errors.get(err.status), status: err.status }));
        // }
        // if (err.error && typeof err.error === 'string' && !err.error.includes('<!doctype html>')) {
        //   return throwError(() => ({ message: err.error, status: err.status }));
        // } else {
        //   if(err?.error?.status === 409){
        //     return throwError(() => err.error);
        //   } else{
        //   	let msg = err.error?.message ?? err.error?.errorMessage;
        //   	const message = msg ?? this.errors.get(err.status) ?? `System Unavailable: ${err.status}`;
        //   	return throwError(() => ({ message, status: err.status }));
        //   }

        // }
        return throwError(() => err)
      }
    }))
  }
}
