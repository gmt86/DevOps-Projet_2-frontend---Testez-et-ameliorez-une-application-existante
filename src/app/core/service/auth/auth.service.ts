import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { UserService } from '../user/user.service';
import { JwtPayload } from './jwt-payload';


@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private TOKEN_KEY = 'auth_token';
  private REDIRECT_URL_KEY = 'redirect_url';
  
  constructor(
    private userService: UserService,
    private router: Router
  ) {}
  
 
  
  login(credentials: { login: string; password: string }) {
    return this.userService.login(credentials);
  }
  
  saveToken(token: string): void {
    // Vérifier que le token est valide avant de le sauvegarder
    if (this.isValidToken(token)) {
      localStorage.setItem(this.TOKEN_KEY, token);
      console.log('Token valide sauvegardé');
    } else {
      console.error('Tentative de sauvegarde d\'un token invalide');
      // On sauvegarde quand même pour ne pas casser le flux existant 
      // Mais on log l'erreur
      localStorage.setItem(this.TOKEN_KEY, token);
    }
  }
  
  getToken(): string | null {
    const token = localStorage.getItem(this.TOKEN_KEY);
    
    //  Vérifier la validité à chaque récupération
    if (token && !this.isValidToken(token)) {
      console.warn('Token invalide détecté, suppression');
      this.logout();
      return null;
    }
    
    return token;
  }
  
  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;
    
    // Utilise isValidToken qui vérifie expiration ET structure
    return this.isValidToken(token);
  }
  
  // Vérification complète du token
  isValidToken(token: string): boolean {

    // 1. Vérifier que le token existe
    if (!token || typeof token !== 'string') {
      return false;
    }
    
    // 2. Vérifier le format JWT (3 parties)
    const parts = token.split('.');
    if (parts.length !== 3) {
      return false;
    }
    
    try {
      // 3. Décoder le payload
      const payload = this.decodeToken(token);
      if (!payload) {
        return false;
      }
      
      // 4. Vérifier l'expiration
      const now = Math.floor(Date.now() / 1000);
      if (payload.exp <= now) {
        console.warn('Token expiré');
        return false;
      }
      
      return true;
      
    } catch (error) {
      console.error('Erreur de vérification token:', error);
      return false;
    }
  }
  
  // Décoder le token
  private decodeToken(token: string): JwtPayload | null {
    try {
      const payload = token.split('.')[1];
      const decoded = atob(payload);
      return JSON.parse(decoded);
    } catch (error) {
      console.error('Erreur de décodage JWT:', error);
      return null;
    }
  }
  
  // Obtenir les informations du token
  getTokenInfo(): JwtPayload | null {
    const token = this.getToken();
    if (!token) return null;
    return this.decodeToken(token);
  }
  
  // Obtenir le username
  getUsername(): string | null {
    const info = this.getTokenInfo();
    return info?.sub || null;
  }
  
  //  Obtenir les rôles
  // getRoles(): string[] {
  //   const info = this.getTokenInfo();
  //   if (!info?.authorities) return [];
  //   return info.authorities.split(',');
  // }
  
  // Vérifier un rôle spécifique
  // hasRole(role: string): boolean {
  //   const roles = this.getRoles();
  //   return roles.includes(role);
  // }
  
  //  Temps restant avant expiration (en secondes)
  getTokenRemainingTime(): number {
    const token = this.getToken();
    if (!token) return 0;
    
    try {
      const payload = this.decodeToken(token);
      if (!payload?.exp) return 0;
      
      const now = Math.floor(Date.now() / 1000);
      const remaining = payload.exp - now;
      return remaining > 0 ? remaining : 0;
    } catch {
      return 0;
    }
  }
  
  // verrifie si le token est expiré
  private isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expiry = payload.exp;
      const now = Math.floor(Date.now() / 1000);
      return now > expiry;
    } catch {
      return true;
    }
  }
  
    
  setRedirectUrl(url: string): void {
    localStorage.setItem(this.REDIRECT_URL_KEY, url);
  }
  
  getRedirectUrl(): string {
    return localStorage.getItem(this.REDIRECT_URL_KEY) || '/students';
  }
  
  clearRedirectUrl(): void {
    localStorage.removeItem(this.REDIRECT_URL_KEY);
  }
  
  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    this.clearRedirectUrl();
    this.router.navigate(['/login']);
  }
}