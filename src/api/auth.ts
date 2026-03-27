// ==========================================
// 认证相关API
// ==========================================

import { post } from '@/utils/request';
import type { LoginRequest, LoginResponse, RegisterRequest } from '@/types';

// 登录 - 使用单独请求，直接指定auth端口
const AUTH_BASE_URL = 'http://localhost:8080';

// 登录
export const login = (data: LoginRequest) => {
  return new Promise<LoginResponse>((resolve, reject) => {
    uni.request({
      url: AUTH_BASE_URL + '/auth/login',
      method: 'POST',
      data,
      header: {
        'Content-Type': 'application/json'
      },
      success: (res: any) => {
        const responseData = res.data as any;
        if (responseData.code === 200) {
          resolve(responseData.data);
        } else {
          uni.showToast({
            title: responseData.message || '请求失败',
            icon: 'none'
          });
          reject(new Error(responseData.message));
        }
      },
      fail: (err: any) => {
        uni.showToast({
          title: err.errMsg || '网络错误',
          icon: 'none'
        });
        reject(err);
      }
    });
  });
};

// 注册
export const register = (data: RegisterRequest) => {
  return new Promise<LoginResponse>((resolve, reject) => {
    uni.request({
      url: AUTH_BASE_URL + '/auth/register',
      method: 'POST',
      data,
      header: {
        'Content-Type': 'application/json'
      },
      success: (res: any) => {
        const responseData = res.data as any;
        if (responseData.code === 200) {
          resolve(responseData.data);
        } else {
          uni.showToast({
            title: responseData.message || '请求失败',
            icon: 'none'
          });
          reject(new Error(responseData.message));
        }
      },
      fail: (err: any) => {
        uni.showToast({
          title: err.errMsg || '网络错误',
          icon: 'none'
        });
        reject(err);
      }
    });
  });
};
