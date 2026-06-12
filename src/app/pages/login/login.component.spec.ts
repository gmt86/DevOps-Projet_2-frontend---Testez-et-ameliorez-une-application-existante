import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoginComponent } from './login.component';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../core/service/auth/auth.service';
import { ErrorHandlerService } from '../../core/service/error-handler.service';
import { Router } from '@angular/router';
import { of } from 'rxjs';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authServiceMock: jest.Mocked<AuthService>;
  let errorHandlerMock: jest.Mocked<ErrorHandlerService>;
  let routerMock: jest.Mocked<Router>;

  beforeEach(async () => {
    // Création des mocks Jest
    authServiceMock = {
      isAuthenticated: jest.fn(),
      login: jest.fn(),
      saveToken: jest.fn(),
      getRedirectUrl: jest.fn(),
      clearRedirectUrl: jest.fn()
    } as any;

    errorHandlerMock = {
      getErrorMessage: jest.fn(),
      logError: jest.fn()
    } as any;

    routerMock = {
      navigate: jest.fn(),
      navigateByUrl: jest.fn()
    } as any;

    await TestBed.configureTestingModule({
      imports: [LoginComponent, ReactiveFormsModule],
      providers: [
        FormBuilder,
        { provide: AuthService, useValue: authServiceMock },
        { provide: ErrorHandlerService, useValue: errorHandlerMock },
        { provide: Router, useValue: routerMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    
    // Configuration des valeurs par défaut des mocks
    authServiceMock.isAuthenticated.mockReturnValue(false);
    authServiceMock.getRedirectUrl.mockReturnValue('/students');
    
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

// Test de l'initialisation du formulaire
it('should initialize form with empty values', () => {
  expect(component.loginForm.get('login')?.value).toBe('');
  expect(component.loginForm.get('password')?.value).toBe('');
});

// Test des validateurs du formulaire
it('should have required validators on login and password', () => {
  const loginControl = component.loginForm.get('login');
  const passwordControl = component.loginForm.get('password');
  
  loginControl?.setValue('');
  passwordControl?.setValue('');
  
  expect(loginControl?.hasError('required')).toBe(true);
  expect(passwordControl?.hasError('required')).toBe(true);
});

// Test des validations de longueur minimale
it('should have minLength validators', () => {
  const loginControl = component.loginForm.get('login');
  const passwordControl = component.loginForm.get('password');
  
  loginControl?.setValue('ab');
  passwordControl?.setValue('123');
  
  expect(loginControl?.hasError('minlength')).toBe(true);
  expect(passwordControl?.hasError('minlength')).toBe(true);
});

// Test de redirection si déjà authentifié
it('should redirect to students if already authenticated during init', () => {
  authServiceMock.isAuthenticated.mockReturnValue(true);
  
  component.ngOnInit();
  
  expect(routerMock.navigateByUrl).toHaveBeenCalledWith('/students');
});

// Test de ne pas rediriger si non authentifié
it('should not redirect if not authenticated during init', () => {
  authServiceMock.isAuthenticated.mockReturnValue(false);
  
  component.ngOnInit();
  
  expect(routerMock.navigateByUrl).not.toHaveBeenCalled();
});

// Test de soumission avec formulaire invalide
it('should not submit if form is invalid', () => {
  component.loginForm.setValue({ login: '', password: '' });
  
  component.onSubmit();
  
  expect(authServiceMock.login).not.toHaveBeenCalled();
  expect(component.loading).toBe(false);
});

// Test de soumission réussie
it('should handle successful login', () => {
  const mockToken = 'test-token-123';
  const mockResponse = { accessToken: mockToken };
  
  authServiceMock.login.mockReturnValue(of(mockResponse));
  
  component.loginForm.setValue({ login: 'testuser', password: 'test123' });
  component.onSubmit();
  
  expect(authServiceMock.login).toHaveBeenCalledWith({
    login: 'testuser',
    password: 'test123'
  });
  expect(authServiceMock.saveToken).toHaveBeenCalledWith(mockToken);
  expect(routerMock.navigate).toHaveBeenCalledWith(['/students']);
  expect(component.loading).toBe(false);
});

// Test de gestion d'erreur de connexion
it('should handle login error', () => {
  const mockError = { message: 'Invalid credentials' };
  const mockErrorMessage = 'Login ou mot de passe incorrect';
  
  authServiceMock.login.mockReturnValue(of(mockError)); // Simuler une erreur
  errorHandlerMock.getErrorMessage.mockReturnValue(mockErrorMessage);
  
  // Pour simuler une erreur avec Jest, il faut utiliser throwError
  const { throwError } = require('rxjs');
  authServiceMock.login.mockReturnValue(throwError(() => mockError));
  
  component.loginForm.setValue({ login: 'testuser', password: 'wrongpass' });
  component.onSubmit();
  
  expect(errorHandlerMock.getErrorMessage).toHaveBeenCalledWith(mockError);
  expect(errorHandlerMock.logError).toHaveBeenCalledWith(mockError, 'LoginComponent');
  expect(component.errorMessage).toBe(mockErrorMessage);
  expect(component.loading).toBe(false);
});

// Test de l'affichage du message d'erreur
it('should display error message when login fails', () => {
  const mockError = new Error('Network error');
  const { throwError } = require('rxjs');
  
  authServiceMock.login.mockReturnValue(throwError(() => mockError));
  errorHandlerMock.getErrorMessage.mockReturnValue('Erreur réseau');
  
  component.loginForm.setValue({ login: 'testuser', password: 'test123' });
  component.onSubmit();
  
  expect(component.errorMessage).toBe('Erreur réseau');
});


});