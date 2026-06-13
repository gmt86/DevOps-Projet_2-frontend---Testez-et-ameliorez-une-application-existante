import { TestBed } from '@angular/core/testing';
import { AuthService } from '../core/service/auth/auth.service';
import { UserService } from '../core/service/user/user.service';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { provideRouter } from '@angular/router';

describe('AuthService - Integration Tests', () => {
  let authService: AuthService;
  let httpTestingController: HttpTestingController;
  let router: Router;

  // token JWT valide pour les tests
  // Ce token a une expiration lointaine (9999999999)
  const validJwtToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ0ZXN0dXNlciIsImV4cCI6OTk5OTk5OTk5OSwiaWF0IjoxNzAwMDAwMDAwfQ.signature';


  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        AuthService,
        UserService
      ]
    }).compileComponents();

    authService = TestBed.inject(AuthService);
    httpTestingController = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    localStorage.clear();
  });

  afterEach(() => {
    httpTestingController.verify();
    localStorage.clear();
  });

  it('should login and receive token', () => {
    const mockCredentials = { login: 'test', password: 'test1234' };
    const mockResponse = { accessToken: 'test-jwt-token' };
    
    authService.login(mockCredentials).subscribe(response => {
      expect(response).toEqual(mockResponse);
    });
    
    const req = httpTestingController.expectOne('/api/login');
    expect(req.request.method).toBe('POST');
    req.flush(mockResponse);
  });

 it('should save and retrieve token from localStorage', () => {
    // Utiliser un token JWT valide
    const token = validJwtToken;
    
    authService.saveToken(token);
    
    expect(localStorage.getItem('auth_token')).toBe(token);
    expect(authService.getToken()).toBe(token);
  });


  it('should detect valid token as authenticated', () => {
   
    localStorage.setItem('auth_token', validJwtToken);
    
    expect(authService.isAuthenticated()).toBe(true);
  });

  it('should logout and clear localStorage', () => {
    localStorage.setItem('auth_token', 'some-token');
    localStorage.setItem('redirect_url', '/students');
    
    const navigateSpy = jest.spyOn(router, 'navigate');
    authService.logout();
    
    expect(localStorage.getItem('auth_token')).toBeNull();
    expect(localStorage.getItem('redirect_url')).toBeNull();
    expect(navigateSpy).toHaveBeenCalledWith(['/login']);
  });


   it('should perform complete login flow with real HTTP', (done) => {
    const credentials = { login: 'testuser', password: 'password123' };
    const mockResponse = { accessToken: validJwtToken };
    
    authService.login(credentials).subscribe(response => {
      expect(response).toEqual(mockResponse);
      
      // Sauvegarder le token
      authService.saveToken(response.accessToken);
      expect(localStorage.getItem('auth_token')).toBe(validJwtToken);
      
      // Vérifier l'authentification
      expect(authService.isAuthenticated()).toBe(true);
      
      done();
    });
    
    const req = httpTestingController.expectOne('/api/login');
    expect(req.request.method).toBe('POST');
    req.flush(mockResponse);
  });

});