import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

    intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        const currentUser = sessionStorage.getItem('token');
        const language = localStorage.getItem('selectedLanguage');
        const isLoggedIn = currentUser;
        const isApiUrl = request.url.startsWith(environment.apiUrl);
        if (isLoggedIn && isApiUrl) {
            request = request.clone({
              setHeaders: {
                Authorization: `${currentUser}`,
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Expose-Headers': 'Content-Length',
                'Accept-Language': `${language}`
              }
            });
        } else {
          request = request.clone({
            setHeaders: {
              'Accept-Language': `${language}`
            }
          });
        }
        return next.handle(request);
    }    
}