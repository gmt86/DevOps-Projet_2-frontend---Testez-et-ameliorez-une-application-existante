// src/app/core/service/auth/auth.interceptor.spec.ts
import { TestBed } from '@angular/core/testing';
import { HttpInterceptorFn, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

describe('AuthInterceptor', () => {
  let httpClient: HttpClient;
  let httpTestingController: HttpTestingController;
  let authServiceMock: any;
  let routerMock: any;

  beforeEach(() => {
    authServiceMock = {
      getToken: jest.fn(),
      logout: jest.fn()
    };
    
    routerMock = {
      navigate: jest.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: authServiceMock },
        { provide: Router, useValue: routerMock }
      ]
    });

    httpClient = TestBed.inject(HttpClient);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should add Authorization header when token exists', () => {
    const mockToken = 'valid-token';
    authServiceMock.getToken.mockReturnValue(mockToken);
    
    httpClient.get('/api/test').subscribe();
    
    const req = httpTestingController.expectOne('/api/test');
    expect(req.request.headers.get('Authorization')).toBe(`Bearer ${mockToken}`);
  });

  it('should not add Authorization header when token does not exist', () => {
    authServiceMock.getToken.mockReturnValue(null);
    
    httpClient.get('/api/test').subscribe();
    
    const req = httpTestingController.expectOne('/api/test');
    expect(req.request.headers.has('Authorization')).toBe(false);
  });

  it('should call logout on 401 error', () => {
    authServiceMock.getToken.mockReturnValue('some-token');
    
    httpClient.get('/api/test').subscribe({
      error: () => {}
    });
    
    const req = httpTestingController.expectOne('/api/test');
    req.flush('Unauthorized', { status: 401, statusText: 'Unauthorized' });
    
    expect(authServiceMock.logout).toHaveBeenCalled();
  });

  it('should not call logout on other errors (200, 404, 500)', () => {
    authServiceMock.getToken.mockReturnValue('some-token');
    
    httpClient.get('/api/test').subscribe();
    
    const req = httpTestingController.expectOne('/api/test');
    req.flush('Not Found', { status: 404, statusText: 'Not Found' });
    
    expect(authServiceMock.logout).not.toHaveBeenCalled();
  });
});