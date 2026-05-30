import { FormationNiveau, Volet } from "../../shared/constant";



export type CreateFormationInputDTO = {
    titre: string;
    description: string;
    objectifs: string[];

    volet: Volet;
    niveau: FormationNiveau;

    dureeEstimee: number;

    imageUrl: string | null;
    previewUrl: string | null;

    createurId: string;
};

export type CreateFormationOutputDTO = {
    id: string;
    titre: string;
    description: string;
    objectifs: string[];

    volet: Volet;
    niveau: FormationNiveau;
    imageUrl: string | null;
    previewUrl: string | null;
    statut: string;
    dureeEstimee: number;

    createdAt: Date;
};

export interface UpdateFormationDTO {

    formationId: string;

    titre?: string;

    description?: string;

    objectifs?: string[];

    volet?: Volet;

    niveau?: FormationNiveau;

    dureeEstimee?: number;

    imageUrl?: string;

    previewUrl?: string;
}