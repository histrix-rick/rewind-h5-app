// ==========================================
// 用户相关API
// ==========================================

import { get, put } from '@/utils/request';
import type { UserInfo, UserDetailResponse, DaydreamResponse, PageResponse, UserStatsResponse } from '@/types';

// 获取用户信息
export const getUserProfile = () => {
  return get<UserInfo>('/api/user/profile');
};

// 获取用户详情
export const getUserDetail = (userId: string) => {
  return get<UserDetailResponse>(`/api/user/${userId}/detail`);
};

// 获取用户公开梦境列表
export const getUserPublicDreams = (userId: string, params?: { page?: number; size?: number }) => {
  return get<PageResponse<DaydreamResponse>>(`/api/user/${userId}/public-dreams`, params);
};

// 获取用户统计数据
export const getUserStats = () => {
  return get<UserStatsResponse>('/api/user/stats');
};

// 更新用户头像
export const updateAvatar = (avatarUrl: string) => {
  return put<UserInfo>('/api/user/avatar', { avatarUrl });
};

// 更新用户昵称
export const updateNickname = (nickname: string) => {
  return put<UserInfo>('/api/user/nickname', { nickname });
};
