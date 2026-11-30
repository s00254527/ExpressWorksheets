import {inject} from '@angular/core';
import { Router } from '@angular/router';
import { AuthCustomService } from '../auth/auth-custom.service';
import { HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment.development';

export const AuthInterceptor: HttpInterceptorFn =(req,next) =>{
    const router  = inject(Router);
    const authService = inject(AuthCustomService);

    const apiUri = `http://localhost:3000/api/v1`;
    const jwt = authService.token;

    const authRequest = req.url.startsWith(apiUri) && jwt
    ? req.clone({setHeaders:{Authorization:`Bearer ${jwt}`}})
    :req

    return next(authRequest).pipe(
        catchError((err) =>{
            console.log('Request failed'+err.status);

            //handle missing or invalid JWT (401)
            if(err.status === 401){
                authService.logout();//clear any stored tokens
                router.navigate(['/login']);//redirect to the login page
            }
            return throwError(()=> err);
        })
    )
}