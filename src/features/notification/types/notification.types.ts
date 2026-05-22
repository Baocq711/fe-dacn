import type { PaginationResponse } from '@/features/common/types/api.types';

export interface Notification {
  notificationId: string;
  userId: string;
  type: string;
  title: string;
  body: string;
  data?: string;
  isRead: boolean;
  createdAt: string;
}

export interface ListNotificationsParams {
  page?: number;
  limit?: number;
}

export interface ListNotificationsResponse {
  notifications: Notification[];
  pagination: PaginationResponse;
}

export interface UnreadCountResponse {
  unreadCount: number;
}
