// ==========================================
// 梦境上下文API
// ==========================================

import { get, post, put, del } from '@/utils/request';
import type {
  DreamContext,
  DreamContextRequest,
  DreamRelationship,
  DreamRelationshipRequest
} from '@/types';

// ==========================================
// 梦境上下文 API
// ==========================================

// 获取指定节点的上下文
export const getContextByNode = (daydreamId: string, nodeId: string) => {
  return get<DreamContext>(`/api/daydreams/${daydreamId}/context/nodes/${nodeId}`);
};

// 获取梦境的所有上下文历史
export const getContexts = (daydreamId: string) => {
  return get<DreamContext[]>(`/api/daydreams/${daydreamId}/context`);
};

// 创建节点上下文
export const createContext = (daydreamId: string, nodeId: string, data: DreamContextRequest) => {
  return post<DreamContext>(`/api/daydreams/${daydreamId}/context/nodes/${nodeId}`, data);
};

// 更新节点上下文
export const updateContext = (daydreamId: string, contextId: string, data: DreamContextRequest) => {
  return put<DreamContext>(`/api/daydreams/${daydreamId}/context/${contextId}`, data);
};

// 复制上下文到新节点
export const copyContext = (daydreamId: string, fromNodeId: string, toNodeId: string) => {
  return post<DreamContext>(`/api/daydreams/${daydreamId}/context/copy`, null, { fromNodeId, toNodeId });
};

// ==========================================
// 人物关系 API
// ==========================================

// 获取指定节点的人物关系
export const getRelationshipsByNode = (daydreamId: string, nodeId: string) => {
  return get<DreamRelationship[]>(`/api/daydreams/${daydreamId}/context/nodes/${nodeId}/relationships`);
};

// 获取梦境的所有人物关系
export const getAllRelationships = (daydreamId: string) => {
  return get<DreamRelationship[]>(`/api/daydreams/${daydreamId}/context/relationships`);
};

// 添加人物关系
export const addRelationship = (daydreamId: string, nodeId: string, data: DreamRelationshipRequest) => {
  return post<DreamRelationship>(`/api/daydreams/${daydreamId}/context/nodes/${nodeId}/relationships`, data);
};

// 更新人物关系
export const updateRelationship = (daydreamId: string, relationshipId: string, data: DreamRelationshipRequest) => {
  return put<DreamRelationship>(`/api/daydreams/${daydreamId}/context/relationships/${relationshipId}`, data);
};

// 删除人物关系
export const deleteRelationship = (daydreamId: string, relationshipId: string) => {
  return del<void>(`/api/daydreams/${daydreamId}/context/relationships/${relationshipId}`);
};

// 复制人物关系到新节点
export const copyRelationships = (daydreamId: string, fromNodeId: string, toNodeId: string) => {
  return post<DreamRelationship[]>(`/api/daydreams/${daydreamId}/context/relationships/copy`, null, { fromNodeId, toNodeId });
};
