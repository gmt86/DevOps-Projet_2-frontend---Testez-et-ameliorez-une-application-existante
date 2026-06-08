import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Student } from '../../models/Student';

@Injectable({
  providedIn: 'root'
})

export class StudentService {
  constructor(private httpClient: HttpClient) { }
  private apiUrl = '/api/students';
  
  // Créer un étudiant
  createStudent(student: Student): Observable<Student> {
    return this.httpClient.post<Student>(this.apiUrl, student);
  }

  // Mettre à jour un étudiant
  updateStudent(id: number,student: Student): Observable<Student> {
    return this.httpClient.put<Student>(`${this.apiUrl}/${id}`, student);
  }

  // Récupérer tous les étudiants
  getAllStudents(): Observable<Student[]> {
    return this.httpClient.get<Student[]>(this.apiUrl);
  }

  // Récupérer un étudiant par son ID
  getStudentById(id: number): Observable<Student> {
    return this.httpClient.get<Student>(`${this.apiUrl}/${id}`);
  }

   // Supprimer un étudiant par son ID
  deleteStudentById(id: number): Observable<void> {
    return this.httpClient.delete<void>(`${this.apiUrl}/${id}`);
  }
 
}
