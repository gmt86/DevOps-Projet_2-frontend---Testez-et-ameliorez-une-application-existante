import { Component, OnInit, inject, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { StudentService } from '../../../core/service/student/student.service';
import { Student } from '../../../core/models/Student';

@Component({
  selector: 'app-student-details',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './student-details.component.html',
  styleUrls: ['./student-details.component.scss']
})
export class StudentDetailsComponent implements OnInit {
  private studentService = inject(StudentService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  student: Student = {} as Student;
  loading: boolean = true;

  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.loadStudentDetails(id);
    }
  }

  loadStudentDetails(id: number): void {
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
          alert('Erreur lors du chargement des détails');
          this.goBack();
        }
      });
  }

  formatDate(dateValue?: Date | string): string {
  if (!dateValue) return 'N/A';
  
  // Si c'est déjà une string, on la convertit en Date
  const date = dateValue instanceof Date ? dateValue : new Date(dateValue);
  
  // Vérifier si la date est valide
  if (isNaN(date.getTime())) return 'Date invalide';
  
  return date.toLocaleDateString('fr-FR') + ' ' + date.toLocaleTimeString('fr-FR');
}

  goBack(): void {
    this.router.navigate(['/students']);
  }
}