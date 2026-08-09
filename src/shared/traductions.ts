// src/shared/traductions.ts
// Dictionnaire de traduction Français -> Malagasy (US-023).
// Les clés sont les libellés français ; la locale FR est l'identité.

export type Locale = "FR" | "MG";

export const I18N_VERSION = "1.0.0";

export const TRADUCTIONS_MG: Record<string, string> = {
  // ─── Navigation ───
  "Tableau de bord": "Fandraketana",
  Formations: "Fiofanana",
  Progression: "Fandrosoana",
  Certificats: "Taratasy fanamarinana",
  Récompenses: "Valisoa",
  "Hors-ligne": "Tsy an-tserasera",
  Calendrier: "Kalandrie",
  Mentorat: "Fanoroana",
  Portfolio: "Portfolio",
  "Forum Club": "Forum Club",
  Notifications: "Fampandrenesana",
  Profil: "Mombamomba",
  "Se déconnecter": "Fialàna",
  "Mon espace": "Toerako",
  "Espace mentor": "Toeran'ny mpanolotsaina",
  Administration: "Fitantanana",
  "Mes apprenants": "Mpianatro",
  Feedback: "Tamberi-kevitra",
  Contenus: "Votoaty",
  Utilisateurs: "Mpampiasa",
  "Cours & Supports": "Fanofanana & Fanohanana",
  Paiements: "Fandoavana",
  Statistiques: "Antontan'isa",
  "Journal d'audit": "Boky fanaraha-maso",

  // ─── Header / commun ───
  "Rechercher une formation, un module…": "Mitady fiofanana na modily…",
  Déconnexion: "Fialàna",
  Plateforme: "Platiforma",

  // ─── PageHeader principaux ───
  "Bon retour": "Tongasoa indray",
  "Explorer et suivre tes formations, récompenses et certificats.":
    "Hijery sy hanaraka ny fiofananao, valisoa ary taratasy fanamarinana.",
  "Tes formations": "Ny fiofananao",
  "Ton avancée dans chaque formation, module par module.":
    "Ny fandrosoanao isaky ny fiofanana, isaky ny modily.",
  "Tes certificats et leur vérification en ligne.":
    "Ny taratasy fanamarinanao sy ny fanamarinana azy an-tserasera.",
  "Tes badges et récompenses gagnés en progressant.":
    "Ny fiarovan-tenanao sy valisoanao azon'ny fandrosoana.",
  "Consulte ton calendrier et tes rendez-vous de coaching.":
    "Jereo ny kalandrieo sy ny fotoana fiaraha-miasa.",
  "Discute avec ton mentor et planifie tes rendez-vous de coaching.":
    "Miresaha amin'ny mpanolotsainao ary alamino ny fotoanany.",
  "Présente tes projets et ton parcours.":
    "Asehoy ny tetikasanao sy ny dianao.",
  "Echange avec les autres membres du club.":
    "Mifanakalo hevitra amin'ny mpikambana hafa ao amin'ny klioba.",
  "Tes alertes et mises à jour.":
    "Ny fanairana sy vaovao ho anao.",
  "Gère tes informations personnelles.":
    "Karohy ny mombamomba anao.",

  // ─── Tableau de bord ───
  "Reprends exactement là où tu t'es arrêté.":
    "Tohizo avy hatrany ny toerana nitsaharanao.",
  "Continuer mes formations": "Hanohy ny fiofanako",
  "Voir mes formations": "Hijery ny fiofanako",
  "Inscrits": "Voasoratra",
  "Cours": "Fizarana",
  "Mentors": "Mpanolotsaina",

  // ─── Pages principales ───
  "Catalogue de formations": "Katalaograman'ny fiofanana",
  "Nouveaux contenus ajoutés chaque semaine.":
    "Votoaty vaovao ampiana isan-kerinandro.",
  "Ton XP, tes badges et le classement de la communauté.":
    "Ny XP-nao, ny fiarovan-tenanao ary ny laharanao amin'ny vondrom-piarahamonina.",
  "Mets en avant tes projets et partage-les avec la communauté.":
    "Asehoy ny tetikasanao ary zaràro amin'ny vondrom-piarahamonina.",
  "Échange avec la communauté : questions, conseils et projets.":
    "Mifanakalo hevitra amin'ny vondrom-piarahamonina: fanontaniana, torohevitra ary tetikasa.",
  "Forum Club TEACH": "Forum Club TEACH",
  "Tes attestations de réussite et leur vérification.":
    "Ny taratasy fanamarinanao sy ny fanamarinana azy.",
  "Accès hors-ligne": "Fidirana tsy an-tserasera",
  "Tes supports téléchargés restent consultables sans connexion internet.":
    "Ny zavatra nindramanao dia azo jerena na dia tsy misy aterineto aza.",
  "Ma progression": "Ny fandrosoako",
  "Suivi de tes formations et compétences validées.":
    "Fanaraha-maso ny fiofananao sy ny fahaizana voamarina.",
  "Mon profil": "Mombamomba ahy",
  "Suivi et accompagnement individuel.":
    "Fanaraha-maso sy fanohanana isam-batan'olona.",
  "Mes certificats": "Ny taratasy fanamarinako",
  "Tes prochaines sessions et consignes de mentors.":
    "Ny fotoam-pivoriana sy baiko ho avy avy amin'ny mpanolotsaina.",
  "Publie des consignes et des sessions pour tes apprenants.":
    "Avoaka ny baiko sy ny fotoam-pivoriana ho an'ny mpianatrao.",
  "Tes alertes, messages et rappels.":
    "Ny fanairana, hafatra ary fampahatsiahivana ho anao.",

  // ─── Rapport d'insertion (US-022) ───
  "Rapport d'insertion professionnelle": "Tatitry ny fampidirana asa",
  "Analyse de l'insertion professionnelle des apprenants.":
    "Fandinihana ny fampidirana asa ataon'ny mpianatra.",
  "Terminés": "Vita",
  "Certifiés": "Mana-marinana",
  "Taux de complétion": "Tahan'ny fahavitana",
  "Taux d'insertion": "Tahan'ny fampidirana asa",
  "Validation mentor": "Fanamarinan'ny mpanolotsaina",
  "Exporter le rapport": "Avereno ny tatitra",
  "Envoyer au Product Owner": "Alefaso any amin'ny Product Owner",
  "Rapport envoyé au Product Owner.": "Nalefa tany amin'ny Product Owner ny tatitra.",
};
