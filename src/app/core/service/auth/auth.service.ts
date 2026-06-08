import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { UserService } from '../user/user.service';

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
    localStorage.setItem(this.TOKEN_KEY, token);
  }
  
  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }
  
  isAuthenticated(): boolean {
    const token = this.getToken();
    // Vérifier si le token existe et n'est pas expiré
    if (!token) return false;
    
    // Optionnel: Vérifier l'expiration du token
    if (this.isTokenExpired(token)) {
      this.logout();
      return false;
    }
    
    return true;
  }
  
  // Vérifier si le token est expiré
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