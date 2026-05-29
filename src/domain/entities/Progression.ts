// src/domain/entities/progression.entity.ts

import crypto from "crypto";

import {
    NIVEAU_PROGRESSION,
    SEUILS_PROGRESSION,
    type NiveauProgression
} from "../../shared/constant.js";

export interface ProgressionModule {

    moduleId: string;

    estComplete: boolean;

    estDebloque: boolean;

    tempsPasseMin: number;

    quizReussi: boolean;

    completedAt?: Date | null;
}

export interface ProgressionProps {

    id: string;

    userId: string;

    formationId: string;

    pourcentage: number;

    niveau: NiveauProgression;

    validationMentor: boolean;

    dateDebut: Date;

    dateFin: Date | null;

    modules: ProgressionModule[];

    createdAt: Date;

    updatedAt: Date;
}

export class Progression {

    private constructor(
        private readonly props: ProgressionProps
    ) {}

    public static create(input: {

        userId: string;

        formationId: string;

        premierModuleId: string;
    }): Progression {

        return new Progression({

            id: crypto.randomUUID(),

            userId: input.userId,

            formationId:
                input.formationId,

            pourcentage: 0,

            niveau:
                NIVEAU_PROGRESSION.NON_DEMARRE,

            validationMentor: false,

            dateDebut: new Date(),

            dateFin: null,

            modules: [
                {
                    moduleId:
                        input.premierModuleId,

                    estComplete: false,

                    estDebloque: true,

                    tempsPasseMin: 0,

                    quizReussi: false,
                },
            ],

            createdAt: new Date(),

            updatedAt: new Date(),
        });
    }

    public static reconstitute(
        props: ProgressionProps
    ): Progression {

        return new Progression(props);
    }

    get id() {
        return this.props.id;
    }

    get userId() {
        return this.props.userId;
    }

    get formationId() {
        return this.props.formationId;
    }

    get pourcentage() {
        return this.props.pourcentage;
    }

    get niveau() {
        return this.props.niveau;
    }

    get modules() {
        return this.props.modules;
    }

    public calculerPourcentage(): number {

        const total =
            this.props.modules.length;

        if (total === 0) {

            return 0;
        }

        const completes =
            this.props.modules.filter(
                (module) =>
                    module.estComplete &&
                    module.quizReussi
            ).length;

        return Math.round(
            (completes / total) * 100
        );
    }

    public calculerNiveau(
        pourcentage: number
    ): NiveauProgression {

        if (
            pourcentage >=
            SEUILS_PROGRESSION.COMPLETE
        ) {

            return NIVEAU_PROGRESSION.COMPLETE;
        }

        if (
            pourcentage >=
            SEUILS_PROGRESSION.AVANCE
        ) {

            return NIVEAU_PROGRESSION.AVANCE;
        }

        if (
            pourcentage >=
            SEUILS_PROGRESSION.INTERMEDIAIRE
        ) {

            return NIVEAU_PROGRESSION.INTERMEDIAIRE;
        }

        if (
            pourcentage >=
            SEUILS_PROGRESSION.DEBUTANT
        ) {

            return NIVEAU_PROGRESSION.DEBUTANT;
        }

        return NIVEAU_PROGRESSION.NON_DEMARRE;
    }

    public validerModule(
        moduleId: string
    ): Progression {

        const modules =
            this.props.modules.map(
                (module) => {

                    if (
                        module.moduleId !==
                        moduleId
                    ) {

                        return module;
                    }

                    return {

                        ...module,

                        estComplete: true,

                        quizReussi: true,

                        completedAt:
                            new Date(),
                    };
                }
            );

        const pourcentage =
            this.calculerPourcentageDepuisModules(
                modules
            );

        const niveau =
            this.calculerNiveau(
                pourcentage
            );

        return Progression.reconstitute({

            ...this.props,

            modules,

            pourcentage,

            niveau,

            dateFin:
                pourcentage === 100
                    ? new Date()
                    : null,

            updatedAt: new Date(),
        });
    }

    public peutObtenirCertificat(): boolean {

        return (
            this.props.pourcentage >= 100 &&
            this.props.validationMentor
        );
    }

    private calculerPourcentageDepuisModules(
        modules: ProgressionModule[]
    ): number {

        const total = modules.length;

        if (total === 0) {

            return 0;
        }

        const completes =
            modules.filter(
                (module) =>
                    module.estComplete &&
                    module.quizReussi
            ).length;

        return Math.round(
            (completes / total) * 100
        );
    }

    public toPublic() {

        return {

            id: this.props.id,

            userId: this.props.userId,

            formationId:
                this.props.formationId,

            pourcentage:
                this.props.pourcentage,

            niveau: this.props.niveau,

            validationMentor:
                this.props.validationMentor,

            dateDebut:
                this.props.dateDebut,

            dateFin:
                this.props.dateFin,

            modules:
                this.props.modules,
        };
    }
}