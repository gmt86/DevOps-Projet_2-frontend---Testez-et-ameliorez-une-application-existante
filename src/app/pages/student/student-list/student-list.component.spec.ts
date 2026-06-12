import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StudentListComponent } from './student-list.component';
import { StudentService } from '../../../core/service/student/student.service';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Student } from '../../../core/models/Student';
import { FormsModule } from '@angular/forms';

describe('StudentListComponent', () => {
  let component: StudentListComponent;
  let fixture: ComponentFixture<StudentListComponent>;
  let studentServiceMock: jest.Mocked<StudentService>;
  let routerMock: jest.Mocked<Router>;

  const mockStudents: Student[] = [
    {
      id: 1,
      matricule: 'MAT001',
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      training: 'Java Full Stack',
      created_at: new Date('2024-01-01T10:00:00')
    },
    {
      id: 2,
      matricule: 'MAT002',
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane.smith@example.com',
      training: 'DevOps',
      created_at: new Date('2024-01-02T11:00:00')
    },
    {
      id: 3,
      matricule: 'MAT003',
      firstName: 'Alice',
      lastName: 'Johnson',
      email: 'alice.johnson@example.com',
      training: 'Data Science',
      created_at: new Date('2024-01-03T12:00:00')
    }
  ];

  beforeEach(async () => {
    // Création des mocks Jest
    studentServiceMock = {
      getAllStudents: jest.fn()
    } as any;

    routerMock = {
      navigate: jest.fn()
    } as any;

    await TestBed.configureTestingModule({
      imports: [StudentListComponent, FormsModule],
      providers: [
        { provide: StudentService, useValue: studentServiceMock },
        { provide: Router, useValue: routerMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(StudentListComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});