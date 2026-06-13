// login.component.integration.spec.ts
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { LoginComponent } from './login.component';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from '../../core/service/auth/auth.service';
import { ErrorHandlerService } from '../../core/service/error-handler.service';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';
import { routes } from '../../app.routes';

describe('LoginComponent - Integration Tests', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authService: AuthService;
  let httpTestingController: HttpTestingController;
  let router: Router;
  let loginInput: DebugElement;
  let passwordInput: DebugElement;
  let submitButton: DebugElement;

  // token JWT valide pour les tests
  // Ce token a une expiration lointaine (9999999999)
  const validJwtToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ0ZXN0dXNlciIsImV4cCI6OTk5OTk5OTk5OSwiaWF0IjoxNzAwMDAwMDAwfQ.signature';


  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter(routes), // Utiliser les vraies routes
        AuthService,
        ErrorHandlerService
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService);
    httpTestingController = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    
    // Nettoyer le localStorage avant chaque test
    localStorage.clear();
    
    fixture.detectChanges();
    
    loginInput = fixture.debugElement.query(By.css('input[formControlName="login"]'));
    passwordInput = fixture.debugElement.query(By.css('input[formControlName="password"]'));
    submitButton = fixture.debugElement.query(By.css('button[type="submit"]'));
  });

  afterEach(() => {
    httpTestingController.verify();
    localStorage.clear();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  // ==================== TEST D'AUTHENTIFICATION COMPLET ====================
  it('should successfully authenticate, receive token, save it and redirect', fakeAsync(() => {
    // Espionner les méthodes
    const saveTokenSpy = jest.spyOn(authService, 'saveToken');
    const navigateSpy = jest.spyOn(router, 'navigate');
    
    // Remplir le formulaire
    component.loginForm.setValue({
      login: 'testuser',
      password: 'password123'
    });
    
    fixture.detectChanges();
    expect(component.loginForm.valid).toBe(true);
    
    // Soumettre
    component.onSubmit();
    expect(component.loading).toBe(true);
    
    // Vérifier la requête HTTP
    const req = httpTestingController.expectOne('/api/login');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      login: 'testuser',
      password: 'password123'
    });
    
    // Simuler une réponse avec token JWT valide
   
    req.flush({ accessToken: validJwtToken });
    
    tick();
    fixture.detectChanges();
    
    // Vérifications
    expect(saveTokenSpy).toHaveBeenCalledWith(validJwtToken);
    expect(navigateSpy).toHaveBeenCalled();
    expect(component.loading).toBe(false);
    expect(component.errorMessage).toBe('');
    
    // Vérifier que le token est dans localStorage
    expect(localStorage.getItem('auth_token')).toBe(validJwtToken);
  }));

  // ==================== TEST D'ERREUR 401 ====================
  it('should handle 401 Unauthorized error', fakeAsync(() => {
    component.loginForm.setValue({
      login: 'wronguser',
      password: 'wrongpass'
    });
    
    component.onSubmit();
    
    const req = httpTestingController.expectOne('/api/login');
    
    // Simuler une erreur 401
    req.flush(
      { message: 'Identifiants invalides' },
      { status: 401, statusText: 'Unauthorized' }
    );
    
    tick();
    fixture.detectChanges();
    
    expect(component.loading).toBe(false);
    expect(component.errorMessage).toBeTruthy();
    
    // Vérifier que le message d'erreur s'affiche
    const alertDiv = fixture.debugElement.query(By.css('.alert-danger'));
    expect(alertDiv).toBeTruthy();
  }));

  // ==================== TEST DE REDIRECTION APRÈS CONNEXION ====================
  it('should redirect to saved URL after login', fakeAsync(() => {
    // Sauvegarder une URL de redirection
    authService.setRedirectUrl('/students');
    const navigateSpy = jest.spyOn(router, 'navigate');
    
    component.loginForm.setValue({
      login: 'testuser',
      password: 'password123'
    });
    
    component.onSubmit();
    
    const req = httpTestingController.expectOne('/api/login');
    req.flush({ accessToken: 'valid-token' });
    
    tick();
    
    expect(navigateSpy).toHaveBeenCalledWith(['/students']);
  }));

  // ==================== TEST DE VALIDATION ====================
  it('should not submit if login has less than 3 characters', () => {
    component.loginForm.setValue({
      login: 'te',
      password: 'password123'
    });
    
    component.onSubmit();
    
    expect(component.submitted).toBe(true);
    expect(component.loading).toBe(false);
    httpTestingController.expectNone('/api/login');
  });

  it('should not submit if password has less than 4 characters', () => {
    component.loginForm.setValue({
      login: 'testuser',
      password: 'pas'
    });
    
    component.onSubmit();
    
    expect(component.submitted).toBe(true);
    expect(component.loading).toBe(false);
    httpTestingController.expectNone('/api/login');
  });

  // ==================== TEST DE REDIRECTION SI DÉJÀ CONNECTÉ ====================
  it('should redirect to /students if already authenticated on init', () => {
    // Sauvegarder un token valide
  
    localStorage.setItem('auth_token', validJwtToken);
    
    const navigateByUrlSpy = jest.spyOn(router, 'navigateByUrl');
    
    // Recréer le composant
    fixture.destroy();
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    
    // Forcer la détection des changements pour déclencher ngOnInit
     fixture.detectChanges();

    expect(navigateByUrlSpy).toHaveBeenCalledWith('/students');
  });

  // ==================== TESTS D'AFFICHAGE ====================
  it('should show loading text when loading is true', () => {
    component.loading = true;
    fixture.detectChanges();
    
    const buttonSpan = submitButton.nativeElement.querySelector('span');
    expect(buttonSpan.textContent).toContain('Connexion en cours...');
  });

  it('should disable submit button when loading is true', () => {
    component.loading = true;
    fixture.detectChanges();
    expect(submitButton.nativeElement.disabled).toBe(true);
  });

  it('should display error message when login fails', () => {
    component.errorMessage = 'Identifiants incorrects';
    fixture.detectChanges();
    
    const alertDiv = fixture.debugElement.query(By.css('.alert-danger'));
    expect(alertDiv).toBeTruthy();
    expect(alertDiv.nativeElement.textContent).toContain('Identifiants incorrects');
  });
});