// ==========================================
// 用户状态管理
// ==========================================

import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { UserInfo } from '@/types';

export const useUserStore = defineStore('user', () => {
  // 状态
  const token = ref<string>('');
  const userInfo = ref<UserInfo | null>(null);

  // 初始化
  const init = () => {
    const savedToken = uni.getStorageSync('accessToken');
    const savedUserInfo = uni.getStorageSync('userInfo');
    if (savedToken) {
      token.value = savedToken;
    }
    if (savedUserInfo) {
      userInfo.value = JSON.parse(savedUserInfo);
    }
  };

  // 设置token
  const setToken = (newToken: string) => {
    token.value = newToken;
    uni.setStorageSync('accessToken', newToken);
  };

  // 设置用户信息
  const setUserInfo = (info: UserInfo) => {
    userInfo.value = info;
    uni.setStorageSync('userInfo', JSON.stringify(info));
  };

  // 登出
  const logout = () => {
    token.value = '';
    userInfo.value = null;
    uni.removeStorageSync('accessToken');
    uni.removeStorageSync('userInfo');
  };

  // 是否已登录
  const isLoggedIn = () => {
    return !!token.value;
  };

  return {
    token,
    userInfo,
    init,
    setToken,
    setUserInfo,
    logout,
    isLoggedIn
  };
}, {
  persist: {
    storage: {
      getItem: (key) => uni.getStorageSync(key),
      setItem: (key, value) => uni.setStorageSync(key, value)
    }
  }
});
