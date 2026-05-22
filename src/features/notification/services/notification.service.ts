import { apiRequest } from '@/lib/api/http';
import type {
  ListNotificationsParams,
  ListNotificationsResponse,
  UnreadCountResponse,
} from '@/features/notification/types/notification.types';

export async function listNotifications(
  params: ListNotificationsParams = {},
): Promise<ListNotificationsResponse> {
  return apiRequest<ListNotificationsResponse>('/notifications', {
    query: params,
  });
}

export async function getUnreadCount(): Promise<number> {
  try {
    const res = await apiRequest<UnreadCountResponse>(
      '/notifications/unread-count',
    );
    return res.unreadCount ?? 0;
  } catch {
    return 0;
  }
}

export async function markNotificationAsRead(
  notificationId: string,
): Promise<void> {
  await apiRequest<void>(`/notifications/${notificationId}/mark-as-read`, {
    method: 'POST',
  });
}

export async function markAllNotificationsAsRead(): Promise<void> {
  await apiRequest<void>('/notifications/mark-all-as-read', {
    method: 'POST',
  });
}
