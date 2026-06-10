export interface Student {
    id?: number;
    matricule: string;
    firstName: string;
    lastName: string;
    email: string;
    training: string;
    created_at?: Date | string;
    updated_at?: Date | string;
}