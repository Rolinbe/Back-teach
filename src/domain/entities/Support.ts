// src/domain/entities/support.entity.ts

import crypto from "crypto";

import {
    SUPPORTS_OFFLINE,
    TYPE_SUPPORT,
    type TypeSupport
} from "../../shared/constant";

export interface SupportProps {

    id: string;

    moduleId: string;

    titre: string;

    type: TypeSupport;

    urlFichier: string;

    horsConnexionAutorise: boolean;

    tailleMo: number | null;

    dureeSecondes: number | null;

    ordre: number;

    createdAt: Date;

    updatedAt: Date;
}

export class Support {

    private constructor(
        private readonly props: SupportProps
    ) {}

    public static create(input: {

        moduleId: string;

        titre: string;

        type: TypeSupport;

        urlFichier: string;

        horsConnexionAutorise?: boolean;

        tailleMo?: number | null;

        dureeSecondes?: number | null;

        ordre: number;
    }): Support {

        if (
            input.titre.trim().length < 3
        ) {

            throw new Error(
                "Titre du support invalide"
            );
        }

        if (
            input.horsConnexionAutorise &&
            !SUPPORTS_OFFLINE.includes(
                input.type
            )
        ) {

            throw new Error(
                "Ce support ne peut pas être téléchargé"
            );
        }

        if (
            input.type === TYPE_SUPPORT.VIDEO &&
            input.horsConnexionAutorise
        ) {

            throw new Error(
                "Les vidéos ne sont pas téléchargeables"
            );
        }

        return new Support({

            id: crypto.randomUUID(),

            moduleId: input.moduleId,

            titre: input.titre.trim(),

            type: input.type,

            urlFichier:
                input.urlFichier,

            horsConnexionAutorise:
                input.horsConnexionAutorise ??
                false,

            tailleMo:
                input.tailleMo ?? null,

            dureeSecondes:
                input.dureeSecondes ?? null,

            ordre: input.ordre,

            createdAt: new Date(),

            updatedAt: new Date(),
        });
    }

    public static reconstitute(
        props: SupportProps
    ): Support {

        return new Support(props);
    }

    get id() {
        return this.props.id;
    }

    get moduleId() {
        return this.props.moduleId;
    }

    get titre() {
        return this.props.titre;
    }

    get type() {
        return this.props.type;
    }

    get urlFichier() {
        return this.props.urlFichier;
    }

    get horsConnexionAutorise() {
        return this.props.horsConnexionAutorise;
    }

    get tailleMo() {
        return this.props.tailleMo;
    }

    get dureeSecondes() {
        return this.props.dureeSecondes;
    }

    get ordre() {
        return this.props.ordre;
    }

    public estDisponibleOffline(
        abonnementActif: boolean
    ): boolean {

        return (
            abonnementActif &&
            this.props.horsConnexionAutorise
        );
    }

    public toPublic() {

        return {

            id: this.props.id,

            moduleId:
                this.props.moduleId,

            titre: this.props.titre,

            type: this.props.type,

            urlFichier:
                this.props.urlFichier,

            ordre: this.props.ordre,

            dureeSecondes:
                this.props.dureeSecondes,

            horsConnexionAutorise:
                this.props.horsConnexionAutorise,
        };
    }
}