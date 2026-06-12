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
});