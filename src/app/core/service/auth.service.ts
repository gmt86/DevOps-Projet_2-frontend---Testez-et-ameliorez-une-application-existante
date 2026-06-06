import { Injectable } from '@angular/core';
import { UserService } from './user.service';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private TOKEN_KEY = 'auth_token';
  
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
    //ici peut ajouter une vérification de validité du token si nécessaire
    return !!token;
  }
  
  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    this.router.navigate(['']);
  }
  
  getRedirectUrl(): string {
    return localStorage.getItem('redirect_url') || 'register';
  }
}