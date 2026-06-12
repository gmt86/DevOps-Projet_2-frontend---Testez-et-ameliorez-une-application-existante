import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../core/service/auth/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit {
  
  protected authService = inject(AuthService);
  
  // Utiliser un signal pour l'état d'authentification
  isAuthenticated = signal<boolean>(false);
  
  isDropdownOpen: boolean = false;

  ngOnInit() {
    // Vérifier l'état initial
    this.isAuthenticated.set(this.authService.isAuthenticated());
    
    // Optionnel : S'abonner aux changements si votre AuthService a un observable
    // this.authService.authState$.subscribe(state => {
    //   this.isAuthenticated.set(state);
    // });
  }

  openDropdown(): void {
    this.isDropdownOpen = true;
  }

  closeDropdown(): void {
    this.isDropdownOpen = false;
  }

  logout(): void {
    this.authService.logout();
    this.isAuthenticated.set(false); // Mettre à jour l'état local
  }
}