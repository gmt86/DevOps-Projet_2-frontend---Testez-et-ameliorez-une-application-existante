import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StudentDeleteComponent } from './student-delete.component';
import { StudentService } from '../../../core/service/student/student.service';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Student } from '../../../core/models/Student';

describe('StudentDeleteComponent', () => {
  let component: StudentDeleteComponent;
  let fixture: ComponentFixture<StudentDeleteComponent>;
  let studentServiceMock: jest.Mocked<StudentService>;
  let routerMock: jest.Mocked<Router>;
  let activatedRouteMock: any;

   const mockStudent: Student = {
    id: 1,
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
      deleteStudentById: jest.fn()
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
      imports: [StudentDeleteComponent],
      providers: [
        { provide: StudentService, useValue: studentServiceMock },
        { provide: Router, useValue: routerMock },
        { provide: ActivatedRoute, useValue: activatedRouteMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(StudentDeleteComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

   
  it('should not load student if no id provided', () => {
    activatedRouteMock.snapshot.params.id = null;
    const newFixture = TestBed.createComponent(StudentDeleteComponent);
    const newComponent = newFixture.componentInstance;
    
    newComponent.ngOnInit();
    
    expect(studentServiceMock.getStudentById).not.toHaveBeenCalled();
  });

   // Tests de confirmation de suppression
  it('should delete student on confirm', () => {
    component.student = mockStudent;
    studentServiceMock.deleteStudentById.mockReturnValue(of(null));
    
    window.alert = jest.fn();
    
    component.onConfirm();
    
    expect(studentServiceMock.deleteStudentById).toHaveBeenCalledWith(mockStudent.id);
    expect(window.alert).toHaveBeenCalledWith('Étudiant supprimé avec succès !');
    expect(routerMock.navigate).toHaveBeenCalledWith(['/students']);
  });

  // Test d'annulation
  it('should navigate back on cancel', () => {
    component.onCancel();
    
    expect(routerMock.navigate).toHaveBeenCalledWith(['/students']);
  });

 
   // Test  Message d'avertissement
  it('should display warning message', () => {
    // Simuler le chargement des données
    studentServiceMock.getStudentById.mockReturnValue(of(mockStudent));
    
    component.ngOnInit(); // Charge les données
    fixture.detectChanges(); // Déclenche le rendu
    
    // Attendre que le chargement soit terminé
    expect(component.loading).toBe(false);
    
    const compiled = fixture.nativeElement as HTMLElement;
    
    // Vérifier le message
    expect(compiled.textContent).toContain('⚠️ Cette action est irréversible !');
        
  });

  // Test affichage Détails de l'étudiant
  it('should display student details correctly', () => {
    // Simuler le chargement des données
    studentServiceMock.getStudentById.mockReturnValue(of(mockStudent));
    
    component.ngOnInit();
    fixture.detectChanges();
    
    // Attendre la fin du chargement
    expect(component.loading).toBe(false);
    
    const compiled = fixture.nativeElement as HTMLElement;
    
    // Vérifications
    expect(compiled.textContent).toContain(mockStudent.matricule);
    expect(compiled.textContent).toContain(mockStudent.firstName);
    expect(compiled.textContent).toContain(mockStudent.lastName);
    expect(compiled.textContent).toContain(mockStudent.email);
    expect(compiled.textContent).toContain(mockStudent.training);
  });
  
});