// src/usecases/notification_usecase/list.notification.usecase.ts

import type { NotificationGateway } from "../../domain/gateways/notification.gateway.js";

export class ListNotificationUseCase {
  private constructor(private readonly notificationGateway: NotificationGateway) {}

  public static create(notificationGateway: NotificationGateway): ListNotificationUseCase {
    return new ListNotificationUseCase(notificationGateway);
  }

  public async execute(userId: string) {
    return this.notificationGateway.findByUserId(userId);
  }
}
