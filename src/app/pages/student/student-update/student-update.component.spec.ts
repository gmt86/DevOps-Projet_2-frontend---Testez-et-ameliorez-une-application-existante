import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StudentUpdateComponent } from './student-update.component';
import { ReactiveFormsModule } from '@angular/forms';
import { StudentService } from '../../../core/service/student/student.service';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Student } from '../../../core/models/Student';

describe('StudentUpdateComponent', () => {
  let component: StudentUpdateComponent;
  let fixture: ComponentFixture<StudentUpdateComponent>;
  let studentServiceMock: jest.Mocked<StudentService>;
  let routerMock: jest.Mocked<Router>;
  let activatedRouteMock: any;


   const mockStudent: Student = {
    id: 1,
    matricule: 'MAT001',
    firstName: 'Guy',
    lastName: 'Tsopfack',
    email: 'tsopfackguy@gmail.com',
    training: 'DevOps'
  };

  const updatedStudentData = {
    matricule: 'MAT001',
    firstName: 'Guy merlin',
    lastName: 'Tsopfack',
    email: 'tsopfackguy@gmail.com',
    training: 'DevOps'
  };



  beforeEach(async () => {
    // Création des mocks Jest
    studentServiceMock = {
      getStudentById: jest.fn(),
      updateStudent: jest.fn()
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
      imports: [StudentUpdateComponent, ReactiveFormsModule],
      providers: [
        { provide: StudentService, useValue: studentServiceMock },
        { provide: Router, useValue: routerMock },
        { provide: ActivatedRoute, useValue: activatedRouteMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(StudentUpdateComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

   it('should load student data on init', () => {
    studentServiceMock.getStudentById.mockReturnValue(of(mockStudent));
    
    component.ngOnInit();
    
    expect(studentServiceMock.getStudentById).toHaveBeenCalledWith(1);
    expect(component.studentForm.get('matricule')?.value).toBe(mockStudent.matricule);
    expect(component.studentForm.get('firstName')?.value).toBe(mockStudent.firstName);
    expect(component.studentForm.get('lastName')?.value).toBe(mockStudent.lastName);
    expect(component.studentForm.get('email')?.value).toBe(mockStudent.email);
    expect(component.studentForm.get('training')?.value).toBe(mockStudent.training);
    expect(component.loading).toBe(false);
  });

   // Tests des validateurs
  it('should validate required fields', () => {
    component.initForm();
    
    const matriculeControl = component.studentForm.get('matricule');
    const firstNameControl = component.studentForm.get('firstName');
    const lastNameControl = component.studentForm.get('lastName');
    const emailControl = component.studentForm.get('email');
    const trainingControl = component.studentForm.get('training');
    
    expect(matriculeControl?.hasError('required')).toBe(true);
    expect(firstNameControl?.hasError('required')).toBe(true);
    expect(lastNameControl?.hasError('required')).toBe(true);
    expect(emailControl?.hasError('required')).toBe(true);
    expect(trainingControl?.hasError('required')).toBe(true);
  });

  it('should validate email format', () => {
    component.initForm();
    const emailControl = component.studentForm.get('email');
    
    emailControl?.setValue('invalid-email');
    expect(emailControl?.hasError('email')).toBe(true);
    
    emailControl?.setValue('valid@email.com');
    expect(emailControl?.hasError('email')).toBe(false);
  });


  it('should submit if form is valid', () => {
    component.studentId = 1;
    component.initForm();
    component.studentForm.setValue(updatedStudentData);
    studentServiceMock.updateStudent.mockReturnValue(of({}));
    
    component.onSubmit();
    
    const expectedStudent = { id: 1, ...updatedStudentData };
    expect(studentServiceMock.updateStudent).toHaveBeenCalledWith(1, expectedStudent);
  });

  it('should navigate to students list after successful update', () => {
    component.studentId = 1;
    component.initForm();
    component.studentForm.setValue(updatedStudentData);
    studentServiceMock.updateStudent.mockReturnValue(of({}));
    
    window.alert = jest.fn();
    
    component.onSubmit();
    
    expect(window.alert).toHaveBeenCalledWith('Étudiant modifié avec succès !');
    expect(routerMock.navigate).toHaveBeenCalledWith(['/students']);
  });

  
  
});