// src/app/core/service/user/user.service.spec.ts
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { UserService } from './user.service';
import { Register } from '../../models/Register';
import { Login } from '../../models/Login';
import { LoginResponse } from '../../models/login-response';

describe('UserService', () => {
  let service: UserService;
  let httpTestingController: HttpTestingController;

  const mockRegisterData: Register = {
    firstName: 'John',
    lastName: 'Doe',
    login: 'johndoe',
    password: 'password123'
  };

  const mockLoginData: Login = {
    login: 'johndoe',
    password: 'password123'
  };

  const mockLoginResponse: LoginResponse = {
    accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJqb2huZG9lIiwiZXhwIjo5OTk5OTk5OTk5fQ.signature'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        UserService
      ]
    });
    service = TestBed.inject(UserService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  

  describe('register', () => {
    it('should send POST request to /api/register with user data', (done) => {
      const mockResponse = { message: 'User registered successfully' };
      
      service.register(mockRegisterData).subscribe(response => {
        expect(response).toEqual(mockResponse);
        done();
      });

      const req = httpTestingController.expectOne('/api/register');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(mockRegisterData);
      req.flush(mockResponse);
    });

    it('should handle successful registration', () => {
      const successResponse = { id: 1, message: 'Registration successful' };
      
      service.register(mockRegisterData).subscribe(response => {
        expect(response).toEqual(successResponse);
      });

      const req = httpTestingController.expectOne('/api/register');
      req.flush(successResponse);
    });

    it('should handle registration error (400 - Bad Request)', () => {
      const errorResponse = { message: 'User already exists' };
      
      service.register(mockRegisterData).subscribe({
        error: (error) => {
          expect(error.status).toBe(400);
          expect(error.error).toEqual(errorResponse);
        }
      });

      const req = httpTestingController.expectOne('/api/register');
      req.flush(errorResponse, { status: 400, statusText: 'Bad Request' });
    });

    it('should handle registration error (500 - Server Error)', () => {
      service.register(mockRegisterData).subscribe({
        error: (error) => {
          expect(error.status).toBe(500);
        }
      });

      const req = httpTestingController.expectOne('/api/register');
      req.flush('Internal Server Error', { status: 500, statusText: 'Server Error' });
    });

    it('should handle network error during registration', () => {
      service.register(mockRegisterData).subscribe({
        error: (error) => {
          expect(error.error).toBeInstanceOf(ErrorEvent);
        }
      });

      const req = httpTestingController.expectOne('/api/register');
      req.error(new ErrorEvent('Network error', { message: 'Network connection lost' }));
    });
  });

 

 describe('login', () => {
    it('should send POST request to /api/login with credentials', (done) => {
      service.login(mockLoginData).subscribe(response => {
        expect(response).toEqual(mockLoginResponse);
        done();
      });

      const req = httpTestingController.expectOne('/api/login');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(mockLoginData);
      req.flush(mockLoginResponse);
    });

    it('should return LoginResponse with accessToken on success', (done) => {
      service.login(mockLoginData).subscribe(response => {
        expect(response).toBeDefined();
        expect(response.accessToken).toBeDefined();
        expect(typeof response.accessToken).toBe('string');
        expect(response.accessToken).toBe(mockLoginResponse.accessToken);
        done();
      });

      const req = httpTestingController.expectOne('/api/login');
      req.flush(mockLoginResponse);
    });

    it('should return LoginResponse with accessToken on success', () => {
      service.login(mockLoginData).subscribe(response => {
        expect(response).toBeDefined();
        expect(response.accessToken).toBeDefined();
        expect(typeof response.accessToken).toBe('string');
        expect(response.accessToken).toBe(mockLoginResponse.accessToken);
      });

      const req = httpTestingController.expectOne('/api/login');
      req.flush(mockLoginResponse);
    });

    it('should handle invalid credentials (401 Unauthorized)', () => {
      const errorResponse = { message: 'Invalid credentials' };
      
      service.login(mockLoginData).subscribe({
        error: (error) => {
          expect(error.status).toBe(401);
          expect(error.error.message).toBe('Invalid credentials');
        }
      });

      const req = httpTestingController.expectOne('/api/login');
      req.flush(errorResponse, { status: 401, statusText: 'Unauthorized' });
    });

    it('should handle server error (500)', () => {
      service.login(mockLoginData).subscribe({
        error: (error) => {
          expect(error.status).toBe(500);
        }
      });

      const req = httpTestingController.expectOne('/api/login');
      req.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });
    });

    it('should handle network error during login', () => {
      service.login(mockLoginData).subscribe({
        error: (error) => {
          expect(error.error).toBeInstanceOf(ErrorEvent);
        }
      });

      const req = httpTestingController.expectOne('/api/login');
      req.error(new ErrorEvent('Network error', { message: 'Connection refused' }));
    });

    it('should handle timeout error', () => {
      service.login(mockLoginData).subscribe({
        error: (error) => {
          expect(error.status).toBe(0);
        }
      });

      const req = httpTestingController.expectOne('/api/login');
      req.flush('Timeout', { status: 0, statusText: 'Timeout' });
    });
  });

 

  describe('Multiple requests', () => {
    it('should handle concurrent register requests', () => {
      const user1 = { ...mockRegisterData, login: 'user1' };
      const user2 = { ...mockRegisterData, login: 'user2' };
      
      service.register(user1).subscribe();
      service.register(user2).subscribe();
      
      const requests = httpTestingController.match('/api/register');
      expect(requests.length).toBe(2);
      expect(requests[0].request.body.login).toBe('user1');
      expect(requests[1].request.body.login).toBe('user2');
      
      requests[0].flush({ message: 'User1 created' });
      requests[1].flush({ message: 'User2 created' });
    });

    it('should handle concurrent login requests', () => {
      service.login({ login: 'user1', password: 'pass1' }).subscribe();
      service.login({ login: 'user2', password: 'pass2' }).subscribe();
      
      const requests = httpTestingController.match('/api/login');
      expect(requests.length).toBe(2);
      expect(requests[0].request.body.login).toBe('user1');
      expect(requests[1].request.body.login).toBe('user2');
      
      requests[0].flush({ accessToken: 'token1' });
      requests[1].flush({ accessToken: 'token2' });
    });
  });

  

  describe('API endpoints', () => {
    it('should use correct endpoint for register', () => {
      service.register(mockRegisterData).subscribe();
      
      const req = httpTestingController.expectOne('/api/register');
      expect(req.request.url).toBe('/api/register');
    });

    it('should use correct endpoint for login', () => {
      service.login(mockLoginData).subscribe();
      
      const req = httpTestingController.expectOne('/api/login');
      expect(req.request.url).toBe('/api/login');
    });
  });
});