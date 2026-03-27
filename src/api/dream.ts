// ==========================================
// 梦境相关API
// ==========================================

import { get, post, put, del } from '@/utils/request';
import type { Dream, CreateDreamRequest, UpdateDreamRequest, PageResponse } from '@/types';

// 创建梦境
export const createDream = (data: CreateDreamRequest) => {
  return post<Dream>('/api/dreams', data);
};

// 更新梦境
export const updateDream = (id: string, data: UpdateDreamRequest) => {
  return put<Dream>(`/api/dreams/${id}`, data);
};

// 获取梦境详情
export const getDreamById = (id: string) => {
  return get<Dream>(`/api/dreams/${id}`);
};

// 获取公开梦境详情（无需登录）
export const getPublicDreamById = (id: string) => {
  return get<Dream>(`/api/dreams/public/${id}`);
};

// 删除梦境
export const deleteDream = (id: string) => {
  return del<void>(`/api/dreams/${id}`);
};

// 公开分享梦境
export const publishDream = (id: string) => {
  return post<Dream>(`/api/dreams/${id}/publish`);
};

// 取消公开
export const unpublishDream = (id: string) => {
  return post<Dream>(`/api/dreams/${id}/unpublish`);
};

// 点赞梦境
export const likeDream = (id: string) => {
  return post<void>(`/api/dreams/${id}/like`);
};

// 取消点赞
export const unlikeDream = (id: string) => {
  return post<void>(`/api/dreams/${id}/unlike`);
};

// 分享梦境
export const shareDream = (id: string) => {
  return post<void>(`/api/dreams/${id}/share`);
};

// 获取我的梦境列表
export const getMyDreams = (params?: { status?: number; page?: number; size?: number }) => {
  return get<PageResponse<Dream>>('/api/dreams/my', params);
};

// 获取公开梦境列表
export const getPublicDreams = (params?: { page?: number; size?: number }) => {
  return get<PageResponse<Dream>>('/api/dreams/public', params);
};

// 搜索公开梦境
export const searchPublicDreams = (keyword: string, params?: { page?: number; size?: number }) => {
  return get<PageResponse<Dream>>('/api/dreams/search', { keyword, ...params });
};
