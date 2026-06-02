// infrastructure/repositories/support.repository.ts

import { SupportGateway, SupportQueryFilters } from "../../domain/gateways/support.gateway";
import { Support } from "../../domain/entities/Support";
import { PaginatedResult } from "../../shared/constant";
import { AccessLevel, Prisma, PrismaClient, SupportStatus, TypeSupport } from "@prisma/client";

export class SupportRepositoryPrisma implements SupportGateway {


  private constructor(private readonly prisma: PrismaClient){}

  public static create(prisma: PrismaClient){
    return new SupportRepositoryPrisma(prisma)
  }

  private toPersistence(support: Support){
   return {
    id: support.id,
    moduleId: support.moduleId,
    titre: support.titre,
    description: support.description,
    type: support.type as TypeSupport,
    status: support.status as SupportStatus,
    accessLevel: support.accessLevel as AccessLevel,
    urlFichier: support.urlFichier,
    mimeType: support.mimeType,
    tailleMo: support.tailleMo,
    dureeSecondes: support.dureeSecondes,
    ordre: support.ordre,
    createdAt: support.createdAt,
    updatedAt: support.updatedAt
   }



  }

  private toDomaine(raw: any): Support{
    return Support.reconstitute({
      id: raw.id,
      titre: raw.titre,
      moduleId: raw.moduleId,
      description: raw.description,
      type: raw.type,
      urlFichier:raw.urlFichier,
      mimeType: raw.mimeType ,
      tailleMo: raw.tailleMo,
      dureeSecondes: raw.dureeSecondes,
      ordre: raw.ordre,
      isStreamable: raw.isStreamable,
      isOfflineAllowed: raw.isOfflineAllowed,
      accessLevel: raw.accessLevel,
      status: raw.status,
      isDownloadable: raw.isDownloadable,
      version: raw.version,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt
    })
  }

  // async create(support: Support): Promise<Support> {

  //   const created = await prisma.support.create({
  //     data: {
  //       id: support.id,
  //       moduleId: support.moduleId,
  //       titre: support.titre,
  //       type: support.type,
  //       urlFichier: support.urlFichier,
  //       mimeType: null,
  //       tailleMo: null,
  //       dureeSecondes: null,
  //       ordre: 1,
  //       horsConnexionAutorise: support.isOfflineAllowed,
  //       createdAt: new Date(),
  //       updatedAt: new Date(),
  //     }
  //   });

  //   return Support.reconstitute(created as any);
  // }



public async create(support: Support): Promise<Support>{
      const created = await this.prisma.support.create({
        data: this.toPersistence(support)
      })
      return this.toDomaine(created)
}

  async findById(id: string): Promise<Support | null> {

    const support = await this.prisma.support.findUnique({
      where: { id }
    });

    if (!support) return null;

    return Support.reconstitute(support as any);
  }

  async findByModuleId(moduleId: string): Promise<Support[]> {

    const supports = await this.prisma.support.findMany({
      where: { moduleId }
    });

    return supports.map(s => Support.reconstitute(s as any));
  }

  async update(support: Support): Promise<Support> {

    const updated = await this.prisma.support.update({
      where: { id: support.id },
      data: {
        titre: support.titre,
        urlFichier: support.urlFichier,
        updatedAt: new Date(),
      }
    });

    return Support.reconstitute(updated as any);
  }

  async delete(id: string): Promise<void> {

    await this.prisma.support.delete({
      where: { id }
    });
  }

  // async findAll(): Promise<Support[]> {

  //   const supports = await prisma.support.findMany();

  //   return supports.map(s => Support.reconstitute(s as any));
  // }

  public async findAll(
    filters: SupportQueryFilters = {}
  ): Promise<PaginatedResult<Support>> {
  
      const {
          type,
          accesslevel,
          search,
          status,
          page = 1,
          limit = 12,
          sortBy = "createdAt",
          sortOrder = "desc"
      } = filters;
  
      const skip = (page - 1) * limit;
  
      const where: Prisma.FormationWhereInput = {
          ...(type && { type }),
          ...(status && { status }),
          ...(accesslevel && { accesslevel }),
  
          ...(search && {
              OR: [
                  {
                      titre: {
                          contains: search,
                          mode: "insensitive"
                      }
                  },
                  {
                      description: {
                          contains: search,
                          mode: "insensitive"
                      }
                  }
              ]
          })
      };
  
      const [data, total] = await Promise.all([
          this.prisma.formation.findMany({
              where,
              skip,
              take: limit,
              orderBy: {
                  [sortBy]: sortOrder
              }
          }),
  
          this.prisma.formation.count({ where })
      ]);
  
      return {
          data: data.map(f => this.toDomaine(f)),
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
          hasNextPage: page * limit < total,
          hasPrevPage: page > 1
      };
  }
  

}