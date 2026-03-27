// ==========================================
// HTTP请求封装
// ==========================================

import type { ApiResponse } from '@/types';

const BASE_URL = 'http://localhost:8082';

// 增强的响应类型，包含data和extra
export interface EnhancedResponse<T> {
  data: T;
  extra?: Record<string, any>;
}

// 请求拦截器
const requestInterceptor = (options: UniApp.RequestOptions) => {
  // 添加token
  const token = uni.getStorageSync('accessToken');
  if (token) {
    options.header = {
      ...options.header,
      'Authorization': `Bearer ${token}`
    };
  }
  return options;
};

// 响应拦截器 - 返回增强响应
const responseInterceptor = <T>(res: UniApp.RequestSuccessCallbackResult): Promise<EnhancedResponse<T>> => {
  const data = res.data as ApiResponse<T>;

  if (data.code === 200) {
    return Promise.resolve({
      data: data.data,
      extra: data.extra
    });
  } else {
    // 错误处理
    if (data.code === 401) {
      // 未授权，清除token并跳转登录
      uni.removeStorageSync('accessToken');
      uni.removeStorageSync('userInfo');
      uni.reLaunch({
        url: '/pages/login/index'
      });
    }
    uni.showToast({
      title: data.message || '请求失败',
      icon: 'none'
    });
    return Promise.reject(new Error(data.message));
  }
};

// 错误处理
const errorHandler = (err: any) => {
  uni.showToast({
    title: err.errMsg || '网络错误',
    icon: 'none'
  });
  return Promise.reject(err);
};

// 封装请求方法 - 返回增强响应
export const request = <T>(options: UniApp.RequestOptions): Promise<EnhancedResponse<T>> => {
  options.url = BASE_URL + options.url;
  options.timeout = 30000;

  options = requestInterceptor(options);

  return new Promise((resolve, reject) => {
    uni.request({
      ...options,
      success: (res) => {
        responseInterceptor<T>(res).then(resolve).catch(reject);
      },
      fail: (err) => {
        errorHandler(err).then(resolve).catch(reject);
      }
    });
  });
};

// 快捷方法 - 保持向后兼容，只返回data
export const get = <T>(url: string, data?: any) => {
  return request<T>({
    url,
    method: 'GET',
    data
  }).then(res => res.data);
};

// 快捷方法 - 返回完整响应（包含extra）
export const getWithExtra = <T>(url: string, data?: any) => {
  return request<T>({
    url,
    method: 'GET',
    data
  });
};

// 快捷方法 - 保持向后兼容，只返回data
export const post = <T>(url: string, data?: any) => {
  return request<T>({
    url,
    method: 'POST',
    data,
    header: {
      'Content-Type': 'application/json'
    }
  }).then(res => res.data);
};

// 快捷方法 - 返回完整响应（包含extra）
export const postWithExtra = <T>(url: string, data?: any) => {
  return request<T>({
    url,
    method: 'POST',
    data,
    header: {
      'Content-Type': 'application/json'
    }
  });
};

// 快捷方法 - 保持向后兼容，只返回data
export const put = <T>(url: string, data?: any) => {
  return request<T>({
    url,
    method: 'PUT',
    data,
    header: {
      'Content-Type': 'application/json'
    }
  }).then(res => res.data);
};

// 快捷方法 - 返回完整响应（包含extra）
export const putWithExtra = <T>(url: string, data?: any) => {
  return request<T>({
    url,
    method: 'PUT',
    data,
    header: {
      'Content-Type': 'application/json'
    }
  });
};

// 快捷方法 - 保持向后兼容，只返回data
export const del = <T>(url: string, data?: any) => {
  return request<T>({
    url,
    method: 'DELETE',
    data
  }).then(res => res.data);
};

// 快捷方法 - 返回完整响应（包含extra）
export const delWithExtra = <T>(url: string, data?: any) => {
  return request<T>({
    url,
    method: 'DELETE',
    data
  });
};

// 快捷方法 - 保持向后兼容，只返回data
export const patch = <T>(url: string, data?: any) => {
  return request<T>({
    url,
    method: 'PATCH',
    data,
    header: {
      'Content-Type': 'application/json'
    }
  }).then(res => res.data);
};

// 快捷方法 - 返回完整响应（包含extra）
export const patchWithExtra = <T>(url: string, data?: any) => {
  return request<T>({
    url,
    method: 'PATCH',
    data,
    header: {
      'Content-Type': 'application/json'
    }
  });
};
