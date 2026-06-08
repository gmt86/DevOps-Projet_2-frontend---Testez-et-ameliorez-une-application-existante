import { Injectable, inject } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../../service/auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  private authService = inject(AuthService);
  private router = inject(Router);

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean {
    const isAuthenticated = this.authService.isAuthenticated();
    
    if (isAuthenticated) {
      // Si l'utilisateur est authentifié, autoriser l'accès
      return true;
    }
    
    // Sauvegarder l'URL demandée pour rediriger après connexion
    this.authService.setRedirectUrl(state.url);
    
    // Rediriger vers la page de login
    this.router.navigate(['/login']);
    return false;
  }
}