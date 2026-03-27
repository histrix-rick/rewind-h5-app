// ==========================================
// 知识问答挑战 API
// ==========================================

import { get, post } from '@/utils/request';
import type {
  KnowledgeQuestion,
  AnswerCheckRequest,
  AnswerCheckResponse
} from '@/types';

// 获取指定学历水平的挑战题目（隐藏正确答案）
export const getChallengeQuestions = (levelId: number, limit: number = 3) => {
  return get<KnowledgeQuestion[]>(`/api/knowledge-challenge/questions/${levelId}`, { limit });
};

// 提交答案并校验
export const checkAnswers = (data: AnswerCheckRequest) => {
  return post<AnswerCheckResponse>('/api/knowledge-challenge/check', data);
};
