// Interface pour la structure du token JWT 

export interface  JwtPayload {
  sub: string;           // Sujet (username)
  iat: number;          // Date d'émission
  exp: number;          // Date d'expiration
  tokenType?: string;   // "Bearer"
  authorities?: string; // Rôles séparés par des virgules
}