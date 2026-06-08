import { Component, OnInit, inject, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { StudentService } from '../../../core/service/student/student.service';
import { Student } from '../../../core/models/Student';

@Component({
  selector: 'app-student-update',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './student-update.component.html',
  styleUrls: ['./student-update.component.scss']
})
export class StudentUpdateComponent implements OnInit {
  private studentService = inject(StudentService);
  private formBuilder = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  studentForm: FormGroup = new FormGroup({});
  submitted: boolean = false;
  loading: boolean = true;
  studentId!: number;

  ngOnInit(): void {
    this.studentId = Number(this.route.snapshot.params['id']);
    this.initForm();
    this.loadStudentData();
  }

  initForm(): void {
    this.studentForm = this.formBuilder.group({
      matricule: ['', Validators.required],
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      training: ['', Validators.required]
    });
  }

  loadStudentData(): void {
    this.studentService.getStudentById(this.studentId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.studentForm.patchValue({
            matricule: data.matricule,
            firstName: data.firstName,
            lastName: data.lastName,
            email: data.email,
            training: data.training
          });
          this.loading = false;
        },
        error: (error) => {
          console.error('Erreur:', error);
          this.loading = false;
          alert('Erreur lors du chargement des données');
          this.onCancel();
        }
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

    const updatedStudent: Student = {
      id: this.studentId,
      matricule: this.studentForm.get('matricule')?.value,
      firstName: this.studentForm.get('firstName')?.value,
      lastName: this.studentForm.get('lastName')?.value,
      email: this.studentForm.get('email')?.value,
      training: this.studentForm.get('training')?.value
    };

    
    this.studentService.updateStudent(this.studentId, updatedStudent)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          alert('Étudiant modifié avec succès !');
          this.router.navigate(['/students']);
        },
        error: (error) => {
          console.error('Erreur:', error);
          alert('Erreur lors de la modification : ' + (error.error || error.message));
        }
      });
  }

  onCancel(): void {
    this.router.navigate(['/students']);
  }
}