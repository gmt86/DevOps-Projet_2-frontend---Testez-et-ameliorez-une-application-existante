import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HeaderComponent } from './header.component';
import { AuthService } from '../core/service/auth/auth.service';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { signal } from '@angular/core';

describe('HeaderComponent', () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;
  let authServiceMock: any;

  beforeEach(async () => {
    // Création d'un mock complet avec les méthodes nécessaires
    authServiceMock = {
      isAuthenticated: jest.fn(),
      logout: jest.fn(),
      // Ajouter un observable si nécessaire
      authState$: { subscribe: jest.fn() }
    };

    await TestBed.configureTestingModule({
      imports: [
        HeaderComponent,
        RouterTestingModule
      ],
      providers: [
        { provide: AuthService, useValue: authServiceMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    
    // Configuration par défaut
    authServiceMock.isAuthenticated.mockReturnValue(false);
    
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize isAuthenticated signal based on auth service', () => {
    authServiceMock.isAuthenticated.mockReturnValue(true);
    
    // Recréer le composant pour prendre en compte le nouveau mock
    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    component.ngOnInit();
    
    expect(component.isAuthenticated()).toBe(true);
  });

  it('should show login/register when not authenticated', () => {
    authServiceMock.isAuthenticated.mockReturnValue(false);
    component.ngOnInit();
    fixture.detectChanges();
    
    const compiled = fixture.nativeElement;
    expect(compiled.textContent).toContain('Register');
    expect(compiled.textContent).toContain('Login');
    expect(compiled.textContent).not.toContain('Déconnexion');
  });

  it('should show student menu and logout when authenticated', () => {
    authServiceMock.isAuthenticated.mockReturnValue(true);
    component.ngOnInit();
    fixture.detectChanges();
    
    const compiled = fixture.nativeElement;
    expect(compiled.textContent).toContain('Gérer étudiant');
    expect(compiled.textContent).toContain('Déconnexion');
    expect(compiled.textContent).not.toContain('Register');
    expect(compiled.textContent).not.toContain('Login');
  });
});