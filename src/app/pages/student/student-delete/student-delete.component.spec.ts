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
});