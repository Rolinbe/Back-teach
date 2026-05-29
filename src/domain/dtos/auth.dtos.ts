import type { Volet } from "../../shared/constant";

export interface RegisterInputDTO {

    nom: string;

    prenom: string;

    dateNaissance?: string | null;

    cin: string;

    volet: Volet;

    adresse: string;

    email: string;

    pseudo?: string | null;

    telephone?: string | null;

    password: string;
}

export interface RegisterOutputDTO {

    id: string;

    nom: string;

    prenom: string;

    dateNaissance: string | null;

    volet: Volet;

    cin: string;

    adresse: string;

    email: string;

    pseudo?: string | null;

    telephone?: string | null;
}