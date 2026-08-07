// src/domain/gateways/notification.gateway.ts
export interface ConsigneReminderSource {
  id: string;
  titre: string;
  date: Date;
  apprenantId: string | null;
  formationId: string | null;
}

export interface UserNotification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  action: string | null;
  metadata: unknown;
  status: string;
  priority: string;
  readAt: Date | null;
  scheduledFor: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CustomNotificationInput {
  userId: string;
  type: string;
  title: string;
  message: string;
  action?: string | null;
  metadata?: Record<string, unknown> | null;
}

export interface NotificationGateway {
  createConsigneReminders(consigne: ConsigneReminderSource): Promise<number>;
  createCustomNotification(input: CustomNotificationInput): Promise<UserNotification | null>;
  findByUserId(userId: string, limit?: number): Promise<UserNotification[]>;
  markRead(id: string, userId: string): Promise<boolean>;
}
