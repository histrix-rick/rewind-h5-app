// ==========================================
// 通知消息 API
// ==========================================

import { get, post, put, del, type EnhancedResponse } from '@/utils/request';
import type { NotificationResponse, UnreadCountResponse, PageResponse } from '@/types';

/**
 * 获取通知列表
 */
export function getNotifications(unreadOnly?: boolean, page = 0, size = 20) {
  return get<PageResponse<NotificationResponse>>('/api/notifications', { unreadOnly, page, size });
}

/**
 * 获取未读通知数量
 */
export function getUnreadCount() {
  return get<UnreadCountResponse>('/api/notifications/unread/count');
}

/**
 * 标记通知为已读
 */
export function markAsRead(id: string) {
  return put<void>(`/api/notifications/${id}/read`);
}

/**
 * 标记所有通知为已读
 */
export function markAllAsRead() {
  return put<void>('/api/notifications/read-all');
}

/**
 * 删除通知
 */
export function deleteNotification(id: string) {
  return del<void>(`/api/notifications/${id}`);
}

/**
 * 删除所有通知
 */
export function deleteAllNotifications() {
  return del<void>('/api/notifications');
}
