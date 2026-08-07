// main.ts

import { prisma } from "./package/prisma/prisma.js";
import { ApiExpress } from "./infrastructure/api/express/api.express.js";

// AUTH / USERS
import { UserRepositoryPrisma } from "./infrastructure/repositories/user.repository.js";
import { Argon2Hasher } from "./infrastructure/security/argon2-hasher.js";
import { JwtService } from "./infrastructure/security/jwt.service.js";
import { UpdateFormationUseCase } from "./usecases/formation_usecase/update.formation.usecase.js";
import { UpdateFormationRoute } from "./infrastructure/api/express/routes/formation/update.formation.route.js";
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
import { AdminRoute } from "./infrastructure/api/express/routes/admin/admin.route.js";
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
import { DetailCoursUseCase } from "./usecases/cours_usecase/list.detail.cours.js";
import { UpdateCoursUseCase } from "./usecases/cours_usecase/update.cours.usecase.js";
import { DeleteCoursUseCase } from "./usecases/cours_usecase/delete.cours.usecase.js";
import { MarkCoursVuUseCase } from "./usecases/cours_usecase/mark.cours.vu.usecase.js";
import { CreateCoursRoute } from "./infrastructure/api/express/routes/cours/create.cours.route.js";
import { ListCoursRoute } from "./infrastructure/api/express/routes/cours/list.cours.route.js";
import { CheckCoursAccessRoute, DetailCoursRoute } from "./infrastructure/api/express/routes/cours/list.detail.cours.route.js";
import { UpdateCoursRoute } from "./infrastructure/api/express/routes/cours/update.cours.route.js";
import { DeleteCoursRoute } from "./infrastructure/api/express/routes/cours/delete.cours.route.js";
import { MarkCoursVuRoute } from "./infrastructure/api/express/routes/cours/mark.vu.cours.route.js";
import { DeleteUserUseCase } from "./usecases/user_usecase/admin/delete.user.usecase.js";
import { DeleteUserRoute } from "./infrastructure/api/express/routes/admin/delete.user.route.js";
import { DetailSupportUseCase } from "./usecases/support_usecase/list.detail.support.usecase.js";
import { UpdateSupportUseCase } from "./usecases/support_usecase/update.support.usecase.js";
import { DeleteSupportUseCase } from "./usecases/support_usecase/delete.support.usecase.js";
import { DetailSupportRoute } from "./infrastructure/api/express/routes/support/list.detail.support.route.js";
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
import { CreateEnrollmentRoute } from "./infrastructure/api/express/routes/enrollment/create.enrollment.route.js";
import { ListPendingPaymentsRoute } from "./infrastructure/api/express/routes/enrollment/list.pending.enrollment.route.js";
import { ListUserEnrollmentsRoute } from "./infrastructure/api/express/routes/enrollment/list.user.enrollment.route.js";
import { ConfirmPaymentRoute } from "./infrastructure/api/express/routes/enrollment/confirm.payment.route.js";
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

// CONSIGNES / NOTIFICATIONS
import { ConsigneRepositoryPrisma } from "./infrastructure/repositories/consigne.repository.js";
import { NotificationRepositoryPrisma } from "./infrastructure/repositories/notification.repository.js";
import { CreateConsigneUseCase } from "./usecases/consigne_usecase/create.consigne.usecase.js";
import { ListConsigneUseCase } from "./usecases/consigne_usecase/list.consigne.usecase.js";
import { DeleteConsigneUseCase } from "./usecases/consigne_usecase/delete.consigne.usecase.js";
import { ListNotificationUseCase } from "./usecases/notification_usecase/list.notification.usecase.js";
import { MarkNotificationReadUseCase } from "./usecases/notification_usecase/mark.notification.read.usecase.js";
import { CreateConsigneRoute } from "./infrastructure/api/express/routes/consigne/create.consigne.route.js";
import { ListConsigneRoute } from "./infrastructure/api/express/routes/consigne/list.consigne.route.js";
import { DeleteConsigneRoute } from "./infrastructure/api/express/routes/consigne/delete.consigne.route.js";
import { ListNotificationRoute } from "./infrastructure/api/express/routes/notification/list.notification.route.js";
import { MarkNotificationReadRoute } from "./infrastructure/api/express/routes/notification/mark.notification.read.route.js";

// COACH (interface mentor)
import { CoachRepositoryPrisma } from "./infrastructure/repositories/coach.repository.js";
import { FeedbackRepositoryPrisma } from "./infrastructure/repositories/feedback.repository.js";
import { ListApprenantsUseCase } from "./usecases/coach_usecase/list.apprenants.usecase.js";
import { ApprenantDetailUseCase } from "./usecases/coach_usecase/apprenant.detail.usecase.js";
import { ListFeedbacksUseCase } from "./usecases/coach_usecase/list.feedbacks.usecase.js";
import { CreateFeedbackUseCase } from "./usecases/coach_usecase/create.feedback.usecase.js";
import { ListApprenantsRoute } from "./infrastructure/api/express/routes/coach/list.apprenants.route.js";
import { ApprenantDetailRoute } from "./infrastructure/api/express/routes/coach/apprenant.detail.route.js";
import { ListFeedbacksRoute } from "./infrastructure/api/express/routes/coach/list.feedbacks.route.js";
import { CreateFeedbackRoute } from "./infrastructure/api/express/routes/coach/create.feedback.route.js";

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
        const coursRepository = CoursRepositoryPrisma.create(prisma);
        const enrollmentrepository = EnrollmentRepositoryPrisma.create(prisma)
        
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
        const deleteFormationUsecase = DeleteFormationUseCase.create(formationRepository);
        const updateFormationRoute = UpdateFormationRoute.create(updateFormationUsecase, refreshTokenRepository);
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
        const createEnrollmentUsecase = CreateEnrollmentUseCase.create(enrollmentrepository, formationRepository, userRepository);
        const listpendingEnrollmentUsecase = ListPendingPaymentsUseCase.create(enrollmentrepository);
        const listUserEnrollmentUsecase = ListUserEnrollmentsUseCase.create(enrollmentrepository);
        const confirmPaymentEnrollmentUsecase = ConfirmPaymentUseCase.create(enrollmentrepository, formationRepository, userRepository);
        const checkEnrollmentUsecase = CheckEnrollmentUseCase.create(enrollmentrepository);
        const suspendEnrollmentUsecase = SuspendEnrollmentUseCase.create(enrollmentrepository);
        const reactivateEnrollmentUsecase = ReactivateEnrollmentUseCase.create(enrollmentrepository);
        const updateStatusEnrollmentUsecase = UpdateEnrollmentStatusUseCase.create(enrollmentrepository);
        const completeEnrollmentUsecase = CompleteEnrollmentUseCase.create(enrollmentrepository);
        const cancelEnrollmentUsecase = CancelPaymentUseCase.create(enrollmentrepository,userRepository );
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

        // ─────────────────────────────
        // USECASES COURS
        // ─────────────────────────────
        const createCoursUsecase = CreateCoursUseCase.create(coursRepository);
        const listCoursUsecase = ListCoursUseCase.create(coursRepository);
        const listDetailCoursUsecase = DetailCoursUseCase.create(coursRepository, moduleRepository, formationRepository);
        const updateCoursUsecase = UpdateCoursUseCase.create(coursRepository, supportRepository);
        const deleteCoursUsecase = DeleteCoursUseCase.create(coursRepository, supportRepository);
        const markCoursVuUsecase = MarkCoursVuUseCase.create(coursRepository);


        // ─────────────────────────────
        // ROUTES COURS 
        // ─────────────────────────────
        const createCoursRoute = CreateCoursRoute.create(createCoursUsecase, refreshTokenRepository);
        const listCoursRoute = ListCoursRoute.create(listCoursUsecase, refreshTokenRepository);
        const detailCoursRoute = DetailCoursRoute.create(listDetailCoursUsecase, refreshTokenRepository);
        const updateCoursRoute = UpdateCoursRoute.create(updateCoursUsecase, refreshTokenRepository);
        const deleteCoursRoute = DeleteCoursRoute.create(deleteCoursUsecase, refreshTokenRepository);
        const markCoursVuRoute = MarkCoursVuRoute.create(markCoursVuUsecase, refreshTokenRepository);
        const listCourModuleByRoute = ListCoursByModuleRoute.create(listCoursUsecase, refreshTokenRepository);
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
        const listDetailSupportUsecase = DetailSupportUseCase.create(supportRepository, coursRepository, moduleRepository,formationRepository);
        const updateSupportUsecase = UpdateSupportUseCase.create(supportRepository);
        const deleteSupportUsecase = DeleteSupportUseCase.create(supportRepository);

        // ─────────────────────────────
        // ROUTES SUPPORT
        // ─────────────────────────────
        const addSupportRoute = CreateSupportRoute.create(addSupportUseCase, refreshTokenRepository);
        const listSupportRoute = ListSupportRoute.create(listSupportUseCase, refreshTokenRepository);
        const listDetailSupportRoute = DetailSupportRoute.create(listDetailSupportUsecase, refreshTokenRepository);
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
        // ROUTES AUTH (avec refresh token)
        // ─────────────────────────────
// ─────────────────────────────
// ROUTES AUTH (avec refresh token)
// ─────────────────────────────
const registerRoute = RegisterUserRoute.create(registerUsecase);
const loginRoute = LoginRoute.create(loginUsecase);
const refreshRoute = RefreshRoute.create(jwtService, refreshTokenRepository);  // ← 2 arguments
const logoutRoute = LogoutRoute.create(refreshTokenRepository);
const deleteUserUsecase = DeleteUserUseCase.create(userRepository)
const deleteUserRoute = DeleteUserRoute.create(deleteUserUsecase,refreshTokenRepository)
        // ─────────────────────────────
        // USECASE USER
        // ─────────────────────────────
const createUserUsecase = CreateUserUseCase.create(userRepository, hashService)
const getUserDetailUsecase = GetUserDetailUseCase.create(userRepository)
const userstaticsUsecase = UserStatisticsUseCase.create(userRepository)
        // ─────────────────────────────
        // ROUTES USER
        // ─────────────────────────────
const createUserRoute = CreateUserRoute.create(createUserUsecase,refreshTokenRepository)
const userStaticsRoute = UserStatisticsRoute.create(userstaticsUsecase,refreshTokenRepository)
const getUserDetailRoute = GetUserDetailRoute.create(getUserDetailUsecase, refreshTokenRepository)

        // ─────────────────────────────
        // USECASES CONSIGNES / NOTIFICATIONS
        // ─────────────────────────────
        const createConsigneUsecase = CreateConsigneUseCase.create(consigneRepository, notificationRepository);
        const listConsigneUsecase = ListConsigneUseCase.create(consigneRepository);
        const deleteConsigneUsecase = DeleteConsigneUseCase.create(consigneRepository);
        const listNotificationUsecase = ListNotificationUseCase.create(notificationRepository);
        const markNotificationReadUsecase = MarkNotificationReadUseCase.create(notificationRepository);

        // ─────────────────────────────
        // ROUTES CONSIGNES / NOTIFICATIONS
        // ─────────────────────────────
        const createConsigneRoute = CreateConsigneRoute.create(createConsigneUsecase, refreshTokenRepository);
        const listConsigneRoute = ListConsigneRoute.create(listConsigneUsecase, refreshTokenRepository);
        const deleteConsigneRoute = DeleteConsigneRoute.create(deleteConsigneUsecase, refreshTokenRepository);
        const listNotificationRoute = ListNotificationRoute.create(listNotificationUsecase, refreshTokenRepository);
        const markNotificationReadRoute = MarkNotificationReadRoute.create(markNotificationReadUsecase, refreshTokenRepository);

        // ─────────────────────────────
        // COACH (interface mentor)
        // ─────────────────────────────
        const coachRepository = CoachRepositoryPrisma.create(prisma);
        const feedbackRepository = FeedbackRepositoryPrisma.create(prisma);

        const listApprenantsUsecase = ListApprenantsUseCase.create(coachRepository);
        const apprenantDetailUsecase = ApprenantDetailUseCase.create(coachRepository);
        const listFeedbacksUsecase = ListFeedbacksUseCase.create(feedbackRepository);
        const createFeedbackUsecase = CreateFeedbackUseCase.create(feedbackRepository, coachRepository, notificationRepository);

        const listApprenantsRoute = ListApprenantsRoute.create(listApprenantsUsecase, refreshTokenRepository);
        const apprenantDetailRoute = ApprenantDetailRoute.create(apprenantDetailUsecase, refreshTokenRepository);
        const listFeedbacksRoute = ListFeedbacksRoute.create(listFeedbacksUsecase, refreshTokenRepository);
        const createFeedbackRoute = CreateFeedbackRoute.create(createFeedbackUsecase, refreshTokenRepository);


        // ─────────────────────────────

// ─────────────────────────────
// ROUTES USER (mise à jour)
// ─────────────────────────────
const profileRoute = ProfileRoute.create(
    getProfileUsecase, 
    refreshTokenRepository
);
const adminRoute = AdminRoute.create(
    userRepository as any, 
    refreshTokenRepository  // Ajoutez refreshTokenRepository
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
            adminRoute,
            updateProfilRoute,
            updateuserRoute,
            deleteUserRoute,

            //users
            createUserRoute,
            userStaticsRoute,
            getUserDetailRoute,
            
            // Formations
            createFormationRoute,
            listFormationRoute,
            listUserFormationsRoute,
            updateFormationRoute,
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
            // Support
            addSupportRoute,
            listSupportRoute,
            listDetailSupportRoute,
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

            // Consignes
            createConsigneRoute,
            listConsigneRoute,
            deleteConsigneRoute,

            // Notifications
            listNotificationRoute,
            markNotificationReadRoute,

            // Coach
            listApprenantsRoute,
            apprenantDetailRoute,
            listFeedbacksRoute,
            createFeedbackRoute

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