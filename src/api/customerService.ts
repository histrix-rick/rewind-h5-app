// ==========================================
// 客服中心相关API
// ==========================================

import { post, get } from '@/utils/request';
import type { Ticket, TicketReply, UserFeedback, FeedbackCategory, KnowledgeBase } from '@/types';

const AUTH_BASE_URL = 'http://localhost:8082';

// ==================== 工单相关 ====================

export interface CreateTicketRequest {
  title: string;
  description: string;
  category?: string;
  priority?: string;
}

// 提交工单
export const createTicket = (data: CreateTicketRequest) => {
  return post<Ticket>('/api/customer-service/tickets', data);
};

// 获取我的工单列表
export const getMyTickets = () => {
  return get<Ticket[]>('/api/customer-service/tickets');
};

// 获取工单详情
export const getTicketDetail = (ticketId: number) => {
  return get<Ticket>(`/api/customer-service/tickets/${ticketId}`);
};

// 获取工单回复列表
export const getTicketReplies = (ticketId: number) => {
  return get<TicketReply[]>(`/api/customer-service/tickets/${ticketId}/replies`);
};

// ==================== 意见反馈相关 ====================

export interface CreateFeedbackRequest {
  categoryId: number;
  content: string;
  contact?: string;
}

// 提交意见反馈
export const createFeedback = (data: CreateFeedbackRequest) => {
  return post<UserFeedback>('/api/customer-service/feedback', data);
};

// 获取反馈分类列表
export const getFeedbackCategories = () => {
  return get<FeedbackCategory[]>('/api/customer-service/feedback/categories');
};

// 获取我的反馈列表
export const getMyFeedback = () => {
  return get<UserFeedback[]>('/api/customer-service/feedback');
};

// ==================== 知识库相关 ====================

// 获取知识库列表
export const getKnowledgeBase = (categoryId?: number) => {
  const params = categoryId ? { categoryId } : undefined;
  return get<KnowledgeBase[]>('/api/customer-service/knowledge', params);
};

// 获取知识库详情
export const getKnowledgeDetail = (id: number) => {
  return get<KnowledgeBase>(`/api/customer-service/knowledge/${id}`);
};

// ==================== AI智能客服 ====================

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AIChatRequest {
  message: string;
}

export interface AIChatResponse {
  answer: string;
}

// 发送消息给AI客服（非流式）
export const sendAIChatMessage = (data: AIChatRequest) => {
  return post<AIChatResponse>('/api/customer-service/agent/chat', data);
};

// 发送消息给AI客服（流式，保留旧接口备用）
export const sendAIChatMessageStream = (
  message: string,
  onChunk: (chunk: string) => void,
  onComplete: () => void,
  onError: (error: Error) => void
) => {
  const token = uni.getStorageSync('accessToken');

  uni.request({
    url: AUTH_BASE_URL + '/api/customer-service/ai-chat',
    method: 'POST',
    data: { message },
    header: {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : ''
    },
    enableChunked: true,
    success: (res: any) => {
      // 处理完整响应
      if (res.data && res.data.code === 200) {
        onComplete();
      } else {
        onError(new Error(res.data?.message || '请求失败'));
      }
    },
    fail: (err: any) => {
      onError(new Error(err.errMsg || '网络错误'));
    }
  });
};
