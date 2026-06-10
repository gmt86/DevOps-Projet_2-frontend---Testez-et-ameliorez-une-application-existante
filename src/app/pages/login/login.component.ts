import { Component , DestroyRef, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../shared/material.module';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Login } from '../../core/models/Login';
import { AuthService } from '../../core/service/auth/auth.service';
import { ErrorHandlerService } from '../../core/service/error-handler.service';
import { Router } from '@angular/router';
import { LoginResponse } from '../../core/models/login-response';

@Component({
  selector: 'app-login',
  imports: [CommonModule, MaterialModule],
  templateUrl: './login.component.html',
  standalone: true,
  styleUrl: './login.component.scss'

})
export class LoginComponent implements OnInit {

  private authService = inject(AuthService);
  private errorHandler = inject(ErrorHandlerService); 
  private formBuilder = inject(FormBuilder);
  private destroyRef = inject(DestroyRef);
  private router = inject(Router);

  loginForm: FormGroup = new FormGroup({});
  submitted: boolean = false;
  loading: boolean = false; 
  errorMessage: string = '';

   ngOnInit() {
    this.initForm();
    this.checkAlreadyLoggedIn();
  }
  
  private initForm(): void {
    this.loginForm = this.formBuilder.group({        
      login: ['', [Validators.required, Validators.minLength(3)]],
      password: ['', [Validators.required, Validators.minLength(4)]]
    });
  }

  private checkAlreadyLoggedIn(): void {
    // Si déjà connecté, rediriger vers la page des étudiants
    if (this.authService.isAuthenticated()) {
      this.router.navigateByUrl('/students');
    }
  }


  get form() {
    return this.loginForm.controls;
  }

  onSubmit(): void {
    this.submitted = true;
     this.errorMessage = '';

    if (this.loginForm.invalid) {
      return;
    }
  

   const loginUser: Login = {      
      login: this.loginForm.get('login')?.value,
      password: this.loginForm.get('password')?.value
    };
    
    this.loading = true;
    
    this.authService.login(loginUser)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response: any) => {
                
        const token = response.accessToken;
        this.handleLoginSuccess(token);
       
        },
        error: (error) => {
          this.handleLoginError(error);
        }
      });
  }
    
    private handleLoginSuccess(token: string): void {
    console.log('Connexion réussie');
    this.authService.saveToken(token);
    this.loading = false;
    
    // Redirection vers la page précédente ou page par défaut
    const redirectUrl = this.authService.getRedirectUrl();
    this.authService.clearRedirectUrl();
    this.router.navigate([redirectUrl]);
    
    }
    
  private handleLoginError(error: any): void {
    this.loading = false;
    this.errorMessage = this.errorHandler.getErrorMessage(error);
    this.errorHandler.logError(error, 'LoginComponent');
       
  }
}