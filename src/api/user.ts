// ==========================================
// 用户相关API
// ==========================================

import { get } from '@/utils/request';
import type { UserInfo } from '@/types';

// 获取用户信息
export const getUserProfile = () => {
  return get<UserInfo>('/app/user/profile');
};
