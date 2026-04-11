// ==========================================
// 社交互动相关API（关注、打赏）
// ==========================================

import { get, post, del, type EnhancedResponse } from '@/utils/request';
import type {
  FollowRequest,
  FollowStatusResponse,
  RewardRequest,
  DreamRewardResponse,
  PageResponse,
  SimpleUserResponse
} from '@/types';

// ==========================================
// 关注 API
// ==========================================

// 关注用户
export const followUser = (data: FollowRequest) => {
  return post<FollowStatusResponse>('/api/social-interactions/follow', data);
};

// 取消关注
export const unfollowUser = (followingId: string) => {
  return del<FollowStatusResponse>(`/api/social-interactions/follow/${followingId}`);
};

// 获取关注状态
export const getFollowStatus = (userId: string) => {
  return get<FollowStatusResponse>(`/api/social-interactions/follow-status/${userId}`);
};

// 获取当前用户关注的用户ID列表
export const getMyFollowing = () => {
  return get<string[]>('/api/social-interactions/my-following');
};

// 获取当前用户的粉丝ID列表
export const getMyFollowers = () => {
  return get<string[]>('/api/social-interactions/my-followers');
};

// 批量获取用户信息
export const getUsersBatch = (userIds: string[]) => {
  return post<SimpleUserResponse[]>('/api/social-interactions/users/batch', userIds);
};

// ==========================================
// 梦境关注 API
// ==========================================

// 关注梦境
export const followDream = (dreamId: string) => {
  return post<{ isFollowing: boolean; followerCount: number }>(`/api/social-interactions/dream/${dreamId}/follow`);
};

// 取消关注梦境
export const unfollowDream = (dreamId: string) => {
  return del<{ isFollowing: boolean; followerCount: number }>(`/api/social-interactions/dream/${dreamId}/follow`);
};

// 获取梦境关注状态
export const getDreamFollowStatus = (dreamId: string) => {
  return get<{ isFollowing: boolean; followerCount: number }>(`/api/social-interactions/dream/${dreamId}/follow-status`);
};

// 获取当前用户关注的梦境ID列表
export const getMyFollowingDreams = () => {
  return get<string[]>('/api/social-interactions/my-following-dreams');
};

// ==========================================
// 打赏 API
// ==========================================

// 打赏梦境
export const rewardDream = (dreamId: string, data: RewardRequest) => {
  return post<DreamRewardResponse>(`/api/social-interactions/dream/${dreamId}/reward`, data);
};

// 获取梦境打赏记录
export const getDreamRewards = (dreamId: string, params?: { page?: number; size?: number }) => {
  return get<PageResponse<DreamRewardResponse>>(`/api/social-interactions/dream/${dreamId}/rewards`, params);
};

// 获取梦境打赏统计
export const getDreamRewardStats = (dreamId: string) => {
  return get<{ totalAmount: number; rewardCount: number }>(`/api/social-interactions/dream/${dreamId}/reward-stats`);
};

// 获取我收到的打赏记录
export const getMyReceivedRewards = (params?: { page?: number; size?: number }) => {
  return get<PageResponse<DreamRewardResponse>>('/api/social-interactions/my-received-rewards', params);
};
