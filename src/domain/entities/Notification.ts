import { NotificationPriority, NotificationType } from "../../shared/constant";



export interface Notification {
  type: NotificationType;
  priority: NotificationPriority;
  message: string;
  action?: string;
}