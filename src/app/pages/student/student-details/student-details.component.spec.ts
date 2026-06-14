import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { StudentDetailsComponent } from './student-details.component';
import { StudentService } from '../../../core/service/student/student.service';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Student } from '../../../core/models/Student';

describe('StudentDetailsComponent', () => {
  let component: StudentDetailsComponent;
  let fixture: ComponentFixture<StudentDetailsComponent>;
  let studentServiceMock: jest.Mocked<StudentService>;
  let routerMock: jest.Mocked<Router>;
  let activatedRouteMock: any;
  let consoleErrorSpy: jest.SpyInstance;
  let alertSpy: jest.SpyInstance;

  const mockStudent: Student = {
    id: 1,
    matricule: 'MAT001',
    firstName: 'Guy merlin',
    lastName: 'Tsopfack',
    email: 'tsopfackguy@gmail.com',
    training: 'DevOps',
    created_at: new Date('2026-06-10T10:00:00'),
    updated_at: new Date('2026-06-13T14:30:00')
  };

  beforeEach(async () => {
    // Création des mocks Jest
    studentServiceMock = {
      getStudentById: jest.fn()
    } as any;

    routerMock = {
      navigate: jest.fn()
    } as any;

    activatedRouteMock = {
      snapshot: {
        params: {
          id: '1'
        }
      }
    };

    await TestBed.configureTestingModule({
      imports: [StudentDetailsComponent],
      providers: [
        { provide: StudentService, useValue: studentServiceMock },
        { provide: Router, useValue: routerMock },
        { provide: ActivatedRoute, useValue: activatedRouteMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(StudentDetailsComponent);
    component = fixture.componentInstance;
    
    // Espionner console.error et alert
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
    alertSpy = jest.spyOn(window, 'alert').mockImplementation();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

 

  describe('Initialization', () => {
    it('should initialize with loading true', () => {
      expect(component.loading).toBe(true);
      expect(component.student).toEqual({} as Student);
    });

   
    it('should not load student when id is not present', () => {
      activatedRouteMock.snapshot.params.id = null;
      const newFixture = TestBed.createComponent(StudentDetailsComponent);
      const newComponent = newFixture.componentInstance;
      
      newComponent.ngOnInit();
      
      expect(studentServiceMock.getStudentById).not.toHaveBeenCalled();
      expect(newComponent.loading).toBe(true);
    });
  });

 

  describe('loadStudentDetails', () => {
    it('should load student successfully', () => {
      studentServiceMock.getStudentById.mockReturnValue(of(mockStudent));
      
      component.loadStudentDetails(1);
      
      expect(studentServiceMock.getStudentById).toHaveBeenCalledWith(1);
      expect(component.student).toEqual(mockStudent);
      expect(component.loading).toBe(false);
    });

    it('should handle error when loading student fails', () => {
      const error = new Error('Network error');
      studentServiceMock.getStudentById.mockReturnValue(throwError(() => error));
      
      component.loadStudentDetails(1);
      
      expect(consoleErrorSpy).toHaveBeenCalledWith('Erreur:', error);
      expect(alertSpy).toHaveBeenCalledWith('Erreur lors du chargement des détails');
      expect(routerMock.navigate).toHaveBeenCalledWith(['/students']);
      expect(component.loading).toBe(false);
    });

    it('should handle 404 error when student not found', () => {
      const error = { status: 404, message: 'Student not found' };
      studentServiceMock.getStudentById.mockReturnValue(throwError(() => error));
      
      component.loadStudentDetails(999);
      
      expect(consoleErrorSpy).toHaveBeenCalled();
      expect(alertSpy).toHaveBeenCalledWith('Erreur lors du chargement des détails');
      expect(routerMock.navigate).toHaveBeenCalledWith(['/students']);
    });
  });

  

  describe('formatDate', () => {
    it('should return "N/A" when date is null or undefined', () => {
      expect(component.formatDate(null)).toBe('N/A');
      expect(component.formatDate(undefined)).toBe('N/A');
    });

    it('should return "Date invalide" for invalid date string', () => {
      expect(component.formatDate('invalid-date')).toBe('Date invalide');
    });

    it('should format Date object correctly', () => {
      const date = new Date(2026, 5, 14, 10, 30, 0);
      const formatted = component.formatDate(date);
      
      expect(formatted).toContain('14/06/2026');
      expect(formatted).toContain('10:30:00');
    });

    it('should format date string correctly', () => {
      const dateString = '2026-06-14T10:30:00';
      const formatted = component.formatDate(dateString);
      
      expect(formatted).toContain('14/06/2026');
      expect(formatted).toContain('10:30:00');
    });

    it('should handle date with different timezone', () => {
      const date = new Date('2026-06-14T14:30:00Z');
      const formatted = component.formatDate(date);
      
      expect(formatted).toBeDefined();
      expect(typeof formatted).toBe('string');
    });
  });

  
  describe('goBack', () => {
    it('should navigate back to students list', () => {
      component.goBack();
      
      expect(routerMock.navigate).toHaveBeenCalledWith(['/students']);
      expect(routerMock.navigate).toHaveBeenCalledTimes(1);
    });
  });

  
});