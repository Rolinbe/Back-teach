// main.ts

import { prisma } from "./package/prisma/prisma.js";
import { ApiExpress } from "./infrastructure/api/express/api.express.js";

// AUTH / USERS
import { UserRepositoryPrisma } from "./infrastructure/repositories/user.repository.js";
import { Argon2Hasher } from "./infrastructure/security/argon2-hasher.js";
import { JwtService } from "./infrastructure/security/jwt.service.js";
import { UpdateFormationUseCase } from "./usecases/formation_usecase/update.formation.usecase.js";
import { UpdateFormationRoute } from "./infrastructure/api/express/routes/formation/update.formation.route.js";
import { SubmitFormationUseCase } from "./usecases/formation_usecase/submit.formation.usecase.js";
import { SubmitFormationRoute } from "./infrastructure/api/express/routes/formation/submit.formation.route.js";
import { FormationWorkflowUseCase } from "./usecases/formation_usecase/formation.workflow.usecase.js";
import { FormationWorkflowRoute } from "./infrastructure/api/express/routes/formation/formation.workflow.route.js";
import { HttpMethod } from "./infrastructure/api/express/routes/route.js";
import { UpdateProfileUseCase } from "./usecases/user_usecase/update.profil.usecase.js";
import { RegisterUseCase } from "./usecases/auth_usecase/register.usecase.js";
import { UpdateProfileRoute } from "./infrastructure/api/express/routes/user/update.profil.route.js";
import { LoginUsecase } from "./usecases/auth_usecase/login.usecase.js";
import { RefreshUsecase } from "./usecases/auth_usecase/refresh.usecase.js";
import { LogoutUsecase } from "./usecases/auth_usecase/logout.usecase.js";
import { UpdateUserUseCase } from "./usecases/user_usecase/admin/update.user.usecase.js";
import { UpdateUserRoute } from "./infrastructure/api/express/routes/admin/update.user.route.js";
import { CreateModuleUseCase } from "./usecases/module_usecase/create_module_usecase.js";
import { CreateModuleRoute } from "./infrastructure/api/express/routes/module/create.module.route.js";
import { ModuleRepositoryPrisma } from "./infrastructure/repositories/module.repository.js";

import { RegisterUserRoute } from "./infrastructure/api/express/routes/auth/register-user.route.js";
import { LoginRoute } from "./infrastructure/api/express/routes/auth/login.route.js";
import { RefreshRoute } from "./infrastructure/api/express/routes/auth/refresh.route.js";
import { LogoutRoute } from "./infrastructure/api/express/routes/auth/logout.route.js";

import { ProfileRoute } from "./infrastructure/api/express/routes/user/profil.route.js";
import {seedSystemUsers} from "./startup/seed.js"
// FORMATION


import { ListUserFormationsUseCase } from "./usecases/formation_usecase/list.user.formation.usecase.js";
import { ListUserFormationsRoute } from "./infrastructure/api/express/routes/formation/list.user.formation.route.js";
import { FormationRepositoryPrisma } from "./infrastructure/repositories/formation.repository.js";
import { CreateFormationUseCase } from "./usecases/formation_usecase/create.formation.usecase.js";
import { CreateFormationRoute } from "./infrastructure/api/express/routes/formation/create.formation.route.js";
import { ListFormationUseCase } from "./usecases/formation_usecase/list.formation.usecase.js";
import { ListFormationRoute } from "./infrastructure/api/express/routes/formation/list.formation.route.js";
import { GetDetailFormationUseCase } from "./usecases/formation_usecase/detail.formation.usecase.js";
import { DetailFormationRoute } from "./infrastructure/api/express/routes/formation/detail.formation.route.js";
import { GetProfileUsecase } from "./usecases/user_usecase/profile.usecase.js";
import { DeleteFormationUseCase } from "./usecases/formation_usecase/delete.formation.usecase.js";
import { DeleteFormationRoute } from "./infrastructure/api/express/routes/formation/delete.formation.route.js";
import { ListModuleUseCase } from "./usecases/module_usecase/list.module.usecase.js";
import { ListModuleRoute } from "./infrastructure/api/express/routes/module/list.module.route.js";
import { GetDetailModuleUseCase } from "./usecases/module_usecase/detail.module.usecase.js";
import { DetailModuleRoute } from "./infrastructure/api/express/routes/module/detail.module.route.js";
import { UpdateModuleUseCase } from "./usecases/module_usecase/update.module.usecase.js";
import { UpdateModuleRoute } from "./infrastructure/api/express/routes/module/update.module.route.js";
import { DeleteModuleUseCase } from "./usecases/module_usecase/delete.module.usecase.js";
import { DeleteModuleRoute } from "./infrastructure/api/express/routes/module/delete.module.route.js";
import { SupportRepositoryPrisma } from "./infrastructure/repositories/support.repository.js";
import { CreateSupportUseCase } from "./usecases/support_usecase/.create.support.usecase.js";
import { CreateSupportRoute } from "./infrastructure/api/express/routes/support/add.support.route.js";
import { ListSupportUsecase } from "./usecases/support_usecase/list.support.usecase.js";
import { ListSupportRoute } from "./infrastructure/api/express/routes/support/list.support.route.js";
import { CoursRepositoryPrisma } from "./infrastructure/repositories/cours.repository.js";
import { CreateCoursUseCase } from "./usecases/cours_usecase/create.cours.usecase.js";
import { ListCoursUseCase } from "./usecases/cours_usecase/list.cours.usecase.js";
import { CoursUnlockService } from "./usecases/cours_usecase/cours.unlock.service.js";
import { DetailCoursUseCase } from "./usecases/cours_usecase/list.detail.cours.js";
import { UpdateCoursUseCase } from "./usecases/cours_usecase/update.cours.usecase.js";
import { DeleteCoursUseCase } from "./usecases/cours_usecase/delete.cours.usecase.js";
import { MarkCoursVuUseCase } from "./usecases/cours_usecase/mark.cours.vu.usecase.js";
import { SaveSupportProgressionUseCase } from "./usecases/cours_usecase/save.support.progression.usecase.js";
import { CreateCoursRoute } from "./infrastructure/api/express/routes/cours/create.cours.route.js";
import { ListCoursRoute } from "./infrastructure/api/express/routes/cours/list.cours.route.js";
import { CheckCoursAccessRoute, DetailCoursRoute } from "./infrastructure/api/express/routes/cours/list.detail.cours.route.js";
import { UpdateCoursRoute } from "./infrastructure/api/express/routes/cours/update.cours.route.js";
import { DeleteCoursRoute } from "./infrastructure/api/express/routes/cours/delete.cours.route.js";
import { MarkCoursVuRoute } from "./infrastructure/api/express/routes/cours/mark.vu.cours.route.js";
import { SaveSupportProgressionRoute } from "./infrastructure/api/express/routes/cours/save.support.progression.route.js";
import { DeleteUserUseCase } from "./usecases/user_usecase/admin/delete.user.usecase.js";
import { DeleteUserRoute } from "./infrastructure/api/express/routes/admin/delete.user.route.js";
import { DetailSupportUseCase } from "./usecases/support_usecase/list.detail.support.usecase.js";
import { UpdateSupportUseCase } from "./usecases/support_usecase/update.support.usecase.js";
import { DeleteSupportUseCase } from "./usecases/support_usecase/delete.support.usecase.js";
import { DetailSupportRoute } from "./infrastructure/api/express/routes/support/list.detail.support.route.js";
import { SupportOfflineRoute } from "./infrastructure/api/express/routes/support/offline.support.route.js";
import { ArchiveSupportRoute, PublishSupportRoute, RestoreSupportRoute, UpdateSupportRoute } from "./infrastructure/api/express/routes/support/update.support.route.js";
import { DeleteSupportRoute } from "./infrastructure/api/express/routes/support/delete.support.route.js";
import { SupportPdfInfoRoute } from "./infrastructure/api/express/routes/support/pdf.info.support.route.js";

// REFRESH TOKEN - Import du gateway

import { RefreshTokenRepositoryPrisma } from "./infrastructure/repositories/refresh.repository.js";
import { ListCoursByModuleRoute } from "./infrastructure/api/express/routes/cours/list.coursByModule.route.js";
import { EnrollmentRepositoryPrisma } from "./infrastructure/repositories/enrollment.repository.js";
import { CreateEnrollmentUseCase } from "./usecases/enrollment_usecase/create.enrollment.usecase.js";
import { ListPendingPaymentsUseCase } from "./usecases/enrollment_usecase/list.paiement.pending.usecase.js";
import { ListUserEnrollmentsUseCase } from "./usecases/enrollment_usecase/list.user.enrollment.usecase.js";
import { ConfirmPaymentUseCase } from "./usecases/enrollment_usecase/confirm.payment.usecase.js";
import { CheckEnrollmentUseCase } from "./usecases/enrollment_usecase/check.enrollment.usecase.js";
import { SuspendEnrollmentUseCase } from "./usecases/enrollment_usecase/suspend.enrollment.usecase.js";
import { ReactivateEnrollmentUseCase } from "./usecases/enrollment_usecase/reactivate.enrollment.usecase.js";
import { UpdateEnrollmentStatusUseCase } from "./usecases/enrollment_usecase/update.enrollment.status.usecase.js";
import { CompleteEnrollmentUseCase } from "./usecases/enrollment_usecase/complete.enrollment.usecase.js";
import { CancelPaymentUseCase } from "./usecases/enrollment_usecase/cancel.payment.usecase.js";
import { CountFormationEnrollmentsUseCase } from "./usecases/enrollment_usecase/count.enrollment.usecase.js";
import { PayEnrollmentUseCase } from "./usecases/enrollment_usecase/pay.enrollment.usecase.js";
import { CreateEnrollmentRoute } from "./infrastructure/api/express/routes/enrollment/create.enrollment.route.js";
import { ListPendingPaymentsRoute } from "./infrastructure/api/express/routes/enrollment/list.pending.enrollment.route.js";
import { ListUserEnrollmentsRoute } from "./infrastructure/api/express/routes/enrollment/list.user.enrollment.route.js";
import { ConfirmPaymentRoute } from "./infrastructure/api/express/routes/enrollment/confirm.payment.route.js";
import { PayEnrollmentRoute } from "./infrastructure/api/express/routes/enrollment/pay.enrollment.route.js";
import { CheckEnrollmentRoute } from "./infrastructure/api/express/routes/enrollment/check.enrollment.route.js";
import { SuspendEnrollmentRoute } from "./infrastructure/api/express/routes/enrollment/suspend.enrollment.route.js";
import { ReactivateEnrollmentRoute } from "./infrastructure/api/express/routes/enrollment/reactive.enrollment.route.js";
import { UpdateEnrollmentStatusRoute } from "./infrastructure/api/express/routes/enrollment/updateStatus.enrollment.route.js";
import { CompleteEnrollmentRoute } from "./infrastructure/api/express/routes/enrollment/complete.enrollment.route.js";
import { CancelPaymentRoute } from "./infrastructure/api/express/routes/enrollment/cancel.enrollment.route.js";
import { CountFormationEnrollmentsRoute } from "./infrastructure/api/express/routes/enrollment/formation.stats.route.js";
import { ListModulesByFormationUseCase } from "./usecases/module_usecase/list.moduleByFormation.usecase.js";
import { ListModulesByFormationRoute } from "./infrastructure/api/express/routes/module/list.module.by.formation.route.js";
import { CreateUserUseCase } from "./usecases/user_usecase/admin/create.user.usecase.js";
import { CreateUserRoute } from "./infrastructure/api/express/routes/admin/create.user.route.js";
import { GetUserDetailUseCase } from "./usecases/user_usecase/admin/get.user.detail.usecase.js";
import { GetUserDetailRoute } from "./infrastructure/api/express/routes/admin/get.user.detail.route.js";
import { UserStatisticsUseCase } from "./usecases/user_usecase/admin/user.statistics.usecase.js";
import { UserStatisticsRoute } from "./infrastructure/api/express/routes/admin/user.statistics.route.js";
import { ListAllUsersUseCase } from "./usecases/user_usecase/admin/list.all.users.usecase.js";
import { ListAllUsersRoute } from "./infrastructure/api/express/routes/user/list.all.users.route.js";
import { BanUserUseCase } from "./usecases/user_usecase/admin/ban.user.usecase.js";
import { BanUserRoute } from "./infrastructure/api/express/routes/admin/ban.user.route.js";
import { SuspendUserUseCase } from "./usecases/user_usecase/admin/suspend.user.usecase.js";
import { SuspendUserRoute } from "./infrastructure/api/express/routes/admin/suspend.user.route.js";
import { ActivateUserUseCase } from "./usecases/user_usecase/admin/activate.user.usecase.js";
import { ActivateUserRoute } from "./infrastructure/api/express/routes/admin/activate.user.route.js";
import { UnlockUserUseCase } from "./usecases/user_usecase/admin/unlock.user.usecase.js";
import { UnlockUserRoute } from "./infrastructure/api/express/routes/admin/unlock.user.route.js";
import { UpdateUserRoleUseCase } from "./usecases/user_usecase/admin/update.user.role.usecase.js";
import { UpdateUserRoleRoute } from "./infrastructure/api/express/routes/admin/update.user.role.route.js";
import { ResetUserPasswordUseCase } from "./usecases/user_usecase/admin/reset.user.password.usecase.js";
import { ResetUserPasswordRoute } from "./infrastructure/api/express/routes/admin/reset.user.password.route.js";
import { AssignMentorUseCase } from "./usecases/user_usecase/admin/assign.mentor.usecase.js";
import { AssignMentorRoute } from "./infrastructure/api/express/routes/admin/assign.mentor.route.js";
import { ListMentorAssignmentsRoute } from "./infrastructure/api/express/routes/admin/list.mentor.assignments.route.js";

// CONSIGNES / NOTIFICATIONS
import { ConsigneRepositoryPrisma } from "./infrastructure/repositories/consigne.repository.js";
import { NotificationRepositoryPrisma } from "./infrastructure/repositories/notification.repository.js";
import { ProgressionRepositoryPrisma } from "./infrastructure/repositories/progression.repository.js";
import { CreateConsigneUseCase } from "./usecases/consigne_usecase/create.consigne.usecase.js";
import { ListConsigneUseCase } from "./usecases/consigne_usecase/list.consigne.usecase.js";
import { DeleteConsigneUseCase } from "./usecases/consigne_usecase/delete.consigne.usecase.js";
import { ListNotificationUseCase } from "./usecases/notification_usecase/list.notification.usecase.js";
import { MarkNotificationReadUseCase } from "./usecases/notification_usecase/mark.notification.read.usecase.js";
import { CountUnreadNotificationUseCase } from "./usecases/notification_usecase/count.unread.notification.usecase.js";
import { SyntheseProgressionUseCase } from "./usecases/progression_usecase/synthese.progression.usecase.js";
import { CreateConsigneRoute } from "./infrastructure/api/express/routes/consigne/create.consigne.route.js";
import { ListConsigneRoute } from "./infrastructure/api/express/routes/consigne/list.consigne.route.js";
import { DeleteConsigneRoute } from "./infrastructure/api/express/routes/consigne/delete.consigne.route.js";
import { ListNotificationRoute } from "./infrastructure/api/express/routes/notification/list.notification.route.js";
import { MarkNotificationReadRoute } from "./infrastructure/api/express/routes/notification/mark.notification.read.route.js";
import { CountUnreadNotificationRoute } from "./infrastructure/api/express/routes/notification/count.unread.notification.route.js";
import { SyntheseProgressionRoute } from "./infrastructure/api/express/routes/progression/synthese.progression.route.js";
import { ModuleEtatRoute } from "./infrastructure/api/express/routes/progression/module.etat.route.js";

// COACH (interface mentor)
import { CoachRepositoryPrisma } from "./infrastructure/repositories/coach.repository.js";
import { FeedbackRepositoryPrisma } from "./infrastructure/repositories/feedback.repository.js";
import { ListApprenantsUseCase } from "./usecases/coach_usecase/list.apprenants.usecase.js";
import { ApprenantDetailUseCase } from "./usecases/coach_usecase/apprenant.detail.usecase.js";
import { ValidateProgressionUseCase } from "./usecases/coach_usecase/validate.progression.usecase.js";
import { CoachStatsUseCase } from "./usecases/coach_usecase/coach.stats.usecase.js";
import { SearchApprenantsUseCase } from "./usecases/coach_usecase/search.apprenants.usecase.js";
import { ListFeedbacksUseCase } from "./usecases/coach_usecase/list.feedbacks.usecase.js";
import { ListMyFeedbacksUseCase } from "./usecases/coach_usecase/list.my.feedbacks.usecase.js";
import { CreateFeedbackUseCase } from "./usecases/coach_usecase/create.feedback.usecase.js";
import { ListApprenantsRoute } from "./infrastructure/api/express/routes/coach/list.apprenants.route.js";
import { SearchApprenantsRoute } from "./infrastructure/api/express/routes/coach/search.apprenants.route.js";
import { ApprenantDetailRoute } from "./infrastructure/api/express/routes/coach/apprenant.detail.route.js";
import { ValidateProgressionRoute } from "./infrastructure/api/express/routes/coach/validate.progression.route.js";
import { CoachStatsRoute } from "./infrastructure/api/express/routes/coach/stats.route.js";
import { ListFeedbacksRoute } from "./infrastructure/api/express/routes/coach/list.feedbacks.route.js";
import { ListMyFeedbacksRoute } from "./infrastructure/api/express/routes/coach/list.my.feedbacks.route.js";
import { CreateFeedbackRoute } from "./infrastructure/api/express/routes/coach/create.feedback.route.js";

// QUIZ
import { QuizRepositoryPrisma } from "./infrastructure/repositories/quiz.repository.js";
import { CreateQuizUseCase } from "./usecases/quiz_usecase/create.quiz.usecase.js";
import { ListQuizByModuleUseCase } from "./usecases/quiz_usecase/list.quiz.module.usecase.js";
import { DetailQuizUseCase } from "./usecases/quiz_usecase/detail.quiz.usecase.js";
import { PassQuizUseCase } from "./usecases/quiz_usecase/pass.quiz.usecase.js";
import { HistoryQuizUseCase } from "./usecases/quiz_usecase/history.quiz.usecase.js";
import { CreateQuizRoute } from "./infrastructure/api/express/routes/quiz/create.quiz.route.js";
import { ListQuizRoute } from "./infrastructure/api/express/routes/quiz/list.quiz.route.js";
import { DetailQuizRoute } from "./infrastructure/api/express/routes/quiz/detail.quiz.route.js";
import { PassQuizRoute } from "./infrastructure/api/express/routes/quiz/pass.quiz.route.js";
import { HistoryQuizRoute } from "./infrastructure/api/express/routes/quiz/history.quiz.route.js";

// CERTIFICATS
import { CertificatRepositoryPrisma } from "./infrastructure/repositories/certificat.repository.js";
import { GenerateCertificatUseCase } from "./usecases/certificat_usecase/generate.certificat.usecase.js";
import { ListCertificatsUseCase } from "./usecases/certificat_usecase/list.certificat.usecase.js";
import { VerifyCertificatUseCase } from "./usecases/certificat_usecase/verify.certificat.usecase.js";
import { QrCertificatUseCase } from "./usecases/certificat_usecase/qr.certificat.usecase.js";
import { GenerateCertificatRoute } from "./infrastructure/api/express/routes/certificat/generate.certificat.route.js";
import { ListCertificatsRoute } from "./infrastructure/api/express/routes/certificat/list.certificat.route.js";
import { VerifyCertificatRoute } from "./infrastructure/api/express/routes/certificat/verify.certificat.route.js";
import { QrCertificatRoute } from "./infrastructure/api/express/routes/certificat/qr.certificat.route.js";

// MESSAGERIE
import { MessageRepositoryPrisma } from "./infrastructure/repositories/message.repository.js";

// RENDUS (soumission apprenant / correction mentor)
import { RenduRepositoryPrisma } from "./infrastructure/repositories/rendu.repository.js";
import { SoumettreRenduUseCase } from "./usecases/rendu_usecase/soumettre.rendu.usecase.js";
import { ListRendusUseCase } from "./usecases/rendu_usecase/list.rendus.usecase.js";
import { CorrigerRenduUseCase } from "./usecases/rendu_usecase/corriger.rendu.usecase.js";
import { SoumettreRenduRoute } from "./infrastructure/api/express/routes/rendu/soumettre.rendu.route.js";
import { ListRendusRoute } from "./infrastructure/api/express/routes/rendu/list.rendus.route.js";
import { CorrigerRenduRoute } from "./infrastructure/api/express/routes/rendu/corriger.rendu.route.js";
import { SendMessageUseCase } from "./usecases/message_usecase/send.message.usecase.js";
import { ListConversationsUseCase } from "./usecases/message_usecase/list.conversations.usecase.js";
import { ListMessagesUseCase } from "./usecases/message_usecase/list.messages.usecase.js";
import { MarkMessageReadUseCase } from "./usecases/message_usecase/mark.read.usecase.js";
import { ListMentorsUseCase } from "./usecases/message_usecase/list.mentors.usecase.js";
import { SendMessageRoute } from "./infrastructure/api/express/routes/message/send.message.route.js";
import { ListConversationsRoute } from "./infrastructure/api/express/routes/message/list.conversations.route.js";
import { ListMessagesRoute } from "./infrastructure/api/express/routes/message/list.messages.route.js";
import { MarkMessageReadRoute } from "./infrastructure/api/express/routes/message/mark.read.route.js";
import { ListMentorsRoute } from "./infrastructure/api/express/routes/message/list.mentors.route.js";

// GAMIFICATION
import { GamificationRepositoryPrisma } from "./infrastructure/repositories/gamification.repository.js";
import { GamificationProfileUseCase } from "./usecases/gamification_usecase/profile.usecase.js";
import { ListBadgesUseCase } from "./usecases/gamification_usecase/list.badges.usecase.js";
import { GamificationClassementUseCase } from "./usecases/gamification_usecase/classement.usecase.js";
import { GamificationProfileRoute } from "./infrastructure/api/express/routes/gamification/profile.route.js";
import { GamificationBadgesRoute } from "./infrastructure/api/express/routes/gamification/badges.route.js";
import { GamificationClassementRoute } from "./infrastructure/api/express/routes/gamification/classement.route.js";

// RENDEZ-VOUS MENTORAT
import { RdvRepositoryPrisma } from "./infrastructure/repositories/rdv.repository.js";
import { CreateRdvUseCase } from "./usecases/rdv_usecase/create.rdv.usecase.js";
import { ListRdvUseCase } from "./usecases/rdv_usecase/list.rdv.usecase.js";
import { UpdateRdvStatutUseCase } from "./usecases/rdv_usecase/update.statut.rdv.usecase.js";
import { GenererLienVisioUseCase } from "./usecases/rdv_usecase/generer.visio.usecase.js";
import { CreateRdvRoute } from "./infrastructure/api/express/routes/rdv/create.rdv.route.js";
import { ListRdvRoute } from "./infrastructure/api/express/routes/rdv/list.rdv.route.js";
import { ListTraductionsUseCase } from "./usecases/i18n/list.traductions.usecase.js";
import { ListTraductionsRoute } from "./infrastructure/api/express/routes/i18n/list.traductions.route.js";
import { UpdateRdvStatutRoute } from "./infrastructure/api/express/routes/rdv/update.statut.rdv.route.js";
import { GenererLienVisioRoute } from "./infrastructure/api/express/routes/rdv/generer.visio.rdv.route.js";

// ANNONCES & RESSOURCES COMPLEMENTAIRES
import { AnnonceRepositoryPrisma } from "./infrastructure/repositories/annonce.repository.js";
import { CreateAnnonceUseCase } from "./usecases/annonce_usecase/create.annonce.usecase.js";
import { ListAnnonceUseCase } from "./usecases/annonce_usecase/list.annonce.usecase.js";
import { DeleteAnnonceUseCase } from "./usecases/annonce_usecase/delete.annonce.usecase.js";
import { CreateAnnonceRoute } from "./infrastructure/api/express/routes/annonce/create.annonce.route.js";
import { ListAnnonceRoute } from "./infrastructure/api/express/routes/annonce/list.annonce.route.js";
import { DeleteAnnonceRoute } from "./infrastructure/api/express/routes/annonce/delete.annonce.route.js";

// DISPONIBILITES MENTOR
import { DisponibiliteRepositoryPrisma } from "./infrastructure/repositories/disponibilite.repository.js";
import { CreateDisponibiliteUseCase } from "./usecases/disponibilite_usecase/create.disponibilite.usecase.js";
import { ListDisponibiliteUseCase } from "./usecases/disponibilite_usecase/list.disponibilite.usecase.js";
import { DeleteDisponibiliteUseCase } from "./usecases/disponibilite_usecase/delete.disponibilite.usecase.js";
import { CreateDisponibiliteRoute } from "./infrastructure/api/express/routes/disponibilite/create.disponibilite.route.js";
import { ListDisponibiliteRoute } from "./infrastructure/api/express/routes/disponibilite/list.disponibilite.route.js";
import { DeleteDisponibiliteRoute } from "./infrastructure/api/express/routes/disponibilite/delete.disponibilite.route.js";
import { ReserverDisponibiliteUseCase } from "./usecases/disponibilite_usecase/reserver.disponibilite.usecase.js";
import { ReserverDisponibiliteRoute } from "./infrastructure/api/express/routes/disponibilite/reserver.disponibilite.route.js";

// EXPORT STATS ADMIN
import { StatsRepositoryPrisma } from "./infrastructure/repositories/stats.repository.js";
import { ExportStatsUseCase } from "./usecases/stats_usecase/export.stats.usecase.js";
import { ExportStatsRoute } from "./infrastructure/api/express/routes/admin/export.stats.route.js";

// ANALYTICS INSERTION (US-022)
import { InsertionRepositoryPrisma } from "./infrastructure/repositories/insertion.repository.js";
import { InsertionRapportUseCase } from "./usecases/stats_usecase/insertion.rapport.usecase.js";
import { InsertionRapportRoute } from "./infrastructure/api/express/routes/admin/insertion.rapport.route.js";
import { InsertionRapportExportRoute } from "./infrastructure/api/express/routes/admin/insertion.rapport.export.route.js";
import { InsertionRapportEnvoyerRoute } from "./infrastructure/api/express/routes/admin/insertion.rapport.envoyer.route.js";

// FORUM COMMUNAUTAIRE
import { ForumRepositoryPrisma } from "./infrastructure/repositories/forum.repository.js";
import { CreatePostForumUseCase } from "./usecases/forum_usecase/create.post.forum.usecase.js";
import { ListPostForumUseCase } from "./usecases/forum_usecase/list.post.forum.usecase.js";
import { DetailPostForumUseCase } from "./usecases/forum_usecase/detail.post.forum.usecase.js";
import { CreateReplyForumUseCase } from "./usecases/forum_usecase/create.reply.forum.usecase.js";
import { ToggleLikePostForumUseCase } from "./usecases/forum_usecase/toggle.like.post.forum.usecase.js";
import { ModerateForumUseCase } from "./usecases/forum_usecase/moderate.post.forum.usecase.js";
import { CreatePostRoute } from "./infrastructure/api/express/routes/forum/create.post.route.js";
import { ListPostRoute } from "./infrastructure/api/express/routes/forum/list.post.route.js";
import { DetailPostRoute } from "./infrastructure/api/express/routes/forum/detail.post.route.js";
import { CreateReplyRoute } from "./infrastructure/api/express/routes/forum/create.reply.route.js";
import { ToggleLikePostRoute } from "./infrastructure/api/express/routes/forum/toggle.like.post.route.js";
import { ModeratePostRoute } from "./infrastructure/api/express/routes/forum/moderate.post.route.js";

// PORTFOLIO
import { PortfolioRepositoryPrisma } from "./infrastructure/repositories/portfolio.repository.js";
import { CreatePortfolioUseCase } from "./usecases/portfolio_usecase/create.portfolio.usecase.js";
import { UpdatePortfolioUseCase } from "./usecases/portfolio_usecase/update.portfolio.usecase.js";
import { DeletePortfolioUseCase } from "./usecases/portfolio_usecase/delete.portfolio.usecase.js";
import { ListPortfolioUseCase } from "./usecases/portfolio_usecase/list.portfolio.usecase.js";
import { DetailPortfolioUseCase } from "./usecases/portfolio_usecase/detail.portfolio.usecase.js";
import { CreatePortfolioRoute } from "./infrastructure/api/express/routes/portfolio/create.portfolio.route.js";
import { ListPortfolioRoute } from "./infrastructure/api/express/routes/portfolio/list.portfolio.route.js";
import { PublicPortfolioRoute } from "./infrastructure/api/express/routes/portfolio/public.portfolio.route.js";
import { DetailPortfolioRoute } from "./infrastructure/api/express/routes/portfolio/detail.portfolio.route.js";
import { UpdatePortfolioRoute } from "./infrastructure/api/express/routes/portfolio/update.portfolio.route.js";
import { DeletePortfolioRoute } from "./infrastructure/api/express/routes/portfolio/delete.portfolio.route.js";

// AUDIT LOGS
import { AuditLogRepositoryPrisma } from "./infrastructure/repositories/audit.repository.js";
import { CreateAuditLogUseCase } from "./usecases/audit_usecase/create.audit.usecase.js";
import { ListAuditLogsUseCase } from "./usecases/audit_usecase/list.audit.usecase.js";
import { AuditService } from "./usecases/audit_usecase/audit.service.js";
import { ListAuditRoute } from "./infrastructure/api/express/routes/audit/list.audit.route.js";
import { ExportAuditRoute } from "./infrastructure/api/express/routes/audit/export.audit.route.js";

async function main() {
    try {
        console.log("Starting app...");

        // ─────────────────────────────
        // REPOSITORIES
        // ─────────────────────────────
        const userRepository = UserRepositoryPrisma.create(prisma);
        const formationRepository = FormationRepositoryPrisma.create(prisma);
        const moduleRepository = ModuleRepositoryPrisma.create(prisma);
        const supportRepository = SupportRepositoryPrisma.create(prisma);
        const progressionRepository = ProgressionRepositoryPrisma.create(prisma);
        const coursRepository = CoursRepositoryPrisma.create(prisma, progressionRepository);
        const enrollmentrepository = EnrollmentRepositoryPrisma.create(prisma)
        const gamificationRepository = GamificationRepositoryPrisma.create(prisma);
        
        // ✅ Refresh Token Repository (nouveau)
        const refreshTokenRepository = RefreshTokenRepositoryPrisma.create(prisma);

        // ✅ Consignes & Notifications
        const consigneRepository = ConsigneRepositoryPrisma.create(prisma);
        const notificationRepository = NotificationRepositoryPrisma.create(prisma);

        // ─────────────────────────────
        // SERVICES
        // ─────────────────────────────
        const hashService = Argon2Hasher.create();
        const jwtService = JwtService.create();

        // ─────────────────────────────
        // USECASES AUTH (avec stockage base de données)
        // ─────────────────────────────
        const registerUsecase = RegisterUseCase.create(userRepository, hashService);
        
        // ✅ LoginUseCase avec RefreshTokenGateway
        const loginUsecase = LoginUsecase.create(
            userRepository, 
            hashService, 
            jwtService,
            refreshTokenRepository  // Ajout du refresh token repository
        );
        
        // ✅ RefreshUseCase avec RefreshTokenGateway
        const refreshUsecase = RefreshUsecase.create(
            jwtService, 
            refreshTokenRepository  // Ajout du refresh token repository
        );
        
        // ✅ LogoutUseCase avec RefreshTokenGateway
        const logoutUsecase = LogoutUsecase.create(refreshTokenRepository);
        const updateProfilUsecase = UpdateProfileUseCase.create(userRepository, hashService)
        const updateProfilRoute = UpdateProfileRoute.create(updateProfilUsecase, refreshTokenRepository)
        const updateuserUsecase = UpdateUserUseCase.create(userRepository, hashService)
        const updateuserRoute = UpdateUserRoute.create(updateuserUsecase, refreshTokenRepository)
        const detailFormationUsecase = GetDetailFormationUseCase.create(formationRepository);
        const detailModuleUsecase = GetDetailModuleUseCase.create(moduleRepository);
        const updateModuleUseCase = UpdateModuleUseCase.create(moduleRepository);
        const updateModuleRoute = UpdateModuleRoute.create(updateModuleUseCase, refreshTokenRepository);
        const listmoduleByFormationUsecase = ListModulesByFormationUseCase.create(moduleRepository, formationRepository)
        const updateFormationUsecase = UpdateFormationUseCase.create(formationRepository);
        const submitFormationUsecase = SubmitFormationUseCase.create(formationRepository);
        const formationWorkflowUsecase = FormationWorkflowUseCase.create(formationRepository);
        const deleteFormationUsecase = DeleteFormationUseCase.create(formationRepository);
        const updateFormationRoute = UpdateFormationRoute.create(updateFormationUsecase, refreshTokenRepository);
        const submitFormationRoute = SubmitFormationRoute.create(submitFormationUsecase, refreshTokenRepository);
        const workflowPublishRoute = FormationWorkflowRoute.create("publish", formationWorkflowUsecase, refreshTokenRepository);
        const workflowPublishPatchRoute = FormationWorkflowRoute.create("publish", formationWorkflowUsecase, refreshTokenRepository, HttpMethod.PATCH);
        const workflowRectificationRoute = FormationWorkflowRoute.create("rectification", formationWorkflowUsecase, refreshTokenRepository);
        const workflowRejectRoute = FormationWorkflowRoute.create("reject", formationWorkflowUsecase, refreshTokenRepository);
        const workflowMaintenanceRoute = FormationWorkflowRoute.create("maintenance", formationWorkflowUsecase, refreshTokenRepository);
        const workflowArchiveRoute = FormationWorkflowRoute.create("archive", formationWorkflowUsecase, refreshTokenRepository);
        const workflowRestoreRoute = FormationWorkflowRoute.create("restore", formationWorkflowUsecase, refreshTokenRepository);
        const detailFormationRoute = DetailFormationRoute.create(detailFormationUsecase, refreshTokenRepository);
        const deleteFormationRoute = DeleteFormationRoute.create(deleteFormationUsecase, refreshTokenRepository);
        const detailModuleRoute = DetailModuleRoute.create(detailModuleUsecase, refreshTokenRepository);
        const deleteModuleUseCase = DeleteModuleUseCase.create(moduleRepository);
        const listmoduleByFormationRoute = ListModulesByFormationRoute.create(listmoduleByFormationUsecase,refreshTokenRepository)
        const deletemoduleroute = DeleteModuleRoute.create(deleteModuleUseCase, refreshTokenRepository);
        const listUserFormationsUsecase = ListUserFormationsUseCase.create(formationRepository);

// ... création de la route
        const listUserFormationsRoute = ListUserFormationsRoute.create(
            listUserFormationsUsecase,
            refreshTokenRepository
        );
        // ─────────────────────────────
        // USECASES Enrollment
        // ─────────────────────────────
        const createEnrollmentUsecase = CreateEnrollmentUseCase.create(enrollmentrepository, formationRepository, userRepository, gamificationRepository);
        const listpendingEnrollmentUsecase = ListPendingPaymentsUseCase.create(enrollmentrepository);
        const listUserEnrollmentUsecase = ListUserEnrollmentsUseCase.create(enrollmentrepository);
        const confirmPaymentEnrollmentUsecase = ConfirmPaymentUseCase.create(enrollmentrepository, formationRepository, userRepository, notificationRepository);
        const checkEnrollmentUsecase = CheckEnrollmentUseCase.create(enrollmentrepository);
        const suspendEnrollmentUsecase = SuspendEnrollmentUseCase.create(enrollmentrepository);
        const reactivateEnrollmentUsecase = ReactivateEnrollmentUseCase.create(enrollmentrepository);
        const updateStatusEnrollmentUsecase = UpdateEnrollmentStatusUseCase.create(enrollmentrepository);
        const completeEnrollmentUsecase = CompleteEnrollmentUseCase.create(enrollmentrepository);
        const cancelEnrollmentUsecase = CancelPaymentUseCase.create(enrollmentrepository, userRepository, notificationRepository);
        const countEnrollmentUsecase = CountFormationEnrollmentsUseCase.create(enrollmentrepository);
    

        // ─────────────────────────────
        // Routes Enrollment
        // ─────────────────────────────
        const createEnrollmentRoute = CreateEnrollmentRoute.create(createEnrollmentUsecase, refreshTokenRepository);
        const listpendingRoute = ListPendingPaymentsRoute.create(listpendingEnrollmentUsecase, refreshTokenRepository);
        const listUserEnrollmentRoute = ListUserEnrollmentsRoute.create(listUserEnrollmentUsecase,refreshTokenRepository);
        const confirmPaymentEnrollmentRoute = ConfirmPaymentRoute.create(confirmPaymentEnrollmentUsecase, refreshTokenRepository);
        const checkEnrollmentRoute = CheckEnrollmentRoute.create(checkEnrollmentUsecase, refreshTokenRepository);
        const suspendEnrollmentRoute = SuspendEnrollmentRoute.create(suspendEnrollmentUsecase, refreshTokenRepository);
        const reactivateEnrollmentRoute = ReactivateEnrollmentRoute.create(reactivateEnrollmentUsecase,refreshTokenRepository);
        const updateStatusEnrollmentRoute = UpdateEnrollmentStatusRoute.create(updateStatusEnrollmentUsecase,refreshTokenRepository);
        const completeEnrollmentRoute = CompleteEnrollmentRoute.create(completeEnrollmentUsecase, refreshTokenRepository);
        const cancelEnrollmentRoute = CancelPaymentRoute.create(cancelEnrollmentUsecase, refreshTokenRepository);
        const countEnrollmentRoute = CountFormationEnrollmentsRoute.create(countEnrollmentUsecase, refreshTokenRepository)
        const payEnrollmentUsecase = PayEnrollmentUseCase.create(enrollmentrepository, formationRepository, userRepository);
        const payEnrollmentRoute = PayEnrollmentRoute.create(payEnrollmentUsecase, refreshTokenRepository);

        // ─────────────────────────────
        // USECASES COURS
        // ─────────────────────────────
        const coursUnlockService = CoursUnlockService.create(coursRepository, moduleRepository, enrollmentrepository, progressionRepository);
        const createCoursUsecase = CreateCoursUseCase.create(coursRepository, notificationRepository, coursRepository.clearCache.bind(coursRepository));
        const listCoursUsecase = ListCoursUseCase.create(coursRepository);
        const listDetailCoursUsecase = DetailCoursUseCase.create(coursRepository, moduleRepository, formationRepository, coursUnlockService);
        const updateCoursUsecase = UpdateCoursUseCase.create(coursRepository, supportRepository, coursRepository.clearCache.bind(coursRepository));
        const deleteCoursUsecase = DeleteCoursUseCase.create(coursRepository, supportRepository, coursRepository.clearCache.bind(coursRepository));
        const markCoursVuUsecase = MarkCoursVuUseCase.create(coursRepository, gamificationRepository);
        const saveSupportProgressionUsecase = SaveSupportProgressionUseCase.create(coursRepository);


        // ─────────────────────────────
        // ROUTES COURS 
        // ─────────────────────────────
        const createCoursRoute = CreateCoursRoute.create(createCoursUsecase, refreshTokenRepository);
        const listCoursRoute = ListCoursRoute.create(listCoursUsecase, refreshTokenRepository);
        const detailCoursRoute = DetailCoursRoute.create(listDetailCoursUsecase, refreshTokenRepository);
        const updateCoursRoute = UpdateCoursRoute.create(updateCoursUsecase, refreshTokenRepository);
        const deleteCoursRoute = DeleteCoursRoute.create(deleteCoursUsecase, refreshTokenRepository);
        const markCoursVuRoute = MarkCoursVuRoute.create(markCoursVuUsecase, refreshTokenRepository);
        const saveSupportProgressionRoute = SaveSupportProgressionRoute.create(saveSupportProgressionUsecase, refreshTokenRepository);
        const listCourModuleByRoute = ListCoursByModuleRoute.create(listCoursUsecase, refreshTokenRepository, coursUnlockService);
        const checkCourAccessRoute = CheckCoursAccessRoute.create(listDetailCoursUsecase, refreshTokenRepository);
        
        

        // ─────────────────────────────
        // USECASES SUPPORT
        // ─────────────────────────────
                const listSupportUseCase = ListSupportUsecase.create(supportRepository);
                // Passer l'invalidateur de cache des cours pour que l'ajout d'un support
                // invalide le cache et rende le support immédiatement visible.
                const addSupportUseCase = CreateSupportUseCase.create(
                    supportRepository,
                    coursRepository.clearCache.bind(coursRepository)
                );
        const listDetailSupportUsecase = DetailSupportUseCase.create(supportRepository, coursRepository, moduleRepository,formationRepository, coursUnlockService);
        const updateSupportUsecase = UpdateSupportUseCase.create(supportRepository);
        const deleteSupportUsecase = DeleteSupportUseCase.create(supportRepository);

        // ─────────────────────────────
        // ROUTES SUPPORT
        // ─────────────────────────────
        const addSupportRoute = CreateSupportRoute.create(addSupportUseCase, refreshTokenRepository);
        const listSupportRoute = ListSupportRoute.create(listSupportUseCase, refreshTokenRepository);
        const listDetailSupportRoute = DetailSupportRoute.create(listDetailSupportUsecase, refreshTokenRepository);
        const supportOfflineRoute = SupportOfflineRoute.create(listDetailSupportUsecase, refreshTokenRepository);
        const updateSupportRoute = UpdateSupportRoute.create(updateSupportUsecase, refreshTokenRepository);
        const deleteSupportRoute = DeleteSupportRoute.create(deleteSupportUsecase, refreshTokenRepository);
        const publishSupportRoute = PublishSupportRoute.create(updateSupportUsecase, refreshTokenRepository);
        const archiveSupportRoute = ArchiveSupportRoute.create(updateSupportUsecase, refreshTokenRepository);
        const restoreSupportRoute = RestoreSupportRoute.create(updateSupportUsecase, refreshTokenRepository);
        const supportPdfInfoRoute = SupportPdfInfoRoute.create(supportRepository, refreshTokenRepository);

        // ─────────────────────────────
        // USECASES FORMATION
        // ─────────────────────────────
        const createFormationUsecase = CreateFormationUseCase.create(formationRepository);
        const listFormationUsecase = ListFormationUseCase.create(formationRepository);
        const getProfileUsecase = GetProfileUsecase.create(userRepository);
        const createModuleUsecase = CreateModuleUseCase.create(moduleRepository);
        const listModuleUsecase = ListModuleUseCase.create(moduleRepository);
        const listModuleRoute = ListModuleRoute.create(listModuleUsecase, refreshTokenRepository);

        // ─────────────────────────────
        // AUDIT LOGS (journal des actions sensibles)
        // ─────────────────────────────
        const auditLogRepository = AuditLogRepositoryPrisma.create(prisma);
        const createAuditLogUsecase = CreateAuditLogUseCase.create(auditLogRepository);
        const listAuditLogsUsecase = ListAuditLogsUseCase.create(auditLogRepository);
        const auditService = AuditService.create(createAuditLogUsecase);

        // ─────────────────────────────
        // ROUTES AUTH (avec refresh token)
        // ─────────────────────────────
// ─────────────────────────────
// ROUTES AUTH (avec refresh token)
// ─────────────────────────────
const registerRoute = RegisterUserRoute.create(registerUsecase);
const loginRoute = LoginRoute.create(loginUsecase, auditService);
const refreshRoute = RefreshRoute.create(jwtService, refreshTokenRepository);  // ← 2 arguments
const logoutRoute = LogoutRoute.create(refreshTokenRepository, auditService);
const deleteUserUsecase = DeleteUserUseCase.create(userRepository)
const deleteUserRoute = DeleteUserRoute.create(deleteUserUsecase,refreshTokenRepository)
        // ─────────────────────────────
        // USECASE USER
        // ─────────────────────────────
const createUserUsecase = CreateUserUseCase.create(userRepository, hashService)
const getUserDetailUsecase = GetUserDetailUseCase.create(userRepository)
const userstaticsUsecase = UserStatisticsUseCase.create(userRepository)
const listAllUsersUsecase = ListAllUsersUseCase.create(userRepository)
        // ─────────────────────────────
        // ROUTES USER
        // ─────────────────────────────
const createUserRoute = CreateUserRoute.create(createUserUsecase,refreshTokenRepository)
const userStaticsRoute = UserStatisticsRoute.create(userstaticsUsecase,refreshTokenRepository)
const listAllUsersRoute = ListAllUsersRoute.create(listAllUsersUsecase, refreshTokenRepository)
const getUserDetailRoute = GetUserDetailRoute.create(getUserDetailUsecase, refreshTokenRepository)

        // ─────────────────────────────
        // USECASES ADMIN USER (ban/suspend/activate/unlock/role/reset)
        // ─────────────────────────────
const banUserUsecase = BanUserUseCase.create(userRepository, refreshTokenRepository)
const suspendUserUsecase = SuspendUserUseCase.create(userRepository, refreshTokenRepository)
const activateUserUsecase = ActivateUserUseCase.create(userRepository)
const unlockUserUsecase = UnlockUserUseCase.create(userRepository)
const updateUserRoleUsecase = UpdateUserRoleUseCase.create(userRepository)
const resetUserPasswordUsecase = ResetUserPasswordUseCase.create(userRepository, hashService)

        // ─────────────────────────────
        // ROUTES ADMIN USER
        // ─────────────────────────────
const banUserRoute = BanUserRoute.create(banUserUsecase, refreshTokenRepository, auditService)
const suspendUserRoute = SuspendUserRoute.create(suspendUserUsecase, refreshTokenRepository, auditService)
const activateUserRoute = ActivateUserRoute.create(activateUserUsecase, refreshTokenRepository, auditService)
const unlockUserRoute = UnlockUserRoute.create(unlockUserUsecase, refreshTokenRepository, auditService)
const updateUserRoleRoute = UpdateUserRoleRoute.create(updateUserRoleUsecase, refreshTokenRepository, auditService)
const resetUserPasswordRoute = ResetUserPasswordRoute.create(resetUserPasswordUsecase, refreshTokenRepository, auditService)
const assignMentorUsecase = AssignMentorUseCase.create(prisma)
const assignMentorRoute = AssignMentorRoute.create(assignMentorUsecase, refreshTokenRepository, auditService)
const listMentorAssignmentsRoute = ListMentorAssignmentsRoute.create(prisma, refreshTokenRepository)

        // ─────────────────────────────
        // USECASES CONSIGNES / NOTIFICATIONS
        // ─────────────────────────────
        const createConsigneUsecase = CreateConsigneUseCase.create(consigneRepository, notificationRepository);
        const listConsigneUsecase = ListConsigneUseCase.create(consigneRepository);
        const deleteConsigneUsecase = DeleteConsigneUseCase.create(consigneRepository);
        const listNotificationUsecase = ListNotificationUseCase.create(notificationRepository);
        const markNotificationReadUsecase = MarkNotificationReadUseCase.create(notificationRepository);
        const countUnreadNotificationUsecase = CountUnreadNotificationUseCase.create(notificationRepository);

        // ─────────────────────────────
        // ROUTES CONSIGNES / NOTIFICATIONS
        // ─────────────────────────────
        const createConsigneRoute = CreateConsigneRoute.create(createConsigneUsecase, refreshTokenRepository);
        const listConsigneRoute = ListConsigneRoute.create(listConsigneUsecase, refreshTokenRepository);
        const deleteConsigneRoute = DeleteConsigneRoute.create(deleteConsigneUsecase, refreshTokenRepository);
        const listNotificationRoute = ListNotificationRoute.create(listNotificationUsecase, refreshTokenRepository);
        const markNotificationReadRoute = MarkNotificationReadRoute.create(markNotificationReadUsecase, refreshTokenRepository);
        const countUnreadNotificationRoute = CountUnreadNotificationRoute.create(countUnreadNotificationUsecase, refreshTokenRepository);
        const syntheseProgressionUsecase = SyntheseProgressionUseCase.create(progressionRepository);
        const syntheseProgressionRoute = SyntheseProgressionRoute.create(syntheseProgressionUsecase, refreshTokenRepository);
        const moduleEtatRoute = ModuleEtatRoute.create(progressionRepository, refreshTokenRepository);

        // ─────────────────────────────
        // COACH (interface mentor)
        // ─────────────────────────────
        const coachRepository = CoachRepositoryPrisma.create(prisma);
        const feedbackRepository = FeedbackRepositoryPrisma.create(prisma);

        const listApprenantsUsecase = ListApprenantsUseCase.create(coachRepository);
        const searchApprenantsUsecase = SearchApprenantsUseCase.create(coachRepository);
        const apprenantDetailUsecase = ApprenantDetailUseCase.create(coachRepository);
        const validateProgressionUsecase = ValidateProgressionUseCase.create(coachRepository, progressionRepository);
        const coachStatsUsecase = CoachStatsUseCase.create(coachRepository);
        const listFeedbacksUsecase = ListFeedbacksUseCase.create(feedbackRepository);
        const listMyFeedbacksUsecase = ListMyFeedbacksUseCase.create(feedbackRepository);
        const createFeedbackUsecase = CreateFeedbackUseCase.create(feedbackRepository, coachRepository, notificationRepository);

        const listApprenantsRoute = ListApprenantsRoute.create(listApprenantsUsecase, refreshTokenRepository);
        const searchApprenantsRoute = SearchApprenantsRoute.create(searchApprenantsUsecase, refreshTokenRepository);
        const apprenantDetailRoute = ApprenantDetailRoute.create(apprenantDetailUsecase, refreshTokenRepository);
        const validateProgressionRoute = ValidateProgressionRoute.create(validateProgressionUsecase, refreshTokenRepository);
        const coachStatsRoute = CoachStatsRoute.create(coachStatsUsecase, refreshTokenRepository);
        const listFeedbacksRoute = ListFeedbacksRoute.create(listFeedbacksUsecase, refreshTokenRepository);
        const listMyFeedbacksRoute = ListMyFeedbacksRoute.create(listMyFeedbacksUsecase, refreshTokenRepository);
        const createFeedbackRoute = CreateFeedbackRoute.create(createFeedbackUsecase, refreshTokenRepository);

        // ─────────────────────────────
        // QUIZ
        // ─────────────────────────────
        const quizRepository = QuizRepositoryPrisma.create(prisma);
        const certificatRepository = CertificatRepositoryPrisma.create(prisma);
        const messageRepository = MessageRepositoryPrisma.create(prisma);
        const rdvRepository = RdvRepositoryPrisma.create(prisma);
        const renduRepository = RenduRepositoryPrisma.create(prisma);
        const soumettreRenduUsecase = SoumettreRenduUseCase.create(prisma, renduRepository);
        const listRendusUsecase = ListRendusUseCase.create(renduRepository);
        const corrigerRenduUsecase = CorrigerRenduUseCase.create(renduRepository, notificationRepository);
        const soumettreRenduRoute = SoumettreRenduRoute.create(soumettreRenduUsecase, refreshTokenRepository);
        const listRendusRoute = ListRendusRoute.create(listRendusUsecase, refreshTokenRepository);
        const corrigerRenduRoute = CorrigerRenduRoute.create(corrigerRenduUsecase, refreshTokenRepository);
        const statsRepository = StatsRepositoryPrisma.create(prisma);

        await gamificationRepository.ensureDefaultBadges();

        const createQuizUsecase = CreateQuizUseCase.create(quizRepository);
        const listQuizUsecase = ListQuizByModuleUseCase.create(quizRepository);
        const detailQuizUsecase = DetailQuizUseCase.create(quizRepository);
        const passQuizUsecase = PassQuizUseCase.create(quizRepository, gamificationRepository, moduleRepository, enrollmentrepository, progressionRepository);
        const historyQuizUsecase = HistoryQuizUseCase.create(quizRepository);

        const createQuizRoute = CreateQuizRoute.create(createQuizUsecase, refreshTokenRepository);
        const listQuizRoute = ListQuizRoute.create(listQuizUsecase, refreshTokenRepository);
        const detailQuizRoute = DetailQuizRoute.create(detailQuizUsecase, refreshTokenRepository);
        const passQuizRoute = PassQuizRoute.create(passQuizUsecase, refreshTokenRepository, auditService);
        const historyQuizRoute = HistoryQuizRoute.create(historyQuizUsecase, refreshTokenRepository);

        // ─────────────────────────────
        // CERTIFICATS
        // ─────────────────────────────
        const generateCertificatUsecase = GenerateCertificatUseCase.create(certificatRepository, gamificationRepository);
        const listCertificatsUsecase = ListCertificatsUseCase.create(certificatRepository);
        const verifyCertificatUsecase = VerifyCertificatUseCase.create(certificatRepository);
        const qrCertificatUsecase = QrCertificatUseCase.create(certificatRepository);

        const generateCertificatRoute = GenerateCertificatRoute.create(generateCertificatUsecase, refreshTokenRepository);
        const listCertificatsRoute = ListCertificatsRoute.create(listCertificatsUsecase, refreshTokenRepository);
        const verifyCertificatRoute = VerifyCertificatRoute.create(verifyCertificatUsecase);
        const qrCertificatRoute = QrCertificatRoute.create(qrCertificatUsecase);

        // ─────────────────────────────
        // MESSAGERIE
        // ─────────────────────────────
        const sendMessageUsecase = SendMessageUseCase.create(messageRepository, userRepository);
        const listConversationsUsecase = ListConversationsUseCase.create(messageRepository);
        const listMessagesUsecase = ListMessagesUseCase.create(messageRepository);
        const markMessageReadUsecase = MarkMessageReadUseCase.create(messageRepository);
        const listMentorsUsecase = ListMentorsUseCase.create(messageRepository);

        const sendMessageRoute = SendMessageRoute.create(sendMessageUsecase, refreshTokenRepository);
        const listConversationsRoute = ListConversationsRoute.create(listConversationsUsecase, refreshTokenRepository);
        const listMessagesRoute = ListMessagesRoute.create(listMessagesUsecase, refreshTokenRepository);
        const markMessageReadRoute = MarkMessageReadRoute.create(markMessageReadUsecase, refreshTokenRepository);
        const listMentorsRoute = ListMentorsRoute.create(listMentorsUsecase, refreshTokenRepository);

        // ─────────────────────────────
        // GAMIFICATION
        // ─────────────────────────────
        const gamificationProfileUsecase = GamificationProfileUseCase.create(gamificationRepository);
        const listBadgesUsecase = ListBadgesUseCase.create(gamificationRepository);
        const classementUsecase = GamificationClassementUseCase.create(gamificationRepository);

        const gamificationProfileRoute = GamificationProfileRoute.create(gamificationProfileUsecase, refreshTokenRepository);
        const gamificationBadgesRoute = GamificationBadgesRoute.create(listBadgesUsecase, refreshTokenRepository);
        const gamificationClassementRoute = GamificationClassementRoute.create(classementUsecase, refreshTokenRepository);

        // ─────────────────────────────
        // RENDEZ-VOUS MENTORAT
        // ─────────────────────────────
        const createRdvUsecase = CreateRdvUseCase.create(rdvRepository, userRepository);
        const listRdvUsecase = ListRdvUseCase.create(rdvRepository);
        const updateRdvStatutUsecase = UpdateRdvStatutUseCase.create(rdvRepository);
        const genererLienVisioUsecase = GenererLienVisioUseCase.create(rdvRepository);

        const createRdvRoute = CreateRdvRoute.create(createRdvUsecase, refreshTokenRepository);
        const listRdvRoute = ListRdvRoute.create(listRdvUsecase, refreshTokenRepository);
        const listTraductionsUsecase = ListTraductionsUseCase.create();
        const listTraductionsRoute = ListTraductionsRoute.create(listTraductionsUsecase);
        const updateRdvStatutRoute = UpdateRdvStatutRoute.create(updateRdvStatutUsecase, refreshTokenRepository);
        const genererLienVisioRoute = GenererLienVisioRoute.create(genererLienVisioUsecase, refreshTokenRepository);

        // ─────────────────────────────
        // ANNONCES & RESSOURCES COMPLEMENTAIRES
        // ─────────────────────────────
        const annonceRepository = AnnonceRepositoryPrisma.create(prisma);

        const createAnnonceUsecase = CreateAnnonceUseCase.create(annonceRepository);
        const listAnnonceUsecase = ListAnnonceUseCase.create(annonceRepository);
        const deleteAnnonceUsecase = DeleteAnnonceUseCase.create(annonceRepository);

        const createAnnonceRoute = CreateAnnonceRoute.create(createAnnonceUsecase, refreshTokenRepository);
        const listAnnonceRoute = ListAnnonceRoute.create(listAnnonceUsecase, refreshTokenRepository);
        const deleteAnnonceRoute = DeleteAnnonceRoute.create(deleteAnnonceUsecase, refreshTokenRepository);

        // ─────────────────────────────
        // DISPONIBILITES MENTOR
        // ─────────────────────────────
        const disponibiliteRepository = DisponibiliteRepositoryPrisma.create(prisma);

        const createDisponibiliteUsecase = CreateDisponibiliteUseCase.create(disponibiliteRepository);
        const listDisponibiliteUsecase = ListDisponibiliteUseCase.create(disponibiliteRepository);
        const deleteDisponibiliteUsecase = DeleteDisponibiliteUseCase.create(disponibiliteRepository);
        const reserverDisponibiliteUsecase = ReserverDisponibiliteUseCase.create(prisma, disponibiliteRepository, rdvRepository, notificationRepository);

        const createDisponibiliteRoute = CreateDisponibiliteRoute.create(createDisponibiliteUsecase, refreshTokenRepository);
        const listDisponibiliteRoute = ListDisponibiliteRoute.create(listDisponibiliteUsecase, refreshTokenRepository);
        const deleteDisponibiliteRoute = DeleteDisponibiliteRoute.create(deleteDisponibiliteUsecase, refreshTokenRepository);
        const reserverDisponibiliteRoute = ReserverDisponibiliteRoute.create(reserverDisponibiliteUsecase, refreshTokenRepository);

        // ─────────────────────────────
        // EXPORT STATS ADMIN
        // ─────────────────────────────
        const exportStatsUsecase = ExportStatsUseCase.create(statsRepository);
        const exportStatsRoute = ExportStatsRoute.create(exportStatsUsecase, refreshTokenRepository);

        // ─────────────────────────────
        // ANALYTICS INSERTION (US-022)
        // ─────────────────────────────
        const insertionRepository = InsertionRepositoryPrisma.create(prisma);
        const insertionRapportUsecase = InsertionRapportUseCase.create(insertionRepository);
        const insertionRapportRoute = InsertionRapportRoute.create(insertionRapportUsecase, refreshTokenRepository);
        const insertionRapportExportRoute = InsertionRapportExportRoute.create(insertionRapportUsecase, refreshTokenRepository);
        const insertionRapportEnvoyerRoute = InsertionRapportEnvoyerRoute.create(insertionRapportUsecase, refreshTokenRepository, auditService);

        // ─────────────────────────────
        // FORUM COMMUNAUTAIRE
        // ─────────────────────────────
        const forumRepository = ForumRepositoryPrisma.create(prisma);

        const createPostForumUsecase = CreatePostForumUseCase.create(forumRepository);
        const listPostForumUsecase = ListPostForumUseCase.create(forumRepository);
        const detailPostForumUsecase = DetailPostForumUseCase.create(forumRepository);
        const createReplyForumUsecase = CreateReplyForumUseCase.create(forumRepository);
        const toggleLikePostUsecase = ToggleLikePostForumUseCase.create(forumRepository);
        const moderateForumUsecase = ModerateForumUseCase.create(forumRepository);

        const createPostRoute = CreatePostRoute.create(createPostForumUsecase, refreshTokenRepository, auditService);
        const listPostRoute = ListPostRoute.create(listPostForumUsecase, refreshTokenRepository);
        const detailPostRoute = DetailPostRoute.create(detailPostForumUsecase, refreshTokenRepository);
        const createReplyRoute = CreateReplyRoute.create(createReplyForumUsecase, refreshTokenRepository, auditService);
        const toggleLikePostRoute = ToggleLikePostRoute.create(toggleLikePostUsecase, refreshTokenRepository);
        const moderatePostRoute = ModeratePostRoute.create(moderateForumUsecase, refreshTokenRepository, auditService);

        // ─────────────────────────────
        // PORTFOLIO
        // ─────────────────────────────
        const portfolioRepository = PortfolioRepositoryPrisma.create(prisma);

        const createPortfolioUsecase = CreatePortfolioUseCase.create(portfolioRepository);
        const updatePortfolioUsecase = UpdatePortfolioUseCase.create(portfolioRepository);
        const deletePortfolioUsecase = DeletePortfolioUseCase.create(portfolioRepository);
        const listPortfolioUsecase = ListPortfolioUseCase.create(portfolioRepository);
        const detailPortfolioUsecase = DetailPortfolioUseCase.create(portfolioRepository);

        const createPortfolioRoute = CreatePortfolioRoute.create(createPortfolioUsecase, refreshTokenRepository, auditService);
        const listPortfolioRoute = ListPortfolioRoute.create(listPortfolioUsecase, refreshTokenRepository);
        const publicPortfolioRoute = PublicPortfolioRoute.create(listPortfolioUsecase);
        const detailPortfolioRoute = DetailPortfolioRoute.create(detailPortfolioUsecase, refreshTokenRepository);
        const updatePortfolioRoute = UpdatePortfolioRoute.create(updatePortfolioUsecase, refreshTokenRepository, auditService);
        const deletePortfolioRoute = DeletePortfolioRoute.create(deletePortfolioUsecase, refreshTokenRepository, auditService);

        // ─────────────────────────────
        // AUDIT LOGS (routes admin)
        // ─────────────────────────────
        const listAuditRoute = ListAuditRoute.create(listAuditLogsUsecase, refreshTokenRepository);
        const exportAuditRoute = ExportAuditRoute.create(listAuditLogsUsecase, refreshTokenRepository);


        // ─────────────────────────────

// ─────────────────────────────
// ROUTES USER (mise à jour)
// ─────────────────────────────
const profileRoute = ProfileRoute.create(
    getProfileUsecase, 
    refreshTokenRepository
);

        // ─────────────────────────────
        // ROUTES FORMATION
        // ─────────────────────────────
        const createFormationRoute = CreateFormationRoute.create(createFormationUsecase, refreshTokenRepository);
        const listFormationRoute = ListFormationRoute.create(listFormationUsecase, refreshTokenRepository);
        const createModuleRoute = CreateModuleRoute.create(createModuleUsecase, refreshTokenRepository);


        // ─────────────────────────────
        // JOB DE NETTOYAGE (optionnel)
        // ─────────────────────────────
        // Nettoyer les tokens expirés toutes les heures
// main.ts

// ✅ Cleanup avec timeout et moins de retries
const cleanupJob = async () => {
    try {
        const timeoutPromise = new Promise((_, reject) => {
            setTimeout(() => reject(new Error("Cleanup timeout")), 15000);
        });
        
        const cleanupPromise = refreshTokenRepository.cleanupExpiredTokens();
        const count = await Promise.race([cleanupPromise, timeoutPromise]);
        
        if (typeof count === 'number' && count > 0) {
            console.log(`🧹 Cleaned up ${count} expired refresh tokens`);
        }
    } catch (error) {
        if ((error as any)?.message === "Cleanup timeout") {
            console.warn("⚠️ Cleanup timeout, skipping this cycle");
        } else {
            console.error("Cleanup job error:", error);
        }
    }
};

// ✅ Exécuter seulement toutes les 6 heures
setInterval(cleanupJob, 6 * 60 * 60 * 1000);

// ✅ Traiter les notifications programmées (rappels de consignes, annonces) chaque minute
const remindersJob = async () => {
    try {
        const count = await notificationRepository.processScheduledNotifications();
        if (count > 0) {
            console.log(`🔔 ${count} notification(s) envoyée(s)`);
        }
    } catch (error) {
        console.error("⚠️ Reminders job error:", error);
    }
};
setInterval(remindersJob, 60 * 1000);

console.log("✅ Server running, cleanup job scheduled");

        // ─────────────────────────────
        // API BOOTSTRAP
        // ─────────────────────────────
        const api = ApiExpress.create([
            registerRoute,
            loginRoute,
            refreshRoute,
            logoutRoute,
            profileRoute,
            listAllUsersRoute,
            updateProfilRoute,
            updateuserRoute,
            deleteUserRoute,

            //users
            createUserRoute,
            userStaticsRoute,
            getUserDetailRoute,

            // Admin user (ban/suspend/activate/unlock/role/reset)
            banUserRoute,
            suspendUserRoute,
            activateUserRoute,
            unlockUserRoute,
            updateUserRoleRoute,
            resetUserPasswordRoute,
            assignMentorRoute,
            listMentorAssignmentsRoute,
            
            // Formations
            createFormationRoute,
            listFormationRoute,
            listUserFormationsRoute,
            updateFormationRoute,
            submitFormationRoute,
            workflowPublishRoute,
            workflowPublishPatchRoute,
            workflowRectificationRoute,
            workflowRejectRoute,
            workflowMaintenanceRoute,
            workflowArchiveRoute,
            workflowRestoreRoute,
            detailFormationRoute,
            deleteFormationRoute,


            // Module
            createModuleRoute,
            listModuleRoute,
            detailModuleRoute,
            updateModuleRoute,
            deletemoduleroute,
            listmoduleByFormationRoute,

            // Cours
            createCoursRoute,
            listCoursRoute,
            listCourModuleByRoute,
            detailCoursRoute,
            checkCourAccessRoute,
            updateCoursRoute,
            deleteCoursRoute,
            markCoursVuRoute,
            saveSupportProgressionRoute,
            // Support
            addSupportRoute,
            listSupportRoute,
            listDetailSupportRoute,
            supportOfflineRoute,
            updateSupportRoute,
            deleteSupportRoute,
            publishSupportRoute,
            archiveSupportRoute,
            restoreSupportRoute,
            supportPdfInfoRoute,
            //enrollment
            createEnrollmentRoute,
            listpendingRoute,
            listUserEnrollmentRoute,
            updateStatusEnrollmentRoute,
            checkEnrollmentRoute,
            suspendEnrollmentRoute,
            confirmPaymentEnrollmentRoute,
            reactivateEnrollmentRoute,
            completeEnrollmentRoute,
            cancelEnrollmentRoute,
            countEnrollmentRoute,
            payEnrollmentRoute,

            // Consignes
            createConsigneRoute,
            listConsigneRoute,
            deleteConsigneRoute,

            // Notifications
            listNotificationRoute,
            markNotificationReadRoute,
            countUnreadNotificationRoute,
            syntheseProgressionRoute,
            moduleEtatRoute,

            // Coach
            listApprenantsRoute,
            searchApprenantsRoute,
            apprenantDetailRoute,
            validateProgressionRoute,
            coachStatsRoute,
            listFeedbacksRoute,
            listMyFeedbacksRoute,
            createFeedbackRoute,

            // Quiz
            createQuizRoute,
            listQuizRoute,
            detailQuizRoute,
            passQuizRoute,
            historyQuizRoute,

            // Certificats
            generateCertificatRoute,
            listCertificatsRoute,
            verifyCertificatRoute,
            qrCertificatRoute,

            // Messagerie
            sendMessageRoute,
            listConversationsRoute,
            listMessagesRoute,
            markMessageReadRoute,
            listMentorsRoute,

            // Gamification
            gamificationProfileRoute,
            gamificationBadgesRoute,
            gamificationClassementRoute,

            // Rendez-vous mentorat
            createRdvRoute,
            listRdvRoute,
            soumettreRenduRoute,
            listRendusRoute,
            corrigerRenduRoute,
            updateRdvStatutRoute,
            genererLienVisioRoute,
            listTraductionsRoute,

            // Annonces & ressources
            createAnnonceRoute,
            listAnnonceRoute,
            deleteAnnonceRoute,

            // Disponibilités mentor
            createDisponibiliteRoute,
            listDisponibiliteRoute,
            deleteDisponibiliteRoute,
            reserverDisponibiliteRoute,

            // Export stats admin
            exportStatsRoute,

            // Analytics insertion (admin)
            insertionRapportRoute,
            insertionRapportExportRoute,
            insertionRapportEnvoyerRoute,

            // Forum communautaire
            createPostRoute,
            listPostRoute,
            detailPostRoute,
            createReplyRoute,
            toggleLikePostRoute,
            moderatePostRoute,

            // Portfolio
            createPortfolioRoute,
            listPortfolioRoute,
            publicPortfolioRoute,
            detailPortfolioRoute,
            updatePortfolioRoute,
            deletePortfolioRoute,

            // Audit logs (admin)
            listAuditRoute,
            exportAuditRoute,

        ]);

        const PORT = Number(process.env.PORT) || 8000;
        api.start(PORT);

        console.log("✅ SERVER RUNNING on port", PORT);
        console.log("✅ Refresh token system active (PostgreSQL mode)");
        console.log("✅ Token cleanup job scheduled (every hour)");

        // await seedSystemUsers()

    } catch (error) {
        console.error("❌ APPLICATION ERROR", error);
        process.exit(1);
    }
}

main();