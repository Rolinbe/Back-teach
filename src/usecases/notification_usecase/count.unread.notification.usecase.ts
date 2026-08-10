// src/usecases/notification_usecase/count.unread.notification.usecase.ts

import type { NotificationGateway } from "../../domain/gateways/notification.gateway.js";

export class CountUnreadNotificationUseCase {
  private constructor(private readonly notificationGateway: NotificationGateway) {}

  public static create(notificationGateway: NotificationGateway): CountUnreadNotificationUseCase {
    return new CountUnreadNotificationUseCase(notificationGateway);
  }

  public async execute(userId: string) {
    const count = await this.notificationGateway.countUnreadByUserId(userId);
    return { count };
  }
}
