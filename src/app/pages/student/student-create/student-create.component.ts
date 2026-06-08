import { Component, OnInit, inject, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { StudentService } from '../../../core/service/student/student.service';
import { Student } from '../../../core/models/Student';

@Component({
  selector: 'app-student-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './student-create.component.html',
  styleUrls: ['./student-create.component.scss']
})
export class StudentCreateComponent implements OnInit {
  private studentService = inject(StudentService);
  private formBuilder = inject(FormBuilder);
  private destroyRef = inject(DestroyRef);
  private router = inject(Router);

  studentForm: FormGroup = new FormGroup({});
  submitted: boolean = false;

  ngOnInit(): void {
    this.studentForm = this.formBuilder.group({
      matricule: ['', Validators.required],
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      training: ['', Validators.required]
    });
  }

  get form() {
    return this.studentForm.controls;
  }

  onSubmit(): void {
    this.submitted = true;
    if (this.studentForm.invalid) {
      return;
    }

    const newStudent: Student = {
      matricule: this.studentForm.get('matricule')?.value,
      firstName: this.studentForm.get('firstName')?.value,
      lastName: this.studentForm.get('lastName')?.value,
      email: this.studentForm.get('email')?.value,
      training: this.studentForm.get('training')?.value
    };

    this.studentService.createStudent(newStudent)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          alert('Étudiant créé avec succès !');
          this.router.navigate(['/students']);
        },
        error: (error) => {
          console.error('Erreur:', error);
          alert('Erreur lors de la création : ' + error.error);
        }
      });
  }

  onCancel(): void {
    this.router.navigate(['/students']);
  }
}