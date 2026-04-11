// ==========================================
// 梦境互动 API - 点赞、评论
// ==========================================

import { request } from '@/utils/request';
import type {
  LikeStatusResponse,
  DreamCommentRequest,
  DreamCommentResponse,
  PageResponse
} from '@/types';

const BASE_URL = '/api/dream-interactions';

// ==================== 梦境点赞 ====================

/**
 * 获取梦境点赞状态
 */
export function getDreamLikeStatus(dreamId: string) {
  return request<LikeStatusResponse>({
    url: `${BASE_URL}/dream/${dreamId}/like-status`,
    method: 'GET'
  });
}

/**
 * 点赞梦境
 */
export function likeDream(dreamId: string) {
  return request<void>({
    url: `${BASE_URL}/dream/${dreamId}/like`,
    method: 'POST'
  });
}

/**
 * 取消点赞梦境
 */
export function unlikeDream(dreamId: string) {
  return request<void>({
    url: `${BASE_URL}/dream/${dreamId}/like`,
    method: 'DELETE'
  });
}

// ==================== 节点点赞 ====================

/**
 * 获取节点点赞状态
 */
export function getNodeLikeStatus(nodeId: string) {
  return request<LikeStatusResponse>({
    url: `${BASE_URL}/node/${nodeId}/like-status`,
    method: 'GET'
  });
}

/**
 * 点赞节点
 */
export function likeNode(nodeId: string) {
  return request<void>({
    url: `${BASE_URL}/node/${nodeId}/like`,
    method: 'POST'
  });
}

/**
 * 取消点赞节点
 */
export function unlikeNode(nodeId: string) {
  return request<void>({
    url: `${BASE_URL}/node/${nodeId}/like`,
    method: 'DELETE'
  });
}

// ==================== 梦境评论 ====================

/**
 * 获取梦境评论列表
 */
export function getDreamComments(dreamId: string, page = 0, size = 20) {
  return request<PageResponse<DreamCommentResponse>>({
    url: `${BASE_URL}/dream/${dreamId}/comments`,
    method: 'GET',
    params: { page, size }
  });
}

/**
 * 添加梦境评论
 */
export function addDreamComment(dreamId: string, data: DreamCommentRequest) {
  return request<DreamCommentResponse>({
    url: `${BASE_URL}/dream/${dreamId}/comments`,
    method: 'POST',
    data
  });
}

/**
 * 删除梦境评论
 */
export function deleteDreamComment(commentId: string) {
  return request<void>({
    url: `${BASE_URL}/comments/${commentId}`,
    method: 'DELETE'
  });
}
