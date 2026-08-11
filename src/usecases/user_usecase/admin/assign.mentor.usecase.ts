// src/usecases/user_usecase/admin/assign.mentor.usecase.ts

import type { PrismaClient } from "@prisma/client";

export interface AssignMentorResult {
  apprenantId: string;
  mentorId: string | null;
}

export class AssignMentorUseCase {
  private constructor(private readonly prisma: PrismaClient) {}

  public static create(prisma: PrismaClient): AssignMentorUseCase {
    return new AssignMentorUseCase(prisma);
  }

  public async execute(apprenantId: string, mentorId: string | null): Promise<AssignMentorResult> {
    const apprenant = await this.prisma.user.findUnique({
      where: { id: apprenantId },
      select: { id: true, role: true },
    });

    if (!apprenant) {
      throw new Error("Apprenant non trouvé");
    }

    if (mentorId === null) {
      await this.prisma.user.update({
        where: { id: apprenantId },
        data: { mentorId: null },
      });
      return { apprenantId, mentorId: null };
    }

    const mentor = await this.prisma.user.findUnique({
      where: { id: mentorId },
      select: { id: true, role: true },
    });

    if (!mentor) {
      throw new Error("Mentor non trouvé");
    }
    if (mentor.role !== "MENTOR") {
      throw new Error("La cible doit être un utilisateur avec le rôle MENTOR");
    }

    await this.prisma.user.update({
      where: { id: apprenantId },
      data: { mentorId },
    });

    return { apprenantId, mentorId };
  }
}
