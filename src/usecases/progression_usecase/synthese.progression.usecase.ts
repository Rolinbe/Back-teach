// src/usecases/progression_usecase/synthese.progression.usecase.ts

import type { ProgressionGateway, ProgressionSynthRaw } from "../../domain/gateways/progression.gateway.js";

type EvenementHistorique = {
  date: string;
  type:
    | "INSCRIPTION"
    | "COURS_LU"
    | "QUIZ"
    | "FORMATION_TERMINEE"
    | "CERTIFICAT";
  titre: string;
  detail: string | null;
  formationTitre: string | null;
};

export class SyntheseProgressionUseCase {
  private constructor(private readonly progressionGateway: ProgressionGateway) {}

  public static create(progressionGateway: ProgressionGateway): SyntheseProgressionUseCase {
    return new SyntheseProgressionUseCase(progressionGateway);
  }

  public async execute(userId: string) {
    const data = await this.progressionGateway.getSyntheseData(userId);

    const coursParFormation = new Map<string, Map<string, string>>(); // formationId -> moduleId -> moduleTitre
    const coursParId = new Map<string, { titre: string; moduleTitre: string; formationId: string }>();
    for (const c of data.cours) {
      coursParId.set(c.id, {
        titre: c.titre,
        moduleTitre: c.module.titre,
        formationId: c.module.formationId,
      });
      const modules = coursParFormation.get(c.module.formationId) ?? new Map<string, string>();
      modules.set(c.module.id, c.module.titre);
      coursParFormation.set(c.module.formationId, modules);
    }

    // ── Formations suivies (progression par formation) ──
    const formations = data.progressions.map((p) => {
      const coursProgressions = p.coursProgressions ?? {};
      const coursIds = data.cours
        .filter((c) => c.module.formationId === p.formationId)
        .map((c) => c.id);
      const coursLus = coursIds.filter((id) => coursProgressions[id]?.lu === true);
      const coursLusCount = coursLus.length;
      const totalCours = coursIds.length;

      // modules complets = modules dont tous les cours sont lus
      const modulesOfFormation = coursParFormation.get(p.formationId) ?? new Map<string, string>();
      const coursParModule = new Map<string, string[]>();
      for (const c of data.cours) {
        if (c.module.formationId !== p.formationId) continue;
        const list = coursParModule.get(c.module.id) ?? [];
        list.push(c.id);
        coursParModule.set(c.module.id, list);
      }
      let modulesCompletes = 0;
      for (const [moduleId, moduleCoursIds] of coursParModule) {
        void moduleId;
        if (moduleCoursIds.length > 0 && moduleCoursIds.every((id) => coursProgressions[id]?.lu === true)) {
          modulesCompletes += 1;
        }
      }

      const certificat = data.certificats.find((c) => c.formationId === p.formationId);

      return {
        formationId: p.formationId,
        titre: p.formation.titre,
        volet: p.formation.volet,
        pourcentage: Math.round(p.pourcentage),
        niveau: p.niveau,
        totalModules: modulesOfFormation.size || p.formation.nombreModules,
        modulesCompletes,
        totalCours,
        coursLus: coursLusCount,
        dureeEstimeeMin: p.formation.dureeEstimee,
        tempsTotalPasseMin: p.tempsTotalPasse,
        dateDebut: p.dateDebut.toISOString(),
        dateDerniereActivite: p.dateDerniereActivite.toISOString(),
        dateFin: p.dateFin ? p.dateFin.toISOString() : null,
        validationMentor: p.validationMentor,
        certificatObtenu: Boolean(certificat),
        certificatDate: certificat ? certificat.dateEmission.toISOString() : null,
      };
    });

    // ── Statistiques globales ──
    const totalCoursLus = formations.reduce((acc, f) => acc + f.coursLus, 0);
    const totalModulesCompletes = formations.reduce((acc, f) => acc + f.modulesCompletes, 0);
    const totalFormationsTerminees = formations.filter((f) => f.pourcentage >= 100).length;
    const totalTempsMin = formations.reduce((acc, f) => acc + f.tempsTotalPasseMin, 0);
    const progressionMoyenne = formations.length
      ? Math.round(formations.reduce((acc, f) => acc + f.pourcentage, 0) / formations.length)
      : 0;

    // ── Données pour le graphique (barres : progression par formation) ──
    const graphiqueParFormation = formations.map((f) => ({
      formationId: f.formationId,
      titre: f.titre,
      pourcentage: f.pourcentage,
      modulesCompletes: f.modulesCompletes,
      totalModules: f.totalModules,
      coursLus: f.coursLus,
      totalCours: f.totalCours,
    }));

    // ── Objectifs atteints (suivi progression) ──
    const quizsReussis = data.quizAttempts.filter((q) => q.reussi).length;
    const objectifs = [
      {
        libelle: "Suivre ta première formation",
        type: "FORMATIONS",
        valeur: formations.length,
        cible: 1,
      },
      {
        libelle: "Terminer ta première formation",
        type: "FORMATION_TERMINEE",
        valeur: totalFormationsTerminees,
        cible: 1,
      },
      {
        libelle: "Lire tes 10 premiers cours",
        type: "COURS_LUS",
        valeur: totalCoursLus,
        cible: 10,
      },
      {
        libelle: "Réussir ton premier quiz",
        type: "QUIZ_REUSSI",
        valeur: quizsReussis,
        cible: 1,
      },
      {
        libelle: "Atteindre 50 % de progression moyenne",
        type: "PROGRESSION_MOYENNE",
        valeur: progressionMoyenne,
        cible: 50,
      },
      {
        libelle: "Apprendre 5 heures",
        type: "TEMPS_MIN",
        valeur: Math.round(totalTempsMin / 60),
        cible: 5,
      },
    ].map((o) => ({
      ...o,
      atteint: o.valeur >= o.cible,
      progressionPct: Math.min(100, Math.round((o.valeur / o.cible) * 100)),
    }));

    // ── Historique d'apprentissage chronologique ──
    const historique: EvenementHistorique[] = [];

    for (const e of data.enrollments) {
      historique.push({
        date: e.enrolledAt.toISOString(),
        type: "INSCRIPTION",
        titre: `Inscription à « ${e.formation.titre} »`,
        detail: null,
        formationTitre: e.formation.titre,
      });
    }

    for (const p of data.progressions) {
      for (const [coursId, val] of Object.entries(p.coursProgressions ?? {})) {
        if (!val?.lu || !val?.luAt) continue;
        const info = coursParId.get(coursId);
        historique.push({
          date: val.luAt,
          type: "COURS_LU",
          titre: `Cours « ${info?.titre ?? "inconnu"} » lu`,
          detail: info ? `Module « ${info.moduleTitre} »` : null,
          formationTitre: p.formation.titre,
        });
      }
      if (p.dateFin) {
        historique.push({
          date: p.dateFin.toISOString(),
          type: "FORMATION_TERMINEE",
          titre: `Formation « ${p.formation.titre} » terminée`,
          detail: null,
          formationTitre: p.formation.titre,
        });
      }
    }

    for (const q of data.quizAttempts) {
      historique.push({
        date: q.date.toISOString(),
        type: "QUIZ",
        titre: `Quiz « ${q.quiz.titre} »${q.reussi ? " réussi" : " tenté"}`,
        detail: `${Math.round(q.pourcentage)} %${q.reussi ? " · réussi" : ""}`,
        formationTitre: q.quiz.module.formation.titre,
      });
    }

    for (const c of data.certificats) {
      historique.push({
        date: c.dateEmission.toISOString(),
        type: "CERTIFICAT",
        titre: `Certificat pour « ${c.formation.titre} »`,
        detail: null,
        formationTitre: c.formation.titre,
      });
    }

    historique.sort((a, b) => b.date.localeCompare(a.date));

    return {
      stats: {
        totalFormationsSuivies: formations.length,
        totalFormationsTerminees: totalFormationsTerminees,
        totalCoursLus,
        totalModulesCompletes,
        totalModules: formations.reduce((acc, f) => acc + f.totalModules, 0),
        totalQuizs: data.quizAttempts.length,
        totalQuizsReussis: quizsReussis,
        totalCertificats: data.certificats.length,
        progressionMoyenne,
        totalTempsMin,
      },
      formations,
      graphique: {
        parFormation: graphiqueParFormation,
      },
      objectifs,
      historique: historique.slice(0, 100),
    };
  }
}
