// ==========================================
// 梦境人物关系 API
// ==========================================

import { get, post, put, del } from '@/utils/request';
import type {
  DreamRelationship,
  DreamRelationshipRequest
} from '@/types';

// 获取梦境的所有人物关系
export const getRelationshipsByDream = (dreamId: string) => {
  return get<DreamRelationship[]>(`/api/dream-relationships/dream/${dreamId}`);
};

// 获取梦境指定节点的人物关系
export const getRelationshipsByDreamAndNode = (dreamId: string, nodeId: string) => {
  return get<DreamRelationship[]>(`/api/dream-relationships/dream/${dreamId}/node/${nodeId}`);
};

// 添加人物关系
export const addRelationship = (dreamId: string, nodeId: string, data: DreamRelationshipRequest) => {
  return post<DreamRelationship>(`/api/dream-relationships/dream/${dreamId}/node/${nodeId}`, data);
};

// 更新人物关系
export const updateRelationship = (id: string, data: DreamRelationshipRequest) => {
  return put<DreamRelationship>(`/api/dream-relationships/${id}`, data);
};

// 删除人物关系
export const deleteRelationship = (id: string) => {
  return del<void>(`/api/dream-relationships/${id}`);
};
