import { Routes } from '@angular/router';
import {RegisterComponent} from './pages/register/register.component';
import { LoginComponent } from './pages/login/login.component';
import { AuthGuard } from './core/service/auth/auth.guard';

export const routes: Routes = [
  
  // Routes publiques (sans authentification)
  { path: 'register', component: RegisterComponent  } ,
  { path: 'login', component: LoginComponent },

  // Routes protégées (avec authentification)

  {
    path: '',
    canActivate: [AuthGuard],
    children: [
      {
        path: '',
        redirectTo: 'students',
        pathMatch: 'full'
      },
      {
        path: 'students',
        loadComponent: () => import('./pages/student/student-list/student-list.component').then(m => m.StudentListComponent)
      },
      {
        path: 'students/create',
        loadComponent: () => import('./pages/student/student-create/student-create.component').then(m => m.StudentCreateComponent)
      },
      {
        path: 'students/details/:id',
        loadComponent: () => import('./pages/student/student-details/student-details.component').then(m => m.StudentDetailsComponent)
      },
      {
        path: 'students/update/:id',
        loadComponent: () => import('./pages/student/student-update/student-update.component').then(m => m.StudentUpdateComponent)
      },
      {
        path: 'students/delete/:id',
        loadComponent: () => import('./pages/student/student-delete/student-delete.component').then(m => m.StudentDeleteComponent)
      }
    ]
  },
  
  // Redirection par défaut
  {
    path: '**',
    redirectTo: 'students'
  }

];
