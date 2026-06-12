import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  
  // Récupérer le token
  const token = authService.getToken();
  
  // Cloner la requête et ajouter le token si présent
  let authReq = req;
  if (token) {
    authReq = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${token}`)
    });
  }
  
  // Passer la requête et gérer les erreurs 401
  return next(authReq).pipe(
    catchError((error: any) => {
      if (error.status === 401) {
        // Token invalide ou expiré
        authService.logout();
      }
      return throwError(() => error);
    })
  );
};