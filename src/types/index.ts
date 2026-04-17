// ==========================================
// 类型定义文件 - 白日梦想家
// ==========================================

// 用户信息
export interface UserInfo {
  userId: string;
  username: string;
  phone?: string;
  email?: string;
  gender: number;
  birthDate?: string;
  nickname: string;
  avatarUrl?: string;
}

// 登录响应
export interface LoginResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  userInfo: UserInfo;
}

// 登录请求
export interface LoginRequest {
  account: string;
  password: string;
}

// 注册请求（实名认证）
export interface RegisterRequest {
  username: string;
  password: string;
  confirmPassword: string;
  realName: string;
  idCardNo: string;
  phone?: string;
  email?: string;
}

// ==========================================
// 实名认证相关类型
// ==========================================

// 实名认证请求
export interface RealNameVerifyRequest {
  realName: string;
  idCardNo: string;
}

// 实名认证响应
export interface RealNameVerifyResponse {
  passed: boolean;
  message: string;
  gender?: number;
  birthDate?: string;
}

// ==========================================
// 短信验证码相关类型
// ==========================================

// 短信模板类型
export enum SmsTemplateType {
  LOGIN = 'LOGIN',
  REGISTER = 'REGISTER',
  VERIFY = 'VERIFY'
}

// 发送短信验证码请求
export interface SendSmsCodeRequest {
  phone: string;
  templateType: SmsTemplateType;
}

// 短信登录请求
export interface SmsLoginRequest {
  phone: string;
  code: string;
}

// API响应基础结构
export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
  extra?: Record<string, any>;
}

// ==========================================
// 用户属性相关类型
// ==========================================

export interface UserAttribute {
  id: string;
  userId: string;
  financialPower: number;
  intelligence: number;
  physicalPower: number;
  charisma: number;
  luck: number;
  createdAt: string;
  updatedAt: string;
}

// ==========================================
// 白日梦相关类型
// ==========================================

export enum DaydreamStatus {
  INACTIVE = 0,
  ACTIVE = 1,
  FINISHED = 2,
  ARCHIVED = 3
}

export enum DaydreamPrivacy {
  PRIVATE = 0,
  PUBLIC = 1
}

export interface Daydream {
  id: string;
  userId: string;
  title: string;
  description?: string;
  coverUrl?: string;
  startDate: string;
  currentDate: string;
  progress: number;
  branchRootId?: string;
  parentBranchId?: string;
  currentBranchId?: string;
  isActive: boolean;
  isFinished: boolean;
  isPublic: boolean;
  status: DaydreamStatus;
  privacy: DaydreamPrivacy;
  viewCount: number;
  likeCount: number;
  shareCount: number;
  commentCount: number;
  rewardAmount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDaydreamRequest {
  title: string;
  description?: string;
  coverUrl?: string;
  startDate: string;
  privacy?: DaydreamPrivacy;
}

export interface UpdateDaydreamRequest {
  title?: string;
  description?: string;
  coverUrl?: string;
  privacy?: DaydreamPrivacy;
}

export interface DaydreamResponse {
  id: string;
  userId: string;
  title: string;
  description?: string;
  coverUrl?: string;
  startDate: string;
  currentDate: string;
  progress: number;
  currentBranchId?: string;
  isActive: boolean;
  isFinished: boolean;
  isPublic: boolean;
  status: DaydreamStatus;
  privacy: DaydreamPrivacy;
  viewCount: number;
  likeCount: number;
  shareCount: number;
  commentCount: number;
  rewardAmount: number;
  createdAt: string;
  updatedAt: string;
  authorUpdatedAt?: string;
  deletedAt?: string;
  userAttribute?: UserAttribute;
  author?: SimpleUserResponse;
  isLiked?: boolean;
}

export interface UserAttributeResponse {
  id: string;
  userId: string;
  financialPower: number;
  intelligence: number;
  physicalPower: number;
  charisma: number;
  luck: number;
  createdAt: string;
  updatedAt: string;
}

export interface DreamContextDetailResponse {
  id: string;
  dreamId: string;
  nodeId: string;
  identityId?: number;
  identity?: UserIdentity;
  financialAmount: number;
  educationLevelId?: number;
  educationLevel?: EducationLevel;
  birthProvince?: string;
  birthCity?: string;
  birthDistrict?: string;
  birthAddress?: string;
  dreamProvince?: string;
  dreamCity?: string;
  dreamDistrict?: string;
  dreamAddress?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DreamRelationshipDetailResponse {
  id: string;
  dreamId: string;
  nodeId: string;
  personName: string;
  relationshipTypeId: number;
  relationshipType?: RelationshipType;
  intimacyLevel: number;
  intimacyDescription?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DaydreamDetailResponse {
  id: string;
  userId: string;
  title: string;
  description?: string;
  coverUrl?: string;
  startDate: string;
  currentDate: string;
  progress: number;
  currentBranchId?: string;
  isActive: boolean;
  isFinished: boolean;
  isPublic: boolean;
  status: DaydreamStatus;
  privacy: DaydreamPrivacy;
  viewCount: number;
  likeCount: number;
  shareCount: number;
  commentCount: number;
  rewardAmount: number;
  createdAt: string;
  updatedAt: string;
  userAttribute?: UserAttributeResponse;
  context?: DreamContextDetailResponse;
  relationships?: DreamRelationshipDetailResponse[];
  author?: SimpleUserResponse;
  isLiked?: boolean;
}

// ==========================================
// 时间轴节点相关类型
// ==========================================

export enum NodeType {
  NORMAL = 'NORMAL',
  CHALLENGE = 'CHALLENGE',
  BRANCH = 'BRANCH'
}

export enum JudgmentStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED'
}

export interface TimelineNode {
  id: string;
  dreamId: string;
  branchId?: string;
  sequenceNum: number;
  nodeDate: string;
  userDecision?: string;
  decisionSummary?: string;
  aiFeedback?: string;
  reasoningTrace?: string;
  isApproved?: boolean;
  attributeSnapshot?: Record<string, any>;
  nodeType: NodeType;
  isPublic: boolean;
  createdAt: string;
}

export interface TimelineNodeRequest {
  userDecision: string;
  decisionSummary?: string;
  nodeDate?: string;
}

export interface TimelineNodeResponse {
  id: string;
  dreamId: string;
  branchId?: string;
  sequenceNum: number;
  nodeDate: string;
  userDecision?: string;
  decisionSummary?: string;
  aiFeedback?: string;
  reasoningTrace?: string;
  isApproved?: boolean;
  judgmentStatus?: JudgmentStatus;
  attributeSnapshot?: Record<string, any>;
  nodeType: NodeType;
  isPublic: boolean;
  likeCount?: number;
  createdAt: string;
}

export interface CreateBranchRequest {
  nodeId: string;
  branchName: string;
}

// ==========================================
// AI判定相关类型
// ==========================================

export interface AiJudgmentResult {
  isApproved: boolean;
  aiFeedback: string;
  reasoningTrace: string;
}

// ==========================================
// 钱包相关类型
// ==========================================

export enum TransactionType {
  REWARD = 1,
  SHARE = 2,
  CONSUME = 3,
  TRANSFER_IN = 4,
  TRANSFER_OUT = 5,
  ADMIN_GRANT = 6,
  ADMIN_DEDUCT = 7
}

export interface Wallet {
  id: string;
  userId: string;
  balance: number;
  totalEarned: number;
  totalSpent: number;
  frozenAmount: number;
  createdAt: string;
  updatedAt: string;
}

export interface WalletTransaction {
  id: string;
  transactionNo: string;
  transactionType: TransactionType;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  description?: string;
  relatedId?: string;
  relatedType?: string;
  createdAt: string;
}

// ==========================================
// 分页类型
// ==========================================

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

// ==========================================
// 梦境元数据相关类型
// ==========================================

export interface UserIdentity {
  id: number;
  userId?: string;
  name: string;
  icon?: string;
  description?: string;
  minAge: number;
  maxAge: number;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// 用户自定义身份（兼容旧版本，现在统一使用 UserIdentity）
export interface CustomIdentity {
  id: number | string;
  userId?: string;
  name: string;
  icon: string;
  isCustom: boolean;
  minAge: number;
  maxAge: number;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export enum RelationshipCategory {
  FAMILY = 'FAMILY',
  FRIEND = 'FRIEND',
  COLLEAGUE = 'COLLEAGUE',
  LOVER = 'LOVER',
  OTHER = 'OTHER'
}

export interface RelationshipType {
  id: number;
  name: string;
  description?: string;
  category: RelationshipCategory;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EducationLevel {
  id: number;
  name: string;
  description?: string;
  level: number;
  questionCount: number;
  passingScore: number;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export enum QuestionSubject {
  CHINESE = 'CHINESE',
  MATH = 'MATH',
  ENGLISH = 'ENGLISH',
  PHYSICS = 'PHYSICS',
  CHEMISTRY = 'CHEMISTRY',
  BIOLOGY = 'BIOLOGY',
  HISTORY = 'HISTORY',
  GEOGRAPHY = 'GEOGRAPHY',
  POLITICS = 'POLITICS',
  GENERAL = 'GENERAL'
}

export interface KnowledgeQuestion {
  id: number;
  educationLevelId: number;
  subject: string;
  questionText: string;
  optionA?: string;
  optionB?: string;
  optionC?: string;
  optionD?: string;
  correctAnswer?: string;
  explanation?: string;
  difficulty: number;
  isActive: boolean;
  createdAt?: string;
}

// ==========================================
// 梦境上下文相关类型
// ==========================================

export interface DreamContext {
  id: string;
  dreamId: string;
  nodeId: string;
  identityId?: number;
  financialAmount: number;
  educationLevelId?: number;
  birthProvince?: string;
  birthCity?: string;
  birthDistrict?: string;
  birthAddress?: string;
  dreamProvince?: string;
  dreamCity?: string;
  dreamDistrict?: string;
  dreamAddress?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DreamContextRequest {
  identityId?: number | string;
  financialAmount?: number;
  educationLevelId?: number;
  birthProvince?: string;
  birthCity?: string;
  birthDistrict?: string;
  birthAddress?: string;
  dreamProvince?: string;
  dreamCity?: string;
  dreamDistrict?: string;
  dreamAddress?: string;
}

export interface DreamRelationship {
  id: string;
  dreamId: string;
  nodeId: string;
  personName: string;
  relationshipTypeId: number;
  intimacyLevel: number;
  intimacyDescription?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DreamRelationshipRequest {
  personName: string;
  relationshipTypeId: number;
  intimacyLevel?: number;
  intimacyDescription?: string;
  notes?: string;
}

// ==========================================
// 知识问答挑战相关类型
// ==========================================

export interface QuestionAnswer {
  questionId: number;
  answer: string;
}

export interface AnswerCheckRequest {
  educationLevelId: number;
  answers: QuestionAnswer[];
}

export interface QuestionResult {
  questionId: number;
  correct: boolean;
  userAnswer: string;
  correctAnswer: string;
  explanation?: string;
}

export interface AnswerCheckResponse {
  passed: boolean;
  totalQuestions: number;
  correctCount: number;
  score: number;
  passingScore: number;
  results: QuestionResult[];
  message: string;
}

// ==========================================
// 资产管理相关类型
// ==========================================

export enum AssetType {
  REALTY = 'REALTY',
  STOCK = 'STOCK',
  CASH = 'CASH',
  VEHICLE = 'VEHICLE',
  GOLD = 'GOLD',
  BITCOIN = 'BITCOIN',
  OTHER = 'OTHER'
}

export interface DreamAsset {
  id: string;
  dreamId: string;
  nodeId: string;
  assetType: AssetType;
  assetName: string;
  assetValue: number;
  quantity?: number;
  locationProvince?: string;
  locationCity?: string;
  locationDistrict?: string;
  locationAddress?: string;
  acquisitionDate?: string;
  metadata?: Record<string, any>;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DreamAssetRequest {
  assetType: AssetType;
  assetName: string;
  assetValue: number;
  quantity?: number;
  locationProvince?: string;
  locationCity?: string;
  locationDistrict?: string;
  locationAddress?: string;
  acquisitionDate?: string;
  metadata?: Record<string, any>;
}

export enum CashTransactionType {
  SPEND = 'SPEND',
  EARN = 'EARN',
  INVEST = 'INVEST',
  DIVEST = 'DIVEST'
}

export interface CashFlowRecord {
  id: string;
  dreamId: string;
  nodeId: string;
  transactionType: CashTransactionType;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  description?: string;
  relatedAssetId?: string;
  createdAt: string;
}

export interface PropertyPriceEstimateRequest {
  province: string;
  city: string;
  district?: string;
  year: string;
  totalBudget: number;
}

export interface PropertyPriceEstimateResponse {
  averagePricePerSqm: number;
  estimatedArea: number;
  estimatedUnitCount: number;
  locationDescription: string;
  year: string;
  dataSource: string;
}

export interface CompleteAssetInfoRequest {
  updateRelationship?: boolean;
  updateIdentity?: boolean;
  relationshipUpdates?: Record<string, any>;
  identityUpdates?: Record<string, any>;
}

export interface FinancialImpact {
  amountChange: number;
  newBalance: number;
  description?: string;
}

export interface SuggestedAsset {
  assetType: AssetType;
  assetName: string;
  estimatedValue: number;
  needsLocation: boolean;
}

export interface AiJudgmentResultEnhanced {
  approved: boolean;
  feedback: string;
  reasoningTrace: string[];
  attributeChanges?: Record<string, number>;
  summary?: string;
  aiReasoningTrace?: string;
  financialImpact?: FinancialImpact;
  suggestedAssets?: SuggestedAsset[];
}

// ==========================================
// 时间轴节点扩展类型
// ==========================================

export interface TimelineNodeExtension {
  id: string;
  nodeId: string;
  assetInfoCompleted: boolean;
  attributeUpdates?: Record<string, any>;
  relationshipUpdates?: Record<string, any>;
  identityUpdates?: Record<string, any>;
  aiReasoningTrace?: string;
  createdAt: string;
  updatedAt: string;
}

// ==========================================
// 点赞和评论相关类型
// ==========================================

export interface LikeStatusResponse {
  liked: boolean;
  likeCount: number;
}

export interface DreamCommentRequest {
  content: string;
  parentCommentId?: string;
}

export interface DreamCommentResponse {
  id: string;
  dreamId: string;
  userId: string;
  parentCommentId?: string;
  content: string;
  likeCount: number;
  createdAt: string;
  updatedAt: string;
  username?: string;
  nickname?: string;
  avatarUrl?: string;
  replies?: DreamCommentResponse[];
}

// ==========================================
// 通知消息相关类型
// ==========================================

export interface NotificationResponse {
  id: string;
  userId: string;
  type: string;
  typeDesc: string;
  title: string;
  content?: string;
  relatedId?: string;
  relatedType?: string;
  isRead: boolean;
  createdAt: string;
}

export interface UnreadCountResponse {
  count: number;
}

// ==========================================
// 关注和打赏相关类型
// ==========================================

export interface FollowRequest {
  followingId: string;
}

export interface FollowStatusResponse {
  isFollowing: boolean;
  followerCount: number;
  followingCount: number;
}

export interface RewardRequest {
  amount: number;
  message?: string;
}

export interface SimpleUserResponse {
  id: string;
  username: string;
  nickname: string;
  avatarUrl?: string;
}

export interface UserDetailResponse {
  id: string;
  username: string;
  nickname: string;
  avatarUrl?: string;
  birthDate?: string;
  gender?: string;
  followerCount: number;
  followingCount: number;
  isFollowing?: boolean;
}

// 用户统计数据
export interface UserStatsResponse {
  dreamCount: number;
  publicCount: number;
  totalViews: number;
  totalLikes: number;
  totalEarned: number;
}

export interface DreamRewardResponse {
  id: string;
  dreamId: string;
  senderId: string;
  senderNickname?: string;
  receiverId: string;
  amount: number;
  message?: string;
  createdAt: string;
}

// ==========================================
// 客服中心相关类型
// ==========================================

// 工单相关
export interface Ticket {
  id: number;
  userId: string;
  userNickname?: string;
  title: string;
  content: string;
  category?: string;
  priority?: string;
  status: string;
  assignedAdminId?: number;
  assignedAdminName?: string;
  lastReplyTime?: string;
  replyCount: number;
  createdAt: string;
  updatedAt: string;
}

// 工单回复
export interface TicketReply {
  id: number;
  ticketId: number;
  replyerId: number;
  replyerName: string;
  isAdmin: boolean;
  content: string;
  createdAt: string;
  updatedAt: string;
}

// 意见反馈相关
export interface UserFeedback {
  id: string;
  userId: string;
  categoryId: number;
  content: string;
  contact?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

// 反馈分类
export interface FeedbackCategory {
  id: number;
  name: string;
  description?: string;
  sortOrder: number;
  isActive: boolean;
}

// 知识库
export interface KnowledgeBase {
  id: number;
  categoryId?: number;
  title: string;
  content: string;
  viewCount: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

