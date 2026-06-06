import { Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ErrorHandlerService {
  
  getErrorMessage(error: any): string {
    // Erreur HTTP
    if (error instanceof HttpErrorResponse) {
      switch (error.status) {
        case 0:
          return 'Impossible de contacter le serveur. Vérifiez votre connexion.';
        case 400:
          return 'Requête invalide. Vérifiez les informations saisies.';
        case 401:
          return 'Login ou mot de passe incorrect.';
        case 403:
          return 'Accès non autorisé.';
        case 404:
          return 'Service non trouvé. Contactez l\'administrateur.';
        case 409:
          return 'Conflit : Ces informations existent déjà.';
        case 500:
          return 'Erreur serveur. Réessayez plus tard.';
        default:
          return error.error?.message || `Erreur ${error.status}: ${error.statusText}`;
      }
    }
    
    // Erreur réseau ou autre
    if (error.message) {
      return error.message;
    }
    
    return 'Une erreur inattendue est survenue.';
  }
  
  logError(error: any, context?: string): void {
    console.error(`[${context || 'Application'}]:`, error);
    
  }
}