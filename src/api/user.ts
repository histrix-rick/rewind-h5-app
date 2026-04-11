// ==========================================
// 用户相关API
// ==========================================

import { get } from '@/utils/request';
import type { UserInfo, UserDetailResponse, DaydreamResponse, PageResponse } from '@/types';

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
