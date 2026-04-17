// ==========================================
// 文件上传相关API
// ==========================================

import { request } from '@/utils/request';

export interface FileUploadResponse {
  id: string;
  fileName: string;
  originalName: string;
  fileUrl: string;
  fileSize: number;
}

// 上传文件
export const uploadFile = (filePath: string) => {
  return new Promise<FileUploadResponse>((resolve, reject) => {
    const token = uni.getStorageSync('accessToken');

    uni.uploadFile({
      url: 'http://localhost:8082/api/files/upload',
      filePath: filePath,
      name: 'file',
      header: {
        'Authorization': token ? `Bearer ${token}` : ''
      },
      success: (uploadFileRes) => {
        try {
          const data = JSON.parse(uploadFileRes.data);
          if (data.code === 200) {
            resolve(data.data);
          } else {
            uni.showToast({
              title: data.message || '上传失败',
              icon: 'none'
            });
            reject(new Error(data.message));
          }
        } catch (e) {
          uni.showToast({
            title: '上传失败',
            icon: 'none'
          });
          reject(e);
        }
      },
      fail: (err) => {
        uni.showToast({
          title: '上传失败',
          icon: 'none'
        });
        reject(err);
      }
    });
  });
};

// base64转blob
const base64ToBlob = (base64: string, mimeType: string = 'image/jpeg') => {
  const byteString = atob(base64.split(',')[1]);
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i);
  }
  return new Blob([ab], { type: mimeType });
};

// 上传base64图片（H5）
export const uploadBase64Image = (base64: string) => {
  return new Promise<FileUploadResponse>((resolve, reject) => {
    const token = uni.getStorageSync('accessToken');

    // #ifdef H5
    const blob = base64ToBlob(base64);
    const formData = new FormData();
    formData.append('file', blob, 'avatar.jpg');

    fetch('http://localhost:8082/api/files/upload', {
      method: 'POST',
      headers: {
        'Authorization': token ? `Bearer ${token}` : ''
      },
      body: formData
    })
      .then(res => res.json())
      .then(data => {
        if (data.code === 200) {
          resolve(data.data);
        } else {
          uni.showToast({
            title: data.message || '上传失败',
            icon: 'none'
          });
          reject(new Error(data.message));
        }
      })
      .catch(err => {
        uni.showToast({
          title: '上传失败',
          icon: 'none'
        });
        reject(err);
      });
    // #endif

    // #ifndef H5
    reject(new Error('仅支持H5环境'));
    // #endif
  });
};

