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

