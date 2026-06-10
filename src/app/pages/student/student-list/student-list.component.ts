import { Component, OnInit, inject, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MaterialModule } from '../../../shared/material.module';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Student } from '../../../core/models/Student';
import { StudentService } from '../../../core/service/student/student.service';


@Component({
  selector: 'app-student-list',
  standalone: true,
  imports: [CommonModule, FormsModule, MaterialModule],
  templateUrl: './student-list.component.html',
  styleUrls: ['./student-list.component.scss']
})
export class StudentListComponent implements OnInit {
  private studentService = inject(StudentService);
  private destroyRef = inject(DestroyRef);
  private router = inject(Router);

  students: Student[] = [];
  filteredStudents: Student[] = [];
  loading: boolean = false;
  searchTerm: string = '';

  ngOnInit(): void {
    this.loadStudents();
  }

  loadStudents(): void {
    this.loading = true;
    this.studentService.getAllStudents()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.students = data;
          this.filteredStudents = data;
          this.loading = false;
        },
        error: (error) => {
          console.error('Erreur lors du chargement:', error);
          this.loading = false;
        }
      });
  }

  searchStudents(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchTerm = target.value.toLowerCase();
    
    this.filteredStudents = this.students.filter(student =>
      student.firstName.toLowerCase().includes(this.searchTerm) ||
      student.lastName.toLowerCase().includes(this.searchTerm) ||      
      student.matricule.toLowerCase().includes(this.searchTerm)
    );
  }

  navigateToCreate(): void {
    this.router.navigate(['/students/create']);
  }

  navigateToDetails(id: number): void {
    this.router.navigate(['/students/details', id]);
  }

  navigateToUpdate(id: number): void {
    this.router.navigate(['/students/update', id]);
  }

  navigateToDelete(id: number): void {
    this.router.navigate(['/students/delete', id]);
  }

  formatDate(dateValue?: Date | string): string {
  if (!dateValue) return 'N/A';
  
  // Si c'est déjà une string, on la convertit en Date
  const date = dateValue instanceof Date ? dateValue : new Date(dateValue);
  
  // Vérifier si la date est valide
  if (isNaN(date.getTime())) return 'Date invalide';
  
  return date.toLocaleDateString('fr-FR') + ' ' + date.toLocaleTimeString('fr-FR');
  }

}