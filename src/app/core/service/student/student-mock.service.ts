import {Student} from '../../models/Student';
import {Observable, of} from 'rxjs';


export class StudentMockService {

  register(student: Student): Observable<Object> {
    return of(Object);
  }

   update(student: Student): Observable<Object> {
    return of(Object);
  }

  getAll(student: Student): Observable<Object[]> {
    return of([]);
  }

  getById(id: number): Observable<Object> {
    return of(Object);
  }

  deleteById(id: number): Observable<void> {
    return of();
  }
 
}
