import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';
import { UserService } from '../user/user.service';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';

describe('AuthService - Unit Tests', () => {
  let authService: AuthService;
  let userServiceMock: any;
  let routerMock: any;

  const validJwtToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ0ZXN0dXNlciIsImV4cCI6NDEwMjQ0NDgwMCwiaWF0IjoxNzAwMDAwMDAwfQ.signature';
  const expiredJwtToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ0ZXN0dXNlciIsImV4cCI6MTcwMDAwMDAwMCwiaWF0IjoxNzAwMDAwMDAwfQ.signature';
  const invalidFormatToken = 'invalid.token.format';

  beforeEach(() => {
    userServiceMock = {
      login: jest.fn()
    };
    
    routerMock = {
      navigate: jest.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        { provide: UserService, useValue: userServiceMock },
        { provide: Router, useValue: routerMock }
      ]
    });

    authService = TestBed.inject(AuthService);
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  
  
  describe('isValidToken', () => {
    it('should return false for null or undefined token', () => {
      expect(authService.isValidToken(null as any)).toBe(false);
      expect(authService.isValidToken(undefined as any)).toBe(false);
    });

    it('should return false for non-string token', () => {
      expect(authService.isValidToken(123 as any)).toBe(false);
    });

    it('should return false for token without 3 parts', () => {
      expect(authService.isValidToken('invalid')).toBe(false);
      expect(authService.isValidToken('two.parts')).toBe(false);
    });

    it('should return false for token with invalid payload', () => {
      const invalidPayloadToken = 'header.invalid-payload.signature';
      expect(authService.isValidToken(invalidPayloadToken)).toBe(false);
    });

    it('should return true for valid token', () => {
      expect(authService.isValidToken(validJwtToken)).toBe(true);
    });

    it('should return false for expired token', () => {
      expect(authService.isValidToken(expiredJwtToken)).toBe(false);
    });
  });

  

  describe('decodeToken', () => {
    it('should decode valid token correctly', () => {
      const decoded = (authService as any).decodeToken(validJwtToken);
      expect(decoded).toBeTruthy();
      expect(decoded.sub).toBe('testuser');
      expect(decoded.exp).toBe(4102444800);
    });

    it('should return null for invalid token', () => {
      const decoded = (authService as any).decodeToken('invalid');
      expect(decoded).toBeNull();
    });
  });

 

  describe('saveToken', () => {
    it('should save valid token to localStorage', () => {
      authService.saveToken(validJwtToken);
      expect(localStorage.getItem('auth_token')).toBe(validJwtToken);
    });

    it('should log error when saving invalid token', () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      authService.saveToken('invalid');
      expect(consoleErrorSpy).toHaveBeenCalledWith('Tentative de sauvegarde d\'un token invalide');
      expect(localStorage.getItem('auth_token')).toBe('invalid');
    });
  });

  

  describe('getToken', () => {
    it('should return token from localStorage if valid', () => {
      localStorage.setItem('auth_token', validJwtToken);
      expect(authService.getToken()).toBe(validJwtToken);
    });

    it('should return null and logout if token is invalid', () => {
      const logoutSpy = jest.spyOn(authService, 'logout');
      localStorage.setItem('auth_token', expiredJwtToken);
      
      expect(authService.getToken()).toBeNull();
      expect(logoutSpy).toHaveBeenCalled();
    });
  });

  

  describe('isAuthenticated', () => {
    it('should return false if no token', () => {
      expect(authService.isAuthenticated()).toBe(false);
    });

    it('should return true if valid token exists', () => {
      localStorage.setItem('auth_token', validJwtToken);
      expect(authService.isAuthenticated()).toBe(true);
    });

    it('should return false if token is expired', () => {
      localStorage.setItem('auth_token', expiredJwtToken);
      expect(authService.isAuthenticated()).toBe(false);
    });
  });

  

  describe('login', () => {
    it('should call userService.login with credentials', () => {
      const credentials = { login: 'testuser', password: 'password123' };
      const mockResponse = { accessToken: validJwtToken };
      userServiceMock.login.mockReturnValue(of(mockResponse));
      
      authService.login(credentials).subscribe(response => {
        expect(response).toEqual(mockResponse);
      });
      
      expect(userServiceMock.login).toHaveBeenCalledWith(credentials);
    });
  });

  

  describe('redirect URL management', () => {
    it('should set redirect URL', () => {
      authService.setRedirectUrl('/students/create');
      expect(localStorage.getItem('redirect_url')).toBe('/students/create');
    });

    it('should get redirect URL with default value', () => {
      expect(authService.getRedirectUrl()).toBe('/students');
      
      authService.setRedirectUrl('/students/create');
      expect(authService.getRedirectUrl()).toBe('/students/create');
    });

    it('should clear redirect URL', () => {
      authService.setRedirectUrl('/students/create');
      authService.clearRedirectUrl();
      expect(localStorage.getItem('redirect_url')).toBeNull();
    });
  });

  

  describe('logout', () => {
    it('should clear localStorage and redirect to login', () => {
      localStorage.setItem('auth_token', validJwtToken);
      localStorage.setItem('redirect_url', '/students');
      
      authService.logout();
      
      expect(localStorage.getItem('auth_token')).toBeNull();
      expect(localStorage.getItem('redirect_url')).toBeNull();
      expect(routerMock.navigate).toHaveBeenCalledWith(['/login']);
    });
  });

  

  describe('getTokenInfo', () => {
    it('should return token info for valid token', () => {
      localStorage.setItem('auth_token', validJwtToken);
      const info = authService.getTokenInfo();
      expect(info).toBeTruthy();
      expect(info?.sub).toBe('testuser');
    });

    it('should return null if no token', () => {
      expect(authService.getTokenInfo()).toBeNull();
    });
  });

  describe('getUsername', () => {
    it('should return username from token', () => {
      localStorage.setItem('auth_token', validJwtToken);
      expect(authService.getUsername()).toBe('testuser');
    });

    it('should return null if no token', () => {
      expect(authService.getUsername()).toBeNull();
    });
  });

  describe('getTokenRemainingTime', () => {
    it('should return remaining time in seconds', () => {
      localStorage.setItem('auth_token', validJwtToken);
      const remainingTime = authService.getTokenRemainingTime();
      expect(remainingTime).toBeGreaterThan(0);
    });

    it('should return 0 if no token', () => {
      expect(authService.getTokenRemainingTime()).toBe(0);
    });
  });
});