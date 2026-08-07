// src/usecases/notification_usecase/mark.notification.read.usecase.ts

import type { NotificationGateway } from "../../domain/gateways/notification.gateway.js";

export class MarkNotificationReadUseCase {
  private constructor(private readonly notificationGateway: NotificationGateway) {}

  public static create(notificationGateway: NotificationGateway): MarkNotificationReadUseCase {
    return new MarkNotificationReadUseCase(notificationGateway);
  }

  public async execute(id: string, userId: string): Promise<{ success: boolean }> {
    const updated = await this.notificationGateway.markRead(id, userId);
    if (!updated) {
      throw new Error("Notification non trouvée");
    }
    return { success: true };
  }
}
