// src/domain/entities/module.entity.ts

import crypto from "crypto";

export interface ModuleProps {
    id: string;
    formationId: string;

    titre: string;
    description: string | null;

    ordre: number;
    duree: number;

    prerequisIds: string[];

    estGratuit: boolean;
    image?: string | null; 
    tuto?:   string | null;
      // RG-FO-012
        // RG-FO-012
    

    createdAt: Date;
    updatedAt: Date;

}

export class Module {

    private constructor(
        private readonly props: ModuleProps
    ) {}

    public static create(input: {
        formationId: string;

        titre: string;
        description?: string | null | undefined;

        ordre: number;
        duree: number;
        image?: string | null;
        tuto?: string | null;

        prerequisIds?: string[] | undefined;

        estGratuit?: boolean | undefined;
    }): Module {

        if (input.titre.trim().length < 3) {

            throw new Error(
                "Le titre du module est invalide"
            );
        }

        if (input.ordre <= 0) {

            throw new Error(
                "L'ordre du module doit être supérieur à 0"
            );
        }

        if (input.duree <= 0) {

            throw new Error(
                "La durée du module est invalide"
            );
        }

        return new Module({
            id: crypto.randomUUID(),

            formationId: input.formationId,

            titre: input.titre.trim(),

            description:
                input.description?.trim() ?? null,

            ordre: input.ordre,

            duree: input.duree,
            image: input.image ?? null,
            tuto: input.tuto ?? null,

            prerequisIds:
                input.prerequisIds ?? [],

            estGratuit:
                input.estGratuit ?? false,

            createdAt: new Date(),

            updatedAt: new Date(),
        });
    }

    public static reconstitute(props: ModuleProps): Module {
       return new Module(props);
     }

    get id() {
        return this.props.id;
    }

    get formationId() {
        return this.props.formationId;
    }

    get titre() {
        return this.props.titre;
    }

    get description() {
        return this.props.description;
    }

    get ordre() {
        return this.props.ordre;
    }

    get duree() {
        return this.props.duree;
    }

    get prerequisIds() {
        return this.props.prerequisIds;
    }

    get estGratuit() {
        return this.props.estGratuit;
    }

    get createdAt() {
        return this.props.createdAt;
    }

    get updatedAt() {
        return this.props.updatedAt;
    }
    get image(){ return this.props.image;}
    get tuto(){return this.props.tuto;}

    public estAccessible(
        modulesCompletes: string[]
    ): boolean {

        if (
            this.props.prerequisIds.length === 0
        ) {

            return true;
        }

        return this.props.prerequisIds.every(
            (moduleId) =>
                modulesCompletes.includes(
                    moduleId
                )
        );
    }

    public update(props: Partial<{
    titre: string;
    description: string | null;

    ordre: number;
    duree: number;

    prerequisIds: string[];

    estGratuit: boolean;

    image: string | null;
    tuto: string | null;
}>): Module {

    return Module.reconstitute({
        id: this.props.id,

        formationId: this.props.formationId,

        titre:
            props.titre?.trim() ??
            this.props.titre,

        description:
            props.description !== undefined
                ? props.description
                : this.props.description,

        ordre:
            props.ordre ??
            this.props.ordre,

        duree:
            props.duree ??
            this.props.duree,

        prerequisIds:
            props.prerequisIds ??
            this.props.prerequisIds,

        estGratuit:
            props.estGratuit ??
            this.props.estGratuit,

        image:
            props.image !== undefined
                ? props.image
                : this.props.image ?? null,

        tuto:
            props.tuto !== undefined
                ? props.tuto
                : this.props.tuto ?? null,

        createdAt:
            this.props.createdAt,

        updatedAt:
            new Date(),
    });
}

    public toPublic() {

        return {
            id: this.props.id,

            formationId:
                this.props.formationId,

            titre: this.props.titre,

            description:
                this.props.description,

            ordre: this.props.ordre,

            duree: this.props.duree,

            prerequisIds:
                this.props.prerequisIds,
            image: this.props.image,
            tuto: this.props.tuto,

            estGratuit:
                this.props.estGratuit,

            createdAt:
                this.props.createdAt,
        };
    }
}