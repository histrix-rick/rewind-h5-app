// ==========================================
// 白日梦相关API
// ==========================================

import { get, post, put, del, postWithExtra, type EnhancedResponse } from '@/utils/request';
import type {
  Daydream,
  CreateDaydreamRequest,
  UpdateDaydreamRequest,
  DaydreamResponse,
  DaydreamDetailResponse,
  TimelineNode,
  TimelineNodeRequest,
  TimelineNodeResponse,
  CreateBranchRequest,
  UserAttribute,
  PageResponse,
  DreamContextRequest,
  DreamRelationshipRequest,
  LikeStatusResponse
} from '@/types';

// ==========================================
// 白日梦 API
// ==========================================

// 创建白日梦
export const createDaydream = (data: CreateDaydreamRequest) => {
  return post<DaydreamResponse>('/api/daydreams', data);
};

// 完整创建白日梦（包含上下文和关系）
export interface CreateDaydreamFullRequest {
  title: string;
  description?: string;
  coverUrl?: string;
  startDate: string;
  privacy?: number;
  context?: DreamContextRequest;
  relationships?: DreamRelationshipRequest[];
}

export const createDaydreamFull = (data: CreateDaydreamFullRequest) => {
  return post<DaydreamResponse>('/api/daydreams/full', data);
};

// 暂存白日梦（草稿）
export interface SaveDraftRequest {
  id?: string;
  title: string;
  description?: string;
  coverUrl?: string;
  startDate?: string;
  privacy?: number;
  context?: DreamContextRequest;
  relationships?: DreamRelationshipRequest[];
}

export const saveDaydreamDraft = (data: SaveDraftRequest) => {
  return post<DaydreamResponse>('/api/daydreams/draft', data);
};

// 更新白日梦
export const updateDaydream = (id: string, data: UpdateDaydreamRequest) => {
  return put<DaydreamResponse>(`/api/daydreams/${id}`, data);
};

// 获取白日梦详情
export const getDaydreamById = (id: string) => {
  return get<DaydreamResponse>(`/api/daydreams/${id}`);
};

// 获取白日梦完整详情（包含上下文和关系）
export const getDaydreamDetailById = (id: string) => {
  return get<DaydreamDetailResponse>(`/api/daydreams/${id}/detail`);
};

// 获取公开白日梦详情（无需登录）
export const getPublicDaydreamById = (id: string) => {
  return get<DaydreamResponse>(`/api/daydreams/public/${id}`);
};

// 结束白日梦
export const finishDaydream = (id: string) => {
  return post<DaydreamResponse>(`/api/daydreams/${id}/finish`);
};

// 归档白日梦
export const archiveDaydream = (id: string) => {
  return del<void>(`/api/daydreams/${id}`);
};

// 恢复已归档的白日梦
export const restoreDaydream = (id: string) => {
  return post<DaydreamResponse>(`/api/daydreams/${id}/restore`);
};

// 永久删除已归档的白日梦
export const permanentDeleteDaydream = (id: string) => {
  return del<void>(`/api/daydreams/${id}/permanent`);
};

// 获取我的归档梦境列表
export const getMyArchivedDaydreams = (params?: { page?: number; size?: number }) => {
  return get<PageResponse<DaydreamResponse>>('/api/daydreams/my/archived', params);
};

// 公开分享白日梦
export const publishDaydream = (id: string) => {
  return post<DaydreamResponse>(`/api/daydreams/${id}/publish`);
};

// 取消公开
export const unpublishDaydream = (id: string) => {
  return post<DaydreamResponse>(`/api/daydreams/${id}/unpublish`);
};

// 点赞白日梦
export const likeDaydream = (id: string) => {
  return post<void>(`/api/daydreams/${id}/like`);
};

// 取消点赞
export const unlikeDaydream = (id: string) => {
  return post<void>(`/api/daydreams/${id}/unlike`);
};

// 切换点赞状态
export const toggleLike = (id: string) => {
  return post<LikeStatusResponse>(`/api/daydreams/${id}/toggle-like`);
};

// 分享白日梦
export const shareDaydream = (id: string) => {
  return post<void>(`/api/daydreams/${id}/share`);
};

// 获取我的白日梦列表
export const getMyDaydreams = (params?: { status?: number; page?: number; size?: number }) => {
  return get<PageResponse<DaydreamResponse>>('/api/daydreams/my', params);
};

// 获取我的活跃白日梦列表
export const getMyActiveDaydreams = () => {
  return get<DaydreamResponse[]>('/api/daydreams/my/active');
};

// 获取公开白日梦列表
export const getPublicDreams = (params?: { page?: number; size?: number }) => {
  return get<PageResponse<DaydreamResponse>>('/api/daydreams/public', params);
};

// 搜索公开白日梦
export const searchPublicDreams = (keyword: string, params?: { page?: number; size?: number }) => {
  return get<PageResponse<DaydreamResponse>>('/api/daydreams/search', { keyword, ...params });
};

// 获取精选梦境（按点赞数排序）
export const getFeaturedDaydreams = (params?: { page?: number; size?: number }) => {
  return get<PageResponse<DaydreamResponse>>('/api/daydreams/featured', params);
};

// 获取白日梦进度
export const getDaydreamProgress = (id: string) => {
  return get<{ progress: number; currentDate: string; startDate: string }>(`/api/daydreams/${id}/progress`);
};

// ==========================================
// 时间轴 API
// ==========================================

// 获取时间轴
export const getTimeline = (dreamId: string, branchId?: string) => {
  return get<TimelineNodeResponse[]>(`/api/daydreams/${dreamId}/timeline`, branchId ? { branchId } : undefined);
};

// 添加时间轴节点（触发AI判定）
export const addTimelineNode = (dreamId: string, data: TimelineNodeRequest) => {
  return postWithExtra<TimelineNodeResponse>(`/api/daydreams/${dreamId}/timeline`, data);
};

// 创建分支（时间轴回溯）
export const createBranch = (dreamId: string, nodeId: string, data: CreateBranchRequest) => {
  return post<{ branchId: string }>(`/api/daydreams/${dreamId}/timeline/${nodeId}/branch`, data);
};

// 回滚到指定节点
export const rollbackToNode = (dreamId: string, nodeId: string) => {
  return post<void>(`/api/daydreams/${dreamId}/timeline/${nodeId}/rollback`);
};

// 撤销上一个决策
export const undoLastDecision = (dreamId: string, branchId?: string) => {
  return del<void>(`/api/daydreams/${dreamId}/timeline/undo`, branchId ? { branchId } : undefined);
};

// 重新判定某个节点
export const rejudgeNode = (dreamId: string, nodeId: string) => {
  return postWithExtra<TimelineNodeResponse>(`/api/daydreams/${dreamId}/timeline/${nodeId}/rejudge`);
};

// 查询节点判定状态
export const getNodeJudgmentStatus = (dreamId: string, nodeId: string) => {
  return get<{ status: string; node: TimelineNodeResponse }>(`/api/daydreams/${dreamId}/timeline/node/${nodeId}/status`);
};

// ==========================================
// 分支 API
// ==========================================

export interface DreamBranch {
  id: string;
  dreamId: string;
  parentNodeId?: string;
  branchName?: string;
  createdAt: string;
}

export interface CreateBranchRequest {
  branchName: string;
}

// 获取白日梦分支列表
export const getBranches = (id: string) => {
  return get<DreamBranch[]>(`/api/daydreams/${id}/branches`);
};

// ==========================================
// 用户属性 API
// ==========================================

// 获取我的属性
export const getMyAttribute = () => {
  return get<UserAttribute>('/api/user/attribute');
};
