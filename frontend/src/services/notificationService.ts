import { apiRequest } from './api';
import type { NotificationItem, NotificationListResponse } from '../types/notification';

export const notificationService = {
  getNotifications(): Promise<NotificationListResponse> {
    return apiRequest<NotificationListResponse>('/notifications');
  },

  markAsRead(id: number): Promise<NotificationItem> {
    return apiRequest<NotificationItem>(`/notifications/${id}/read`, {
      method: 'PATCH',
    });
  },

  markAllAsRead(): Promise<{ marked_read: number }> {
    return apiRequest<{ marked_read: number }>('/notifications/read-all', {
      method: 'POST',
    });
  },
};
