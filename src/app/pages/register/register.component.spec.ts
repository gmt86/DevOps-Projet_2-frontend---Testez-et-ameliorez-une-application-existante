import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RegisterComponent } from './register.component';
import { ReactiveFormsModule } from '@angular/forms';
import { UserService } from '../../core/service/user/user.service';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Register } from '../../core/models/Register';

describe('RegisterComponent', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;
  let userServiceMock: jest.Mocked<UserService>;
  let routerMock: jest.Mocked<Router>;

const mockRegisterData: Register = {
    firstName: 'Guy',
    lastName: 'Tsopfack',
    login: 'gmt',
    password: 'gmt1234'
  };



  beforeEach(async () => {
    // Création des mocks Jest
    userServiceMock = {
      register: jest.fn()
    } as any;

    routerMock = {
      navigate: jest.fn()
    } as any;

    await TestBed.configureTestingModule({
      imports: [RegisterComponent, ReactiveFormsModule],
      providers: [
        { provide: UserService, useValue: userServiceMock },
        { provide: Router, useValue: routerMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

   // Tests d'initialisation du composant
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with empty values', () => {
    expect(component.registerForm.get('firstName')?.value).toBe('');
    expect(component.registerForm.get('lastName')?.value).toBe('');
    expect(component.registerForm.get('login')?.value).toBe('');
    expect(component.registerForm.get('password')?.value).toBe('');
  });


   it('should initialize submitted as false', () => {
    expect(component.submitted).toBe(false);
  });


   // Tests des validateurs
  it('should validate required fields', () => {
    const firstNameControl = component.registerForm.get('firstName');
    const lastNameControl = component.registerForm.get('lastName');
    const loginControl = component.registerForm.get('login');
    const passwordControl = component.registerForm.get('password');

    expect(firstNameControl?.hasError('required')).toBe(true);
    expect(lastNameControl?.hasError('required')).toBe(true);
    expect(loginControl?.hasError('required')).toBe(true);
    expect(passwordControl?.hasError('required')).toBe(true);
  });

    //Tests valides que les champs contiennent des donnees
   it('should be valid when all fields are filled', () => {
    component.registerForm.setValue(mockRegisterData);
   
    expect(component.registerForm.valid).toBe(true);
  });

   // Tests de soumission
  it('should not submit if form is invalid', () => {
    component.onSubmit();
    
    expect(component.submitted).toBe(true);
    expect(userServiceMock.register).not.toHaveBeenCalled();
  });

  // Tests sans verification de la validite des donnees
   it('should submit if form is valid', () => {
    component.registerForm.setValue(mockRegisterData);
    userServiceMock.register.mockReturnValue(of({}));
    
    component.onSubmit();
    
    expect(userServiceMock.register).toHaveBeenCalledWith(mockRegisterData);
  });

  //Alert et redirection vers login si enregistrement reussi
  it('should show alert and navigate to login after successful registration', () => {
    component.registerForm.setValue(mockRegisterData);
    userServiceMock.register.mockReturnValue(of({}));
    
    window.alert = jest.fn();
    
    component.onSubmit();
    
    expect(window.alert).toHaveBeenCalledWith('Inscription réussie ! Veuillez vous connecter.');
    expect(routerMock.navigate).toHaveBeenCalledWith(['/login']);
  });

  

  // Tests de rendu du template
  it('should display validation errors when form is submitted with empty fields', () => {
    component.onSubmit();
    fixture.detectChanges();
    
    const compiled = fixture.nativeElement as HTMLElement;
    const errorMessages = compiled.querySelectorAll('.invalid-feedback div');
    
    expect(errorMessages.length).toBeGreaterThan(0);
    expect(compiled.textContent).toContain('First Name is required');
    expect(compiled.textContent).toContain('Last Name is required');
    expect(compiled.textContent).toContain('Login is required');
    expect(compiled.textContent).toContain('password is required');
  });

   it('should call onReset when cancel button is clicked', () => {
    const onResetSpy = jest.spyOn(component, 'onReset');
    const compiled = fixture.nativeElement as HTMLElement;
    const cancelButton = compiled.querySelector('button.btn-secondary') as HTMLButtonElement;
    
    cancelButton.click();
    
    expect(onResetSpy).toHaveBeenCalled();
  });

  // Test avec des données réelles
  it('should accept valid registration data', () => {
    const validData: Register = {
      firstName: 'Jane',
      lastName: 'Smith',
      login: 'janesmith',
      password: 'securePass123'
    };
    
    component.registerForm.setValue(validData);
    userServiceMock.register.mockReturnValue(of({}));
    
    //verification de la validite des donnees
    expect(component.registerForm.valid).toBe(true);
    
    component.onSubmit();
    
    expect(userServiceMock.register).toHaveBeenCalledWith(validData);
  });

    // Tests de réinitialisation du formulaire
      it('should reset form on cancel', () => {
        
      // Espionner la méthode reset
      const resetSpy = jest.spyOn(component.registerForm, 'reset');
      
      component.registerForm.setValue(mockRegisterData);
      component.submitted = true;
      
      component.onReset();
      
      expect(component.submitted).toBe(false);
      expect(resetSpy).toHaveBeenCalled();
      // Ne pas vérifier les valeurs individuelles car reset() les efface
    });

});