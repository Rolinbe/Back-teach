import { FormationNiveau, Volet } from "../../shared/constant";



export type CreateFormationInputDTO = {
    titre: string;
    description: string;
    objectifs: string[];

    volet: Volet;
    niveau: FormationNiveau;

    dureeEstimee: number;

    imageUrl?: string;
    previewUrl?: string;

    createurId: string;
};

export type CreateFormationOutputDTO = {
    id: string;
    titre: string;
    description: string;
    objectifs: string[];

    volet: Volet;
    niveau: FormationNiveau;

    statut: string;
    dureeEstimee: number;

    createdAt: Date;
};