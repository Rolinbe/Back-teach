// import {
//     PrismaClient,
//     Prisma,
//     FormationStatus,
//     FormationNiveau,
//     Volet
// } from "@prisma/client";

// import { Formation } from "../../domain/entities/Formation.js";
// import type { FormationGateway, CatalogueFilters } from "../../domain/gateways/formation_gateway.js";
// import type { PaginatedResult } from "../../shared/constant.js";

// export class FormationRepositoryPrisma implements FormationGateway {

//     private constructor(
//         private readonly prisma: PrismaClient
//     ) {}

//     public static create(prisma: PrismaClient) {
//         return new FormationRepositoryPrisma(prisma);
//     }

//     // ─────────────────────────────────────────────
//     // MAPPING (comme toPersistence UserRepository)
//     // ─────────────────────────────────────────────

//     private toPersistence(formation: Formation) {
//         return {
//             id: formation.id,
//             titre: formation.titre,
//             description: formation.description,
//             objectifs: formation.objectifs,

//             volet: formation.volet as Volet,
//             niveau: formation.niveau as FormationNiveau,
//             statut: formation.statut as FormationStatus,

//             dureeEstimee: formation.dureeEstimee,
//             imageUrl: formation.imageUrl ?? null,
//             previewUrl: formation.previewUrl ?? null,

//             createurId: formation.createurId ?? null,
//             validateurId: formation.validateurId ?? null,
//             dateValidation: formation.dateValidation ?? null,
//         };
//     }

//     private toDomain(raw: any): Formation {
//         return Formation.reconstitute({
//             id: raw.id,
//             titre: raw.titre,
//             description: raw.description,
//             objectifs: raw.objectifs ?? [],

//             volet: raw.volet,
//             niveau: raw.niveau,
//             statut: raw.statut,

//             dureeEstimee: raw.dureeEstimee,
//             imageUrl: raw.imageUrl,
//             previewUrl: raw.previewUrl,

//             createurId: raw.createurId,
//             validateurId: raw.validateurId,
//             dateValidation: raw.dateValidation,

//             totalInscrits: raw.totalInscrits,
//             noteMoyenne: raw.noteMoyenne,

//             createdAt: raw.createdAt,
//             updatedAt: raw.updatedAt,
//         });
//     }

//     // ─────────────────────────────────────────────
//     // SAVE (comme UserRepository.save)
//     // ─────────────────────────────────────────────

//     public async save(formation: Formation): Promise<Formation> {
//         const created = await this.prisma.formation.create({
//             data: this.toPersistence(formation)
//         });

//         return this.toDomain(created);
//     }

//     // ─────────────────────────────────────────────
//     // FIND BY ID
//     // ─────────────────────────────────────────────

//     public async findById(id: string): Promise<Formation | null> {
//         const formation = await this.prisma.formation.findUnique({
//             where: { id }
//         });

//         return formation ? this.toDomain(formation) : null;
//     }

//     // ─────────────────────────────────────────────
//     // FIND BY VOLET + PUBLIÉ
//     // ─────────────────────────────────────────────

//     public async findByIdAndVolet(
//         id: string,
//         volet: Volet
//     ): Promise<Formation | null> {

//         const formation = await this.prisma.formation.findFirst({
//             where: {
//                 id,
//                 volet,
//                 statut: FormationStatus.PUBLIE
//             }
//         });

//         return formation ? this.toDomain(formation) : null;
//     }

//     // ─────────────────────────────────────────────
//     // UPDATE
//     // ─────────────────────────────────────────────

//     public async update(formation: Formation): Promise<Formation> {

//         const updated = await this.prisma.formation.update({
//             where: { id: formation.id },

//             data: {
//                 titre: formation.titre,
//                 description: formation.description,
//                 objectifs: formation.objectifs,

//                 volet: formation.volet as Volet,
//                 niveau: formation.niveau as FormationNiveau,
//                 statut: formation.statut as FormationStatus,

//                 dureeEstimee: formation.dureeEstimee,
//                 imageUrl: formation.imageUrl ?? null,
//                 previewUrl: formation.previewUrl ?? null,

//                 validateurId: formation.validateurId ?? null,
//                 dateValidation: formation.dateValidation ?? null,

//                 updatedAt: new Date()
//             }
//         });

//         return this.toDomain(updated);
//     }

//     // ─────────────────────────────────────────────
//     // DELETE
//     // ─────────────────────────────────────────────

//     public async delete(id: string): Promise<void> {
//         await this.prisma.formation.delete({
//             where: { id }
//         });
//     }

//     // ─────────────────────────────────────────────
//     // BUSINESS METHOD
//     // ─────────────────────────────────────────────

//     public async incrementerInscrits(formationId: string): Promise<void> {
//         await this.prisma.formation.update({
//             where: { id: formationId },
//             data: {
//                 totalInscrits: {
//                     increment: 1
//                 }
//             }
//         });
//     }

//     // ─────────────────────────────────────────────
//     // LIST PAGINATED (OPTIONAL MAIS PRO PRE)
//     // ─────────────────────────────────────────────

//     public async findPublieesByVolet(
//         filters: CatalogueFilters
//     ): Promise<PaginatedResult<Formation>> {

//         const {
//             volet,
//             niveau,
//             search,
//             page = 1,
//             limit = 12,
//             sortBy = "createdAt",
//             sortOrder = "desc"
//         } = filters;

//         const skip = (page - 1) * limit;

//         const where: Prisma.FormationWhereInput = {
//             volet,
//             statut: FormationStatus.PUBLIE,

//             ...(niveau && { niveau }),

//             ...(search && {
//                 OR: [
//                     {
//                         titre: {
//                             contains: search,
//                             mode: "insensitive"
//                         }
//                     },
//                     {
//                         description: {
//                             contains: search,
//                             mode: "insensitive"
//                         }
//                     }
//                 ]
//             })
//         };

//         const [data, total] = await Promise.all([
//             this.prisma.formation.findMany({
//                 where,
//                 skip,
//                 take: limit,
//                 orderBy: {
//                     [sortBy]: sortOrder
//                 }
//             }),

//             this.prisma.formation.count({ where })
//         ]);

//         return {
//             data: data.map(this.toDomain),
//             total,
//             page,
//             limit,
//             totalPages: Math.ceil(total / limit),
//             hasNextPage: page * limit < total,
//             hasPrevPage: page > 1
//         };
//     }
// }