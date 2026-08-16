import { Support } from "../../domain/entities/Support.js";
import type { SupportGateway } from "../../domain/gateways/support.gateway.js";
import type { CreateSupportInputDTO, CreateSupportOutputDTO } from "../../domain/dtos/support.dtos.js";
import { TYPE_SUPPORT, ACCESSLEVEL, type TypeSupport, type AccessLevel } from "../../shared/constant.js";

export class CreateSupportUseCase {
  private constructor(
    private readonly supportGateway: SupportGateway,
    // optional cache invalidator callback (e.g. coursRepository.clearCache)
    private readonly invalidateCoursCache?: (moduleId?: string) => void
  ) {}

  public static create(supportGateway: SupportGateway, invalidateCoursCache?: (moduleId?: string) => void) {
    return new CreateSupportUseCase(supportGateway, invalidateCoursCache);
  }

  public async execute(dto: CreateSupportInputDTO): Promise<CreateSupportOutputDTO> {
    // RG-TS-001 : Titre valide
    if (!dto.titre || dto.titre.trim().length < 3) {
      throw new Error("Le titre du support doit contenir au moins 3 caractères");
    }

    // RG-TS-002 : URL Cloudinary
    if (!dto.urlFichier.startsWith("https://res.cloudinary.com/")) {
      throw new Error("Le support doit provenir de Cloudinary");
    }

    const isVideo = dto.type === TYPE_SUPPORT.VIDEO;
    const isPdf = dto.type === TYPE_SUPPORT.PDF;
    const isAudio = dto.type === TYPE_SUPPORT.AUDIO;
    const isPpt = dto.type === TYPE_SUPPORT.PPT || dto.type === TYPE_SUPPORT.PPTX;

    // RG-TS-003 : Contraintes vidéo
    if (isVideo && !dto.dureeSecondes) {
      throw new Error("La durée est requise pour une vidéo");
    }
    if (isVideo && dto.dureeSecondes && dto.dureeSecondes > 3600) {
      throw new Error("Une vidéo ne peut pas dépasser 60 minutes");
    }

    // RG-TS-004 : Contraintes PDF
    if (isPdf && dto.tailleMo && dto.tailleMo > 50) {
      throw new Error("Un PDF ne peut pas dépasser 50 Mo");
    }

    // RG-TS-005 : Contraintes PPT/PPTX
    if (isPpt && dto.tailleMo && dto.tailleMo > 100) {
      throw new Error("Un PPT/PPTX ne peut pas dépasser 100 Mo");
    }

    // RG-TS-006 : Contraintes audio
    if (isAudio && dto.dureeSecondes && dto.dureeSecondes > 1800) {
      throw new Error("Un audio ne peut pas dépasser 30 minutes");
    }
    if (isAudio && dto.tailleMo && dto.tailleMo > 100) {
      throw new Error("Un fichier audio ne peut pas dépasser 100 Mo");
    }

    // Create support with version set to 1 (initial version)
    const support = Support.create({
      coursId: dto.coursId,
      titre: dto.titre,
      titreMg: dto.titreMg ?? null,
      description: dto.description,
      descriptionMg: dto.descriptionMg ?? null,
      type: dto.type as TypeSupport,
      urlFichier: dto.urlFichier,
      mimeType: dto.mimeType,
      tailleMo: dto.tailleMo,
      dureeSecondes: dto.dureeSecondes,
      ordre: dto.ordre,
      version: 1, // Initial version is always 1
      accessLevel: (dto.accessLevel as AccessLevel) ?? ACCESSLEVEL.FREE,
    });

    const saved = await this.supportGateway.save(support);

    // Invalider le cache des cours afin que les supports fraîchement ajoutés
    // soient immédiatement visibles côté apprenant.
    try {
      this.invalidateCoursCache?.();
    } catch (e) {
      // Ne pas planter la création si l'invalidation échoue
      console.warn("Erreur lors de l'invalidation du cache des cours:", e);
    }

    return {
      id: saved.id,
      coursId: saved.coursId,
      titre: saved.titre,
      titreMg: saved.titreMg,
      description: saved.description,
      descriptionMg: saved.descriptionMg,
      type: saved.type,
      urlFichier: saved.urlFichier,
      mimeType: saved.mimeType,
      tailleMo: saved.tailleMo,
      dureeSecondes: saved.dureeSecondes,
      ordre: saved.ordre,
      isStreamable: saved.isStreamable,
      isOfflineAllowed: saved.isOfflineAllowed,
      accessLevel: saved.accessLevel,
      status: saved.status,
      version: saved.version, // This will be 1
      createdAt: saved.createdAt,
    };
  }
}