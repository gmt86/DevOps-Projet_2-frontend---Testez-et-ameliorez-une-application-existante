// src/app/core/service/student/student.service.spec.ts
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { StudentService } from './student.service';
import { Student } from '../../models/Student';

describe('StudentService - Unit Tests', () => {
  let service: StudentService;
  let httpTestingController: HttpTestingController;

  const mockStudent: Student = {
    id: 1,
    matricule: 'MAT001',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    training: 'Java Full Stack',
    created_at: new Date('2024-01-01'),
    updated_at: new Date('2024-01-15')
  };

  const mockStudents: Student[] = [
    mockStudent,
    {
      id: 2,
      matricule: 'MAT002',
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane.smith@example.com',
      training: 'DevOps'
    }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        StudentService
      ]
    });

    service = TestBed.inject(StudentService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  
  describe('getAllStudents', () => {
    it('should return all students', () => {
      service.getAllStudents().subscribe(students => {
        expect(students).toEqual(mockStudents);
        expect(students.length).toBe(2);
      });

      const req = httpTestingController.expectOne('/api/students');
      expect(req.request.method).toBe('GET');
      req.flush(mockStudents);
    });

    it('should handle empty response', () => {
      service.getAllStudents().subscribe(students => {
        expect(students).toEqual([]);
      });

      const req = httpTestingController.expectOne('/api/students');
      req.flush([]);
    });

    it('should handle error response', () => {
      service.getAllStudents().subscribe({
        error: (error) => {
          expect(error.status).toBe(500);
        }
      });

      const req = httpTestingController.expectOne('/api/students');
      req.flush('Server error', { status: 500, statusText: 'Internal Server Error' });
    });
  });

  

  describe('getStudentById', () => {
    it('should return student by id', () => {
      const studentId = 1;
      
      service.getStudentById(studentId).subscribe(student => {
        expect(student).toEqual(mockStudent);
        expect(student.id).toBe(studentId);
      });

      const req = httpTestingController.expectOne(`/api/students/${studentId}`);
      expect(req.request.method).toBe('GET');
      req.flush(mockStudent);
    });

    it('should handle 404 when student not found', () => {
      const studentId = 999;
      
      service.getStudentById(studentId).subscribe({
        error: (error) => {
          expect(error.status).toBe(404);
        }
      });

      const req = httpTestingController.expectOne(`/api/students/${studentId}`);
      req.flush('Student not found', { status: 404, statusText: 'Not Found' });
    });
  });

 
  describe('createStudent', () => {
    const newStudent: Student = {
      matricule: 'MAT003',
      firstName: 'Alice',
      lastName: 'Johnson',
      email: 'alice@example.com',
      training: 'Data Science'
    };

    const createdStudent: Student = {
      id: 3,
      ...newStudent,
      created_at: new Date(),
      updated_at: new Date()
    };

    it('should create new student', () => {
      service.createStudent(newStudent).subscribe(student => {
        expect(student).toEqual(createdStudent);
        expect(student.id).toBe(3);
        expect(student.matricule).toBe('MAT003');
      });

      const req = httpTestingController.expectOne('/api/students');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(newStudent);
      req.flush(createdStudent);
    });

    it('should handle validation error (400)', () => {
      service.createStudent(newStudent).subscribe({
        error: (error) => {
          expect(error.status).toBe(400);
        }
      });

      const req = httpTestingController.expectOne('/api/students');
      req.flush('Invalid data', { status: 400, statusText: 'Bad Request' });
    });
  });

  
  describe('updateStudent', () => {
    const studentId = 1;
    const updatedData: Student = {
      ...mockStudent,
      firstName: 'John Updated',
      training: 'Spring Boot'
    };

    it('should update existing student', () => {
      service.updateStudent(studentId, updatedData).subscribe(student => {
        expect(student).toEqual(updatedData);
        expect(student.firstName).toBe('John Updated');
        expect(student.training).toBe('Spring Boot');
      });

      const req = httpTestingController.expectOne(`/api/students/${studentId}`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(updatedData);
      req.flush(updatedData);
    });

    it('should handle 404 when updating non-existent student', () => {
      const nonExistentId = 999;
      
      service.updateStudent(nonExistentId, updatedData).subscribe({
        error: (error) => {
          expect(error.status).toBe(404);
        }
      });

      const req = httpTestingController.expectOne(`/api/students/${nonExistentId}`);
      req.flush('Student not found', { status: 404, statusText: 'Not Found' });
    });
  });

  
  describe('deleteStudentById', () => {
    it('should delete student by id', () => {
      const studentId = 1;
      
      service.deleteStudentById(studentId).subscribe(response => {
        expect(response).toBeUndefined();
      });

      const req = httpTestingController.expectOne(`/api/students/${studentId}`);
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
    });

    it('should handle 404 when deleting non-existent student', () => {
      const studentId = 999;
      
      service.deleteStudentById(studentId).subscribe({
        error: (error) => {
          expect(error.status).toBe(404);
        }
      });

      const req = httpTestingController.expectOne(`/api/students/${studentId}`);
      req.flush('Student not found', { status: 404, statusText: 'Not Found' });
    });
  });

 
  describe('API URL construction', () => {
    it('should use correct base URL', () => {
      service.getAllStudents().subscribe();
      const req = httpTestingController.expectOne('/api/students');
      expect(req.request.url).toBe('/api/students');
    });

    it('should append id to URL for get by id', () => {
      service.getStudentById(5).subscribe();
      const req = httpTestingController.expectOne('/api/students/5');
      expect(req.request.url).toBe('/api/students/5');
    });

    it('should append id to URL for update', () => {
      service.updateStudent(10, mockStudent).subscribe();
      const req = httpTestingController.expectOne('/api/students/10');
      expect(req.request.url).toBe('/api/students/10');
    });

    it('should append id to URL for delete', () => {
      service.deleteStudentById(15).subscribe();
      const req = httpTestingController.expectOne('/api/students/15');
      expect(req.request.url).toBe('/api/students/15');
    });
  });
});