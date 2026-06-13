// integration/auth-flow.integration.spec.ts
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { LoginComponent } from '../pages/login/login.component';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from '../core/service/auth/auth.service';
import { By } from '@angular/platform-browser';
import { Component } from '@angular/core';

// Créer un composant factice pour la route 'students'
@Component({
  selector: 'app-students-mock',
  template: '<div>Students List Mock</div>',
  standalone: true
})
class MockStudentsComponent {}

describe('Auth Flow ', () => {
  let authService: AuthService;
  let httpTestingController: HttpTestingController;
  let fixture: any;
  let component: any;

  const validJwtToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ0ZXN0dXNlciIsImV4cCI6NDEwMjQ0NDgwMCwiaWF0IjoxNzAwMDAwMDAwfQ.signature';

  // Définir les routes pour le test
  const mockRoutes = [
    { path: 'login', component: LoginComponent },
    { path: 'students', component: MockStudentsComponent },
    { path: '', redirectTo: 'students', pathMatch: 'full' }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginComponent, MockStudentsComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter(mockRoutes), 
        AuthService
      ]
    }).compileComponents();

    authService = TestBed.inject(AuthService);
    httpTestingController = TestBed.inject(HttpTestingController);
    localStorage.clear();
  });

  afterEach(() => {
    httpTestingController.verify();
    localStorage.clear();
    if (fixture) {
      fixture.destroy();
    }
  });

  it('Step 1: User fills login form', () => {
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    
    const loginInput = fixture.debugElement.query(By.css('input[formControlName="login"]'));
    const passwordInput = fixture.debugElement.query(By.css('input[formControlName="password"]'));
    
    loginInput.nativeElement.value = 'stepuser';
    loginInput.nativeElement.dispatchEvent(new Event('input'));
    passwordInput.nativeElement.value = 'steppass';
    passwordInput.nativeElement.dispatchEvent(new Event('input'));
    
    fixture.detectChanges();
    
    expect(component.loginForm.get('login')?.value).toBe('stepuser');
    expect(component.loginForm.get('password')?.value).toBe('steppass');
  });

  
  it('Step 2: Submit valid form', fakeAsync(() => {
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    
    // Remplir le formulaire avec des valeurs valides
    component.loginForm.setValue({
      login: 'testuser',
      password: 'password123'
    });
    
    // Vérifier que le formulaire est valide
    expect(component.loginForm.valid).toBe(true);
    
    // Soumettre
    component.onSubmit();
    
    // Vérifier l'état pendant le chargement
    expect(component.loading).toBe(true);
    expect(component.submitted).toBe(true);
    
    // Intercepter la requête HTTP
    const req = httpTestingController.expectOne('/api/login');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      login: 'testuser',
      password: 'password123'
    });
    
    // Simuler la réponse
    req.flush({ accessToken: validJwtToken });
    
    // Attendre que l'observable se résolve
    tick();
    fixture.detectChanges();
    
    // Vérifications post-soumission
    expect(component.loading).toBe(false);
    expect(component.errorMessage).toBe('');
  }));

 
  it('Step 3: Token is saved to localStorage', fakeAsync(() => {
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    
    // Remplir et soumettre
    component.loginForm.setValue({
      login: 'testuser',
      password: 'password123'
    });
    
    component.onSubmit();
    
    const req = httpTestingController.expectOne('/api/login');
    req.flush({ accessToken: validJwtToken });
    
    tick();
    fixture.detectChanges();
    
    // Vérifier que le token est sauvegardé
    expect(localStorage.getItem('auth_token')).toBe(validJwtToken);
    
    // Vérifier aussi via le service
    expect(authService.getToken()).toBe(validJwtToken);
    expect(authService.isAuthenticated()).toBe(true);
  }));

  
  it('Step 4: User is redirected after login', fakeAsync(() => {
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    
    // Espionner la méthode navigate du router
    const router = TestBed.inject(Router);
    const navigateSpy = jest.spyOn(router, 'navigate');
    
    // Remplir et soumettre
    component.loginForm.setValue({
      login: 'testuser',
      password: 'password123'
    });
    
    component.onSubmit();
    
    const req = httpTestingController.expectOne('/api/login');
    req.flush({ accessToken: validJwtToken });
    
    tick();
    fixture.detectChanges();
    
    // Vérifier la redirection
    expect(navigateSpy).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/students']);
  }));

  
});