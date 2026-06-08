import { Component, OnInit, inject, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { StudentService } from '../../../core/service/student/student.service';
import { Student } from '../../../core/models/Student';

@Component({
  selector: 'app-student-delete',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './student-delete.component.html',
  styleUrls: ['./student-delete.component.scss']
})
export class StudentDeleteComponent implements OnInit {
  private studentService = inject(StudentService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  student: Student = {} as Student;
  loading: boolean = true;

  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.loadStudentData(id);
    }
  }

  loadStudentData(id: number): void {
    this.studentService.getStudentById(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.student = data;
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

  onConfirm(): void {
    if (this.student.id) {
      this.studentService.deleteStudentById(this.student.id)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: () => {
            alert('Étudiant supprimé avec succès !');
            this.router.navigate(['/students']);
          },
          error: (error) => {
            console.error('Erreur:', error);
            alert('Erreur lors de la suppression');
          }
        });
    }
  }

  onCancel(): void {
    this.router.navigate(['/students']);
  }
}