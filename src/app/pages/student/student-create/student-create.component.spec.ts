import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StudentCreateComponent } from './student-create.component';
import { ReactiveFormsModule } from '@angular/forms';
import { StudentService } from '../../../core/service/student/student.service';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';

describe('StudentCreateComponent', () => {
  let component: StudentCreateComponent;
  let fixture: ComponentFixture<StudentCreateComponent>;
  let studentServiceMock: jest.Mocked<StudentService>;
  let routerMock: jest.Mocked<Router>;

  beforeEach(async () => {
    // Création des mocks Jest
    studentServiceMock = {
      createStudent: jest.fn()
    } as any;

    routerMock = {
      navigate: jest.fn()
    } as any;

    await TestBed.configureTestingModule({
      imports: [StudentCreateComponent, ReactiveFormsModule],
      providers: [
        { provide: StudentService, useValue: studentServiceMock },
        { provide: Router, useValue: routerMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(StudentCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with empty values', () => {
    expect(component.studentForm.get('matricule')?.value).toBe('');
    expect(component.studentForm.get('firstName')?.value).toBe('');
    expect(component.studentForm.get('lastName')?.value).toBe('');
    expect(component.studentForm.get('email')?.value).toBe('');
    expect(component.studentForm.get('training')?.value).toBe('');
  });


  it('should validate required fields', () => {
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
    const emailControl = component.studentForm.get('email');
    
    emailControl?.setValue('invalid-email');
    expect(emailControl?.hasError('email')).toBe(true);
    
    emailControl?.setValue('test@email.com');
    expect(emailControl?.hasError('email')).toBe(false);
  })


  it('should submit if form is valid', () => {
    const mockStudent = {
      matricule: 'MAT001',
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      training: 'Java Full Stack'
    };
    
    studentServiceMock.createStudent.mockReturnValue(of(mockStudent));
    
    component.studentForm.setValue(mockStudent);
    component.onSubmit();
    
    expect(studentServiceMock.createStudent).toHaveBeenCalledWith(mockStudent);
  });

  it('should navigate to students list after successful creation', () => {
    const mockStudent = {
      matricule: 'MAT001',
      firstName: 'Guy merlin',
      lastName: 'Tsopfack',
      email: 'tsopfackguy@gmail.com',
      training: 'DevOps'
    };
    
    studentServiceMock.createStudent.mockReturnValue(of(mockStudent));
    
    // Espionner alert
    window.alert = jest.fn();
    
    component.studentForm.setValue(mockStudent);
    component.onSubmit();
    
    expect(window.alert).toHaveBeenCalledWith('Étudiant créé avec succès !');
    expect(routerMock.navigate).toHaveBeenCalledWith(['/students']);
  });

   // Test d'annulation
  it('should navigate to students list when cancel is clicked', () => {
    component.onCancel();
    
    expect(routerMock.navigate).toHaveBeenCalledWith(['/students']);
  });

   // Tests de rendu du template
  it('should display validation errors when form is submitted with empty fields', () => {
    component.onSubmit();
    fixture.detectChanges();
    
    const compiled = fixture.nativeElement as HTMLElement;
    const errorMessages = compiled.querySelectorAll('.invalid-feedback div');
    
    expect(errorMessages.length).toBeGreaterThan(0);
    expect(compiled.textContent).toContain('Matricule est requis');
    expect(compiled.textContent).toContain('Prénom est requis');
    expect(compiled.textContent).toContain('Nom est requis');
    expect(compiled.textContent).toContain('Email est requis');
    expect(compiled.textContent).toContain('Formation est requise');
  });

  // Test des options du select s'il contient des formations
  it('should have training options', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const select = compiled.querySelector('select[formControlName="training"]');
    const options = select?.querySelectorAll('option');
    
    expect(options?.length).toBeGreaterThan(1); // 1 option vide + formations
   
  });
  
});