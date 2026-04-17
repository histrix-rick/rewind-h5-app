// ==========================================
// 梦境元数据API
// ==========================================

import { get, post, del } from '@/utils/request';
import type {
  UserIdentity,
  RelationshipType,
  EducationLevel,
  KnowledgeQuestion,
  RelationshipCategory,
  QuestionSubject,
  CustomIdentity
} from '@/types';

// ==========================================
// 用户身份 API
// ==========================================

// 获取所有激活的用户身份（系统身份 + 当前用户自定义身份）
export const getActiveIdentities = () => {
  return get<UserIdentity[]>('/api/dream-meta/identities');
};

// 获取系统身份
export const getSystemIdentities = () => {
  return get<UserIdentity[]>('/api/dream-meta/identities/system');
};

// 获取用户自定义身份
export const getUserIdentities = () => {
  return get<CustomIdentity[]>('/api/dream-meta/identities/custom');
};

// 创建用户自定义身份
export interface CreateUserIdentityRequest {
  name: string;
  icon?: string;
  description?: string;
  minAge: number;
  maxAge: number;
}

export const createUserIdentity = (data: CreateUserIdentityRequest) => {
  return post<CustomIdentity>('/api/dream-meta/identities/custom', data);
};

// 删除用户自定义身份
export const deleteUserIdentity = (identityId: number) => {
  return del(`/api/dream-meta/identities/custom/${identityId}`);
};

// 根据年龄获取适用的用户身份
export const getIdentitiesByAge = (age: number) => {
  return get<UserIdentity[]>('/api/dream-meta/identities/by-age', { age });
};

// ==========================================
// 关系类型 API
// ==========================================

// 获取所有激活的关系类型
export const getActiveRelationshipTypes = () => {
  return get<RelationshipType[]>('/api/dream-meta/relationship-types');
};

// 根据分类获取关系类型
export const getRelationshipTypesByCategory = (category: RelationshipCategory) => {
  return get<RelationshipType[]>('/api/dream-meta/relationship-types/by-category', { category });
};

// ==========================================
// 学历水平 API
// ==========================================

// 获取所有激活的学历水平
export const getActiveEducationLevels = () => {
  return get<EducationLevel[]>('/api/dream-meta/education-levels');
};

// ==========================================
// 知识题库 API
// ==========================================

// 随机获取指定学历水平的题目
export const getRandomQuestions = (levelId: number, limit: number = 3) => {
  return get<KnowledgeQuestion[]>('/api/dream-meta/questions/random', { levelId, limit });
};

// 随机获取指定学历水平和科目的一道题目
export const getRandomQuestionBySubject = (levelId: number, subject: QuestionSubject) => {
  return get<KnowledgeQuestion>('/api/dream-meta/questions/random-by-subject', { levelId, subject });
};

// 获取指定学历水平和科目的所有题目
export const getQuestionsBySubject = (levelId: number, subject: QuestionSubject) => {
  return get<KnowledgeQuestion[]>('/api/dream-meta/questions/by-subject', { levelId, subject });
};
