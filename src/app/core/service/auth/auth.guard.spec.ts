import { TestBed } from '@angular/core/testing';
import { AuthGuard } from './auth.guard';
import { AuthService } from './auth.service';
import { Router } from '@angular/router';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';

describe('AuthGuard', () => {
  let authGuard: AuthGuard;
  let authServiceMock: any;
  let routerMock: any;

  beforeEach(() => {
    authServiceMock = {
      isAuthenticated: jest.fn(),
      setRedirectUrl: jest.fn()
    };
    
    routerMock = {
      navigate: jest.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        AuthGuard,
        { provide: AuthService, useValue: authServiceMock },
        { provide: Router, useValue: routerMock }
      ]
    });

    authGuard = TestBed.inject(AuthGuard);
  });

  it('should be created', () => {
    expect(authGuard).toBeTruthy();
  });

  it('should allow access if user is authenticated', () => {
    authServiceMock.isAuthenticated.mockReturnValue(true);
    
    const result = authGuard.canActivate({} as ActivatedRouteSnapshot, { url: '/students' } as RouterStateSnapshot);
    
    expect(result).toBe(true);
    expect(authServiceMock.setRedirectUrl).not.toHaveBeenCalled();
    expect(routerMock.navigate).not.toHaveBeenCalled();
  });

  it('should redirect to login if user is not authenticated', () => {
    authServiceMock.isAuthenticated.mockReturnValue(false);
    
    const result = authGuard.canActivate({} as ActivatedRouteSnapshot, { url: '/students/create' } as RouterStateSnapshot);
    
    expect(result).toBe(false);
    expect(authServiceMock.setRedirectUrl).toHaveBeenCalledWith('/students/create');
    expect(routerMock.navigate).toHaveBeenCalledWith(['/login']);
  });
});