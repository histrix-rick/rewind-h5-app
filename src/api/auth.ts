// ==========================================
// 认证相关API
// ==========================================

import { post } from '@/utils/request';
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RealNameVerifyRequest,
  RealNameVerifyResponse,
  SendSmsCodeRequest,
  SmsLoginRequest
} from '@/types';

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

// ==========================================
// 实名认证相关API
// ==========================================

// 实名认证验证
export const verifyRealName = (data: RealNameVerifyRequest) => {
  return new Promise<RealNameVerifyResponse>((resolve, reject) => {
    uni.request({
      url: AUTH_BASE_URL + '/auth/realname/verify',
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
            title: responseData.message || '认证失败',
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

// ==========================================
// 短信验证码相关API
// ==========================================

// 发送短信验证码
export const sendSmsCode = (data: SendSmsCodeRequest) => {
  return new Promise<void>((resolve, reject) => {
    uni.request({
      url: AUTH_BASE_URL + '/auth/sms/send-code',
      method: 'POST',
      data,
      header: {
        'Content-Type': 'application/json'
      },
      success: (res: any) => {
        const responseData = res.data as any;
        if (responseData.code === 200) {
          uni.showToast({
            title: '验证码已发送',
            icon: 'success'
          });
          resolve();
        } else {
          uni.showToast({
            title: responseData.message || '发送失败',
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

// 短信验证码登录
export const smsLogin = (data: SmsLoginRequest) => {
  return new Promise<LoginResponse>((resolve, reject) => {
    uni.request({
      url: AUTH_BASE_URL + '/auth/sms/login',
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
            title: responseData.message || '登录失败',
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

// 用户修改密码
export const changeUserPassword = (data: { oldPassword: string; newPassword: string; confirmPassword: string }) => {
  return new Promise<void>((resolve, reject) => {
    const token = uni.getStorageSync('accessToken');
    uni.request({
      url: AUTH_BASE_URL + '/auth/user/change-password',
      method: 'POST',
      data,
      header: {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
      },
      success: (res: any) => {
        const responseData = res.data as any;
        if (responseData.code === 200) {
          uni.showToast({
            title: '密码修改成功，请重新登录',
            icon: 'success'
          });
          resolve();
        } else {
          uni.showToast({
            title: responseData.message || '修改失败',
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

// 用户重置密码
export const resetUserPassword = (data: { phone: string; code: string; newPassword: string; confirmPassword: string }) => {
  return new Promise<void>((resolve, reject) => {
    uni.request({
      url: AUTH_BASE_URL + '/auth/user/reset-password',
      method: 'POST',
      data,
      header: {
        'Content-Type': 'application/json'
      },
      success: (res: any) => {
        const responseData = res.data as any;
        if (responseData.code === 200) {
          uni.showToast({
            title: '密码重置成功，请使用新密码登录',
            icon: 'success'
          });
          resolve();
        } else {
          uni.showToast({
            title: responseData.message || '重置失败',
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
