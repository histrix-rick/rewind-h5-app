<template>
  <view class="daydream-detail-page">
    <!-- 顶部导航栏 -->
    <view class="top-nav">
      <view class="nav-left">
        <button class="nav-button" @click="goBack">
          <text class="material-icon">arrow_back_ios</text>
        </button>
      </view>
      <view class="nav-center">
        <view class="nav-title">梦境详情</view>
      </view>
      <view class="nav-right">
        <button class="nav-button">
          <text class="material-icon">share</text>
        </button>
        <button v-if="isOwner" class="nav-button" @click="showActionSheet = true">
          <text class="material-icon">settings</text>
        </button>
      </view>
    </view>

    <view class="main-content" v-if="daydream">
      <!-- Hero Section: Bento Style -->
      <view class="hero-section">
        <view class="hero-blob"></view>
        <view class="hero-header">
          <view class="hero-left">
            <view class="status-badge">
              {{ getStatusText(daydream.status) }}
            </view>
            <view class="hero-title">{{ daydream.title }}</view>
          </view>
          <view v-if="daydream.author" class="author-avatar" @click="goToUserProfile(daydream.author.id)">
            <image v-if="daydream.author.avatarUrl" :src="daydream.author.avatarUrl" mode="aspectFill" />
            <text v-else class="avatar-placeholder">{{ daydream.author.nickname.charAt(0) }}</text>
          </view>
        </view>

        <!-- 进度条 -->
        <view class="progress-section">
          <view class="progress-header">
            <text class="progress-label">Dream Progress</text>
            <text class="progress-value">{{ daydream.progress || 0 }}%</text>
          </view>
          <view class="progress-bar">
            <view class="progress-fill" :style="{ width: (daydream.progress || 0) + '%' }"></view>
          </view>
        </view>

        <!-- 时间信息 -->
        <view class="meta-row">
          <view class="meta-item">
            <text class="material-icon meta-icon">calendar_today</text>
            <text>创建于 {{ formatShortDate(daydream.createdAt) }}</text>
          </view>
          <view class="meta-item">
            <text class="material-icon meta-icon">update</text>
            <text>更新于 {{ formatRelativeTime(daydream.updatedAt) }}</text>
          </view>
        </view>
      </view>

      <!-- Stats Row -->
      <view class="stats-row">
        <view class="stat-item">
          <text class="material-icon stat-icon">visibility</text>
          <text class="stat-value">{{ daydream.viewCount || 0 }}</text>
        </view>
        <view class="stat-item" @click="toggleDreamLike">
          <text class="material-icon stat-icon" :class="{ 'liked': dreamLikeStatus.liked }">
            {{ dreamLikeStatus.liked ? 'favorite' : 'favorite_border' }}
          </text>
          <text class="stat-value">{{ dreamLikeStatus.likeCount }}</text>
        </view>
        <view class="stat-item" @click="activeTab = 'comments'">
          <text class="material-icon stat-icon">chat_bubble</text>
          <text class="stat-value">{{ daydream.commentCount || 0 }}</text>
        </view>
        <view v-if="!isOwner" class="stat-item reward-item" @click="showRewardModal = true">
          <text class="material-icon stat-icon">redeem</text>
          <text class="stat-value">{{ daydream.rewardAmount || 0 }}</text>
        </view>
        <view v-if="isOwner" class="stat-item reward-item">
          <text class="material-icon stat-icon">redeem</text>
          <text class="stat-value">{{ daydream.rewardAmount || 0 }}</text>
        </view>
      </view>

      <!-- Tabs Navigation -->
      <view class="tabs-nav">
        <view
          v-for="tab in tabs"
          :key="tab.key"
          :class="['tab-item', { active: activeTab === tab.key }]"
          @click="activeTab = tab.key"
        >
          {{ tab.label }}
        </view>
      </view>

      <!-- Timeline Section -->
      <view v-if="activeTab === 'timeline'" class="timeline-section">
        <!-- Timeline Line Decor -->
        <view class="timeline-line"></view>

        <!-- Empty State -->
        <view v-if="timeline.length === 0" class="empty-timeline">
          <text class="material-icon empty-icon">hourglass_empty</text>
          <text class="empty-text">还没有决策记录</text>
          <text class="empty-subtext">点击下方按钮开始你的第一个决策</text>
        </view>

        <!-- Timeline Entries -->
        <view v-else class="timeline-list">
          <view
            v-for="(node, index) in timeline"
            :key="node.id"
            :class="['timeline-item', { 'item-faded': node.isApproved === false }]"
          >
            <!-- Node Dot -->
            <view class="node-dot-wrapper">
              <view
                class="node-dot"
                :class="{
                  approved: node.isApproved,
                  rejected: node.isApproved === false,
                  processing: node.judgmentStatus === 'PROCESSING' || node.judgmentStatus === 'PENDING'
                }"
              >
                <text v-if="node.isApproved" class="material-icon dot-icon">check</text>
                <text v-else-if="node.isApproved === false" class="material-icon dot-icon">close</text>
                <text v-else class="material-icon dot-icon">schedule</text>
              </view>
            </view>

            <!-- Node Content -->
            <view class="node-content">
              <view class="node-header">
                <view class="node-day-badge">DAY {{ String(node.sequenceNum || 1).padStart(2, '0') }}</view>
                <text class="node-date">{{ node.nodeDate }}</text>
              </view>

              <text class="node-summary" v-if="node.decisionSummary">
                {{ node.decisionSummary }}
              </text>
              <text class="node-summary" v-else-if="node.userDecision">
                {{ node.userDecision }}
              </text>

              <!-- 你的决策 -->
              <view v-if="node.userDecision" class="decision-card">
                <view class="card-header">
                  <text class="material-icon card-icon">ads_click</text>
                  <text class="card-title">你的决策</text>
                </view>
                <text class="card-content">{{ node.userDecision }}</text>
              </view>

              <!-- AI反馈 -->
              <view v-if="node.aiFeedback" class="ai-card">
                <view class="card-header">
                  <text class="material-icon card-icon">gavel</text>
                  <text class="card-title">AI现实判官</text>
                </view>
                <text class="card-content">{{ node.aiFeedback }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 梦境设定 -->
      <view v-if="activeTab === 'context'" class="tab-content-section">
        <view v-if="!daydreamDetail?.context" class="empty-state">
          <text class="material-icon empty-icon">description</text>
          <text class="empty-text">暂无梦境设定信息</text>
        </view>

        <view v-else class="context-content">
          <!-- 身份设定 -->
          <view v-if="daydreamDetail.context.identity" class="context-card">
            <view class="card-header">
              <text class="material-icon card-icon">person</text>
              <text class="card-title">身份设定</text>
            </view>
            <text class="context-name">{{ daydreamDetail.context.identity.name }}</text>
            <text class="context-desc" v-if="daydreamDetail.context.identity.description">{{ daydreamDetail.context.identity.description }}</text>
          </view>

          <!-- 初始资金 -->
          <view class="context-card">
            <view class="card-header">
              <text class="material-icon card-icon">payments</text>
              <text class="card-title">初始资金</text>
            </view>
            <text class="context-value">¥{{ formatMoney(daydreamDetail.context.financialAmount) }}</text>
          </view>

          <!-- 学历水平 -->
          <view v-if="daydreamDetail.context.educationLevel" class="context-card">
            <view class="card-header">
              <text class="material-icon card-icon">school</text>
              <text class="card-title">学历水平</text>
            </view>
            <text class="context-name">{{ daydreamDetail.context.educationLevel.name }}</text>
            <text class="context-desc" v-if="daydreamDetail.context.educationLevel.description">{{ daydreamDetail.context.educationLevel.description }}</text>
          </view>

          <!-- 出生地 -->
          <view v-if="hasBirthLocation" class="context-card">
            <view class="card-header">
              <text class="material-icon card-icon">home</text>
              <text class="card-title">出生地</text>
            </view>
            <text class="context-location">{{ formatLocation(
              daydreamDetail.context.birthProvince,
              daydreamDetail.context.birthCity,
              daydreamDetail.context.birthDistrict,
              daydreamDetail.context.birthAddress
            ) }}</text>
          </view>

          <!-- 用户全局属性 -->
          <view v-if="daydreamDetail?.userAttribute" class="attribute-section">
            <view class="section-header-row">
              <text class="section-header-title">当前全局属性</text>
            </view>
            <view class="attribute-tip">
              <text class="material-icon tip-icon">lightbulb</text>
              <text class="tip-text">这些属性会随你的决策动态变化，影响AI判定结果</text>
            </view>
            <view class="attribute-grid">
              <view class="attribute-item">
                <text class="material-icon attr-icon">savings</text>
                <text class="attr-label">财力</text>
                <text class="attr-value">{{ daydreamDetail.userAttribute.financialPower }}</text>
              </view>
              <view class="attribute-item">
                <text class="material-icon attr-icon">psychology</text>
                <text class="attr-label">智力</text>
                <text class="attr-value">{{ daydreamDetail.userAttribute.intelligence }}</text>
              </view>
              <view class="attribute-item">
                <text class="material-icon attr-icon">fitness_center</text>
                <text class="attr-label">体力</text>
                <text class="attr-value">{{ daydreamDetail.userAttribute.physicalPower }}</text>
              </view>
              <view class="attribute-item">
                <text class="material-icon attr-icon">sparkle</text>
                <text class="attr-label">魅力</text>
                <text class="attr-value">{{ daydreamDetail.userAttribute.charisma }}</text>
              </view>
              <view class="attribute-item">
                <text class="material-icon attr-icon">casino</text>
                <text class="attr-label">运气</text>
                <text class="attr-value">{{ daydreamDetail.userAttribute.luck }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 社会关系 -->
      <view v-if="activeTab === 'relationships'" class="tab-content-section">
        <view v-if="!daydreamDetail?.relationships || daydreamDetail.relationships.length === 0" class="empty-state">
          <text class="material-icon empty-icon">group</text>
          <text class="empty-text">还没有添加社会关系</text>
        </view>

        <view v-else class="relationships-list">
          <view
            v-for="rel in daydreamDetail.relationships"
            :key="rel.id"
            class="relationship-card"
          >
            <view class="rel-header">
              <view class="rel-avatar">
                <text>{{ rel.personName.charAt(0) }}</text>
              </view>
              <view class="rel-info">
                <text class="rel-name">{{ rel.personName }}</text>
                <text class="rel-type" v-if="rel.relationshipType">{{ rel.relationshipType.name }}</text>
              </view>
              <view class="rel-intimacy">
                <text
                  v-for="i in 5"
                  :key="i"
                  class="material-icon star-icon"
                  :class="{ active: i <= rel.intimacyLevel }"
                >
                  {{ i <= rel.intimacyLevel ? 'star' : 'star_border' }}
                </text>
              </view>
            </view>
            <view v-if="rel.intimacyDescription || rel.notes" class="rel-body">
              <text v-if="rel.intimacyDescription" class="rel-desc">{{ rel.intimacyDescription }}</text>
              <text v-if="rel.notes" class="rel-notes">{{ rel.notes }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 评论 -->
      <view v-if="activeTab === 'comments'" class="tab-content-section">
        <DreamComments
          :dream-id="daydreamId"
          :is-owner="isOwner"
        />
      </view>

      <view class="bottom-space"></view>
    </view>

    <!-- 加载状态 -->
    <view v-else class="loading-container">
      <text class="loading-text">加载中...</text>
    </view>

    <!-- 固定操作栏 -->
    <view v-if="isOwner && daydream" class="fixed-action-bar">
      <view class="action-bar-content">
        <button v-if="timeline.length > 0" class="action-btn secondary" @click="handleUndo" :disabled="undoing">
          <text class="material-icon btn-icon">undo</text>
          <text>撤销</text>
        </button>
        <button class="action-btn primary" @click="showDecisionModal = true" :disabled="daydream.isFinished">
          <text class="material-icon btn-icon">bolt</text>
          <text>做决策</text>
        </button>
      </view>
    </view>

    <!-- 属性变化飘字效果 -->
    <view class="float-text-container">
      <view
        v-for="(item, index) in floatTexts"
        :key="item.id"
        :class="['float-text', item.type]"
        :style="{ animationDelay: index * 0.1 + 's' }"
      >
        {{ item.text }}
      </view>
    </view>

    <!-- AI判定动画 -->
    <view v-if="showAiJudging" class="ai-judging-overlay">
      <view class="ai-judging-content">
        <text class="material-icon ai-judging-icon">smart_toy</text>
        <text class="ai-judging-title">AI现实判官判定中</text>
        <view class="ai-judging-steps">
          <view
            v-for="(step, index) in judgingSteps"
            :key="index"
            :class="['step-item', { active: currentJudgingStep >= index, done: currentJudgingStep > index }]"
          >
            <view class="step-dot"></view>
            <text class="step-text">{{ step }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- AI判定结果展示 -->
    <view v-if="showAiResult" class="ai-result-overlay" @click="handleAiResultConfirm">
      <view class="ai-result-content" @click.stop>
        <view class="ai-result-icon" :class="{ approved: aiResult?.approved, rejected: aiResult?.approved === false }">
          <text class="material-icon" v-if="aiResult?.approved">check_circle</text>
          <text class="material-icon" v-else>cancel</text>
        </view>
        <view class="ai-result-title" :class="{ approved: aiResult?.approved, rejected: aiResult?.approved === false }">
          {{ aiResult?.approved ? '判定通过' : '判定失败' }}
        </view>
        <view class="ai-result-feedback">{{ aiResult?.feedback }}</view>
        <button class="ai-result-confirm" @click="handleAiResultConfirm">
          {{ aiResult?.approved ? '确定' : '重新决策' }}
        </button>
      </view>
    </view>

    <!-- 决策弹窗 -->
    <view v-if="showDecisionModal" class="modal-mask" @click="showDecisionModal = false">
      <view class="decision-modal" @click.stop>
        <view class="modal-header">
          <text class="modal-title">做出决策</text>
          <text class="modal-close" @click="showDecisionModal = false">✕</text>
        </view>

        <scroll-view class="modal-content-scroll" scroll-y>
          <view class="modal-content">
            <!-- 预设模板 -->
            <view class="template-section">
              <text class="section-label">选择模板</text>
              <scroll-view class="template-scroll" scroll-x>
                <view class="template-list">
                  <view
                    v-for="tpl in decisionTemplates"
                    :key="tpl.id"
                    :class="['template-item', { active: selectedTemplate?.id === tpl.id }]"
                    @click="selectTemplate(tpl)"
                  >
                    <text class="material-icon template-icon">{{ tpl.icon }}</text>
                    <text class="template-name">{{ tpl.name }}</text>
                  </view>
                </view>
              </scroll-view>
            </view>

            <view class="input-group">
              <text class="input-label">你想做什么？</text>
              <textarea
                class="decision-input"
                v-model="decisionForm.userDecision"
                placeholder="描述你的决策..."
                maxlength="1000"
                auto-height
              />
            </view>

            <view class="input-group">
              <text class="input-label">决策时间</text>
              <picker
                mode="date"
                :value="decisionForm.nodeDate"
                :start="minDate"
                :end="maxDate"
                @change="onNodeDateChange"
              >
                <view class="picker-input">
                  {{ decisionForm.nodeDate || '选择日期' }}
                </view>
              </picker>
              <text class="date-hint">日期范围：{{ minDate }} ~ {{ maxDate }}（最多跨越1个月）</text>
            </view>
          </view>
        </scroll-view>

        <view class="modal-footer">
          <button class="cancel-btn" @click="showDecisionModal = false">取消</button>
          <button class="confirm-btn" :disabled="submitting" @click="submitDecision">
            {{ submitting ? '提交中...' : '提交给AI判官' }}
          </button>
        </view>
      </view>
    </view>

    <!-- 操作菜单 -->
    <view v-if="showActionSheet" class="action-sheet-mask" @click="showActionSheet = false">
      <view class="action-sheet" @click.stop>
        <view class="action-sheet-header">
          <text class="action-sheet-title">{{ daydream?.title }}</text>
        </view>
        <view class="action-sheet-body">
          <view
            v-if="daydream && !daydream.isFinished"
            class="action-item"
            @click="handleFinish"
          >
            <text class="material-icon action-icon">check_circle</text>
            <text class="action-text">结束梦境</text>
          </view>
          <view class="action-item" @click="handleTogglePrivacy">
            <text class="material-icon action-icon">{{ daydream?.isPublic ? 'lock' : 'public' }}</text>
            <text class="action-text">{{ daydream?.isPublic ? '设为私密' : '设为公开' }}</text>
          </view>
          <view class="action-item delete" @click="handleDelete">
            <text class="material-icon action-icon">delete</text>
            <text class="action-text">删除梦境</text>
          </view>
        </view>
        <view class="action-sheet-cancel" @click="showActionSheet = false">
          <text class="cancel-text">取消</text>
        </view>
      </view>
    </view>

    <!-- 属性更新对话框 -->
    <AttributeUpdateDialog
      v-if="showAttributeUpdateDialog"
      :visible="showAttributeUpdateDialog"
      :financial-impact="pendingAttributeUpdate?.financialImpact"
      :attribute-changes="pendingAttributeUpdate?.attributeChanges"
      @confirm="handleAttributeUpdateConfirm"
      @cancel="handleAttributeUpdateCancel"
    />

    <!-- 资产信息表单 -->
    <AssetInfoForm
      v-if="showAssetInfoForm"
      :visible="showAssetInfoForm"
      :dream-id="daydreamId"
      :node-id="pendingNodeId"
      :suggested-asset="pendingSuggestedAsset"
      :node-date="pendingNodeDate"
      @confirm="handleAssetInfoConfirm"
      @cancel="handleAssetInfoCancel"
    />

    <!-- 回滚确认弹窗 -->
    <view class="modal-mask" v-if="showRollbackModal" @click="showRollbackModal = false">
      <view class="modal-content-wrapper" @click.stop>
        <view class="modal-header">
          <text class="modal-title">确认回滚</text>
          <text class="modal-close" @click="showRollbackModal = false">×</text>
        </view>
        <view class="modal-body">
          <view class="rollback-warning">
            <text class="material-icon warning-icon">warning</text>
            <text class="warning-title">此操作不可撤销</text>
          </view>
          <view class="rollback-info">
            <text class="rollback-info-label">将回滚到：</text>
            <text class="rollback-info-date">{{ rollbackForm.nodeDate }}</text>
            <text class="rollback-info-decision">{{ rollbackForm.userDecision }}</text>
          </view>
          <view class="rollback-tip">
            <text class="material-icon tip-icon">lightbulb</text>
            <text class="tip-text">该时间点之后的所有决策将被永久删除，梦境将回退到这一天的状态</text>
          </view>
        </view>
        <view class="modal-footer">
          <button class="modal-btn cancel" @click="showRollbackModal = false">取消</button>
          <button class="modal-btn confirm danger" :disabled="rollbackSubmitting" @click="submitRollback">
            {{ rollbackSubmitting ? '回滚中...' : '确认回滚' }}
          </button>
        </view>
      </view>
    </view>

    <!-- 打赏弹窗 -->
    <RewardModal
      v-if="showRewardModal"
      :visible="showRewardModal"
      :dream-id="daydreamId"
      :dream-title="daydream?.title || ''"
      @close="showRewardModal = false"
      @confirm="handleRewardConfirm"
    />
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue';
import { useUserStore } from '@/stores/user';
import { useWalletStore } from '@/stores/wallet';
import {
  getDaydreamDetailById,
  getTimeline,
  addTimelineNode,
  archiveDaydream,
  finishDaydream,
  publishDaydream,
  unpublishDaydream,
  undoLastDecision,
  rejudgeNode,
  getNodeJudgmentStatus,
  rollbackToNode,
  getBranches
} from '@/api/daydream';
import { addAsset, completeAssetInfo } from '@/api/asset';
import {
  getDreamLikeStatus,
  likeDream,
  unlikeDream,
  getNodeLikeStatus,
  likeNode,
  unlikeNode
} from '@/api/interaction';
import {
  getFollowStatus,
  followUser,
  unfollowUser,
  getDreamFollowStatus,
  followDream,
  unfollowDream,
  rewardDream
} from '@/api/social';
import { decisionTemplates, type DecisionTemplate } from '@/data/decisionTemplates';
import { DaydreamStatus } from '@/types';
import type {
  DaydreamDetailResponse,
  TimelineNodeResponse,
  TimelineNodeRequest,
  SuggestedAsset,
  FinancialImpact,
  DreamAssetRequest,
  LikeStatusResponse,
  FollowStatusResponse
} from '@/types';
import ReasoningTraceDisplay from '@/components/ReasoningTraceDisplay.vue';
import AttributeUpdateDialog from '@/components/AttributeUpdateDialog.vue';
import AssetInfoForm from '@/components/AssetInfoForm.vue';
import DreamComments from '@/components/DreamComments.vue';
import RewardModal from '@/components/RewardModal.vue';

const userStore = useUserStore();
const walletStore = useWalletStore();

// 判断是否是梦境所有者
const isOwner = computed(() => {
  if (!daydream.value || !userStore.userInfo?.userId) {
    return false;
  }
  return daydream.value.userId === userStore.userInfo.userId;
});

const daydreamId = ref<string>('');
const daydreamDetail = ref<DaydreamDetailResponse | null>(null);
const daydream = computed(() => daydreamDetail.value);
const timeline = ref<TimelineNodeResponse[]>([]);
const expandedNodes = ref<string[]>([]);
const showDecisionModal = ref(false);
const showActionSheet = ref(false);
const submitting = ref(false);
const undoing = ref(false);

// 回滚相关
const showRollbackModal = ref(false);
const rollbackSubmitting = ref(false);
const rollbackForm = ref<{
  nodeId: string;
  nodeDate: string;
  userDecision: string;
}>({
  nodeId: '',
  nodeDate: '',
  userDecision: ''
});

// 轮询相关
const pollingNodeId = ref<string>('');
const isPolling = ref(false);
let pollingTimer: number | null = null;

// AI判定动画
const showAiJudging = ref(false);
const currentJudgingStep = ref(-1);
const judgingSteps = [
  '正在检索历史档案...',
  '正在分析历史背景...',
  '正在验证逻辑合理性...',
  '正在进行概率计算...',
  '正在生成判定结果...'
];

// AI判定结果展示
const showAiResult = ref(false);
const aiResult = ref<{ approved: boolean; feedback: string; attributeChanges?: Record<string, number> } | null>(null);
const isRejudgeMode = ref(false);

// 增强版判定结果
const currentJudgmentExtra = ref<{
  aiReasoningTrace?: string;
  financialImpact?: FinancialImpact;
  suggestedAssets?: SuggestedAsset[];
  needsAssetInfo?: boolean;
} | null>(null);

// 属性更新对话框
const showAttributeUpdateDialog = ref(false);
const pendingAttributeUpdate = ref<{
  financialImpact?: FinancialImpact;
  attributeChanges?: Record<string, number>;
} | null>(null);

// 资产信息表单
const showAssetInfoForm = ref(false);
const pendingSuggestedAsset = ref<SuggestedAsset | null>(null);
const pendingNodeId = ref<string>('');
const pendingNodeDate = ref<string>('');

// 属性变化飘字
const floatTexts = ref<Array<{ id: number; text: string; type: 'positive' | 'negative' }>>([]);
let floatTextId = 0;

// 梦境点赞状态
const dreamLikeStatus = ref<LikeStatusResponse>({ liked: false, likeCount: 0 });
const likingDream = ref(false);

// 节点点赞状态
const nodeLikeStatuses = ref<Record<string, LikeStatusResponse>>({});
const likingNodes = ref<Record<string, boolean>>({});

// 关注和打赏状态
const followStatus = ref<FollowStatusResponse>({
  isFollowing: false,
  followerCount: 0,
  followingCount: 0
});
const following = ref(false);
const dreamFollowStatus = ref<{ isFollowing: boolean; followerCount: number }>({
  isFollowing: false,
  followerCount: 0
});
const dreamFollowing = ref(false);
const rewarding = ref(false);
const showRewardModal = ref(false);

// 标签页
const activeTab = ref<'timeline' | 'context' | 'relationships' | 'comments'>('timeline');
const tabs = [
  { key: 'timeline' as const, label: '时间轴' },
  { key: 'context' as const, label: '梦境设定' },
  { key: 'relationships' as const, label: '社会关系' },
  { key: 'comments' as const, label: '评论' }
];

// 决策模板
const selectedTemplate = ref<DecisionTemplate | null>(null);

// 日期范围计算
const minDate = computed(() => {
  return daydream.value?.startDate || '';
});

const maxDate = computed(() => {
  if (!daydream.value?.currentDate) return '';
  const current = new Date(daydream.value.currentDate);
  current.setMonth(current.getMonth() + 1);
  return current.toISOString().split('T')[0];
});

// 计算属性
const hasBirthLocation = computed(() => {
  const ctx = daydreamDetail.value?.context;
  return ctx && (ctx.birthProvince || ctx.birthCity || ctx.birthDistrict || ctx.birthAddress);
});

const hasDreamLocation = computed(() => {
  const ctx = daydreamDetail.value?.context;
  return ctx && (ctx.dreamProvince || ctx.dreamCity || ctx.dreamDistrict || ctx.dreamAddress);
});

// 状态辅助函数
const getStatusText = (status: DaydreamStatus) => {
  const statusMap: Record<DaydreamStatus, string> = {
    [DaydreamStatus.INACTIVE]: '未激活',
    [DaydreamStatus.ACTIVE]: '进行中',
    [DaydreamStatus.FINISHED]: '已完成',
    [DaydreamStatus.ARCHIVED]: '已归档'
  };
  return statusMap[status] || '未知';
};

const formatShortDate = (dateStr: string) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

const formatRelativeTime = (dateStr: string) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 7) return `${days}天前`;
  return formatShortDate(dateStr);
};

const formatMoney = (amount: number) => {
  return new Intl.NumberFormat('zh-CN').format(amount);
};

const formatLocation = (province?: string, city?: string, district?: string, address?: string) => {
  const parts = [province, city, district, address].filter(Boolean);
  return parts.join(' ');
};

// 加载梦境点赞状态
const loadDreamLikeStatus = async () => {
  try {
    const res = await getDreamLikeStatus(daydreamId.value);
    if (res.data) {
      dreamLikeStatus.value = res.data;
    }
  } catch (e) {
    console.error('加载梦境点赞状态失败', e);
  }
};

// 切换梦境点赞
const toggleDreamLike = async () => {
  if (likingDream.value) return;
  likingDream.value = true;
  try {
    if (dreamLikeStatus.value.liked) {
      await unlikeDream(daydreamId.value);
      dreamLikeStatus.value.liked = false;
      dreamLikeStatus.value.likeCount = Math.max(0, dreamLikeStatus.value.likeCount - 1);
    } else {
      await likeDream(daydreamId.value);
      dreamLikeStatus.value.liked = true;
      dreamLikeStatus.value.likeCount++;
    }
  } catch (e) {
    console.error('点赞操作失败', e);
    uni.showToast({ title: '操作失败', icon: 'none' });
  } finally {
    likingDream.value = false;
  }
};

const decisionForm = ref<TimelineNodeRequest & { nodeDate?: string }>({
  userDecision: '',
  decisionSummary: '',
  nodeDate: ''
});

const goBack = () => {
  uni.navigateBack();
};

const goToUserProfile = (userId: string) => {
  uni.navigateTo({ url: `/pages/user/profile?id=${userId}` });
};

const loadDaydream = async () => {
  try {
    daydreamDetail.value = await getDaydreamDetailById(daydreamId.value);
    if (daydreamDetail.value?.currentBranchId) {
      // currentBranchId.value = daydreamDetail.value.currentBranchId;
    }
    // 加载关注状态（非所有者时）
    if (daydreamDetail.value && !isOwner.value) {
      loadFollowStatus();
      loadDreamFollowStatus();
    }
  } catch (e) {
    console.error(e);
  }
};

// 加载关注状态
const loadFollowStatus = async () => {
  if (!daydream.value?.userId) return;
  try {
    const res = await getFollowStatus(daydream.value.userId);
    if (res.data) {
      followStatus.value = res.data;
    }
  } catch (e) {
    console.error('加载关注状态失败', e);
  }
};

// 加载梦境关注状态
const loadDreamFollowStatus = async () => {
  if (!daydreamId.value) return;
  try {
    const data = await getDreamFollowStatus(daydreamId.value);
    if (data) {
      dreamFollowStatus.value = data;
    }
  } catch (e) {
    console.error('加载梦境关注状态失败', e);
  }
};

const loadTimeline = async () => {
  try {
    const nodes = await getTimeline(daydreamId.value);
    // 展示所有节点（包括处理中、成功、失败），按时间倒序和序号倒序排列
    timeline.value = nodes
      .sort((a, b) => {
        const dateCompare = (b.nodeDate || '').localeCompare(a.nodeDate || '');
        if (dateCompare !== 0) return dateCompare;
        return (b.sequenceNum || 0) - (a.sequenceNum || 0);
      });
    // 加载每个节点的点赞状态
    for (const node of timeline.value) {
      if (node.id) {
        loadNodeLikeStatus(node.id);
      }
    }
  } catch (e) {
    console.error(e);
  }
};

const selectTemplate = (tpl: DecisionTemplate) => {
  selectedTemplate.value = tpl;
  decisionForm.value.userDecision = tpl.template;
};

const onNodeDateChange = (e: any) => {
  decisionForm.value.nodeDate = e.detail.value;
};

// 显示属性变化飘字
const showFloatText = (text: string, type: 'positive' | 'negative') => {
  const id = ++floatTextId;
  floatTexts.value.push({ id, text, type });
  setTimeout(() => {
    const index = floatTexts.value.findIndex(t => t.id === id);
    if (index > -1) {
      floatTexts.value.splice(index, 1);
    }
  }, 2000);
};

// 显示属性变化飘字（基于attributeChanges）
const showAttributeChanges = (changes: Record<string, number>) => {
  const attrNames: Record<string, { name: string; icon: string }> = {
    financialPower: { name: '财力', icon: 'savings' },
    intelligence: { name: '智力', icon: 'psychology' },
    physicalPower: { name: '体力', icon: 'fitness_center' },
    charisma: { name: '魅力', icon: 'sparkle' },
    luck: { name: '运气', icon: 'casino' }
  };

  for (const [key, value] of Object.entries(changes)) {
    if (value && value !== 0) {
      const attr = attrNames[key];
      if (attr) {
        const sign = value > 0 ? '+' : '';
        const type = value > 0 ? 'positive' : 'negative';
        showFloatText(`${attr.icon} ${attr.name} ${sign}${value}`, type);
      }
    }
  }
};

// 显示AI判定动画
const showAiJudgingAnimation = async () => {
  showAiJudging.value = true;
  currentJudgingStep.value = -1;

  // 播放动画步骤（每步800ms，总共约4秒）
  for (let i = 0; i < judgingSteps.length; i++) {
    if (!showAiJudging.value) break;
    await new Promise(resolve => setTimeout(resolve, 800));
    if (!showAiJudging.value) break;
    currentJudgingStep.value = i;
  }

  // 如果动画播放完了但API还没返回，保持最后一步
};

// 隐藏AI判定动画
const hideAiJudgingAnimation = () => {
  showAiJudging.value = false;
  currentJudgingStep.value = -1;
};

// 显示AI判定结果
const showAiResultModal = (approved: boolean, feedback: string, attributeChanges?: Record<string, number>) => {
  aiResult.value = { approved, feedback, attributeChanges };
  showAiResult.value = true;
};

// 隐藏AI判定结果
const hideAiResultModal = () => {
  showAiResult.value = false;
  aiResult.value = null;
};

// 开始轮询节点判定状态
const startPollingJudgmentStatus = async (nodeId: string) => {
  pollingNodeId.value = nodeId;
  isPolling.value = true;

  // 先确保处理中的节点显示在时间轴上
  await loadTimeline();

  let attempts = 0;
  const maxAttempts = 5; // 最多5次，共10秒

  const poll = async () => {
    if (attempts >= maxAttempts) {
      isPolling.value = false;
      pollingNodeId.value = '';
      pollingTimer = null;
      hideAiJudgingAnimation();
      uni.showToast({
        title: 'AI判定还在进行中，请稍后查看',
        icon: 'none'
      });
      return;
    }

    try {
      const res = await getNodeJudgmentStatus(daydreamId.value, nodeId);
      if (res.code === 200) {
        const status = res.data.status;
        const node = res.data.node;

        // 更新timeline中的节点（即使还没完成也更新）
        const nodeIndex = timeline.value.findIndex(n => n.id === nodeId);
        if (nodeIndex !== -1) {
          timeline.value[nodeIndex] = node;
        }

        if (status === 'SUCCESS' || status === 'FAILED') {
          isPolling.value = false;
          pollingNodeId.value = '';
          pollingTimer = null;
          hideAiJudgingAnimation();

          // 判定完成，处理结果
          const approved = node.isApproved ?? (status === 'SUCCESS');
          const feedback = node.aiFeedback ?? '';

          // 保存增强结果（从extra获取）
          if (res.extra) {
            currentJudgmentExtra.value = {
              aiReasoningTrace: res.extra.aiReasoningTrace,
              financialImpact: res.extra.financialImpact,
              suggestedAssets: res.extra.suggestedAssets,
              needsAssetInfo: res.extra.needsAssetInfo
            };
          }

          const attributeChanges = res.extra?.attributeChanges;

          // 重新加载数据确保属性等更新
          await loadDaydream();

          // 如果判定通过且有增强信息，显示属性更新对话框
          if (approved && (attributeChanges || currentJudgmentExtra.value?.financialImpact)) {
            pendingAttributeUpdate.value = {
              financialImpact: currentJudgmentExtra.value?.financialImpact,
              attributeChanges
            };
            showAttributeUpdateDialog.value = true;
          } else {
            // 直接显示AI结果
            showAiResultModal(approved, feedback, attributeChanges);
          }
          return;
        }
      }
    } catch (e) {
      console.error(e);
    }

    attempts++;
    pollingTimer = setTimeout(poll, 2000) as unknown as number; // 2秒后再查
  };

  poll();
};

const submitDecision = async () => {
  if (!decisionForm.value.userDecision.trim()) {
    uni.showToast({ title: '请输入你的决策', icon: 'none' });
    return;
  }
  if (!decisionForm.value.nodeDate) {
    uni.showToast({ title: '请选择决策时间', icon: 'none' });
    return;
  }

  submitting.value = true;
  isRejudgeMode.value = false;
  try {
    // 先关闭决策弹窗
    showDecisionModal.value = false;

    // 显示AI判定动画
    showAiJudgingAnimation();

    // 发起API请求，等待响应
    const response = await addTimelineNode(daydreamId.value, {
      userDecision: decisionForm.value.userDecision,
      decisionSummary: decisionForm.value.userDecision.substring(0, 100),
      nodeDate: decisionForm.value.nodeDate || undefined
    });

    // 检查是否是PROCESSING状态
    const isProcessing = response.extra?.isProcessing;
    if (isProcessing && response.data) {
      // AI正在处理中，开启轮询
      const nodeId = response.data.id;
      uni.showToast({
        title: response.extra?.message || 'AI正在判定中，请稍候...',
        icon: 'none',
        duration: 2000
      });
      // 保持AI判定动画显示，开始轮询
      startPollingJudgmentStatus(nodeId);
      return;
    }

    // 隐藏AI判定动画
    hideAiJudgingAnimation();

    // 获取判定结果
    const approved = response.data?.isApproved ?? true;
    const feedback = response.data?.aiFeedback ?? '';
    const attributeChanges = response.extra?.attributeChanges;

    // 保存增强结果
    currentJudgmentExtra.value = {
      aiReasoningTrace: response.extra?.aiReasoningTrace,
      financialImpact: response.extra?.financialImpact,
      suggestedAssets: response.extra?.suggestedAssets,
      needsAssetInfo: response.extra?.needsAssetInfo
    };

    // 如果判定通过，先显示属性更新对话框
    if (approved && (attributeChanges || currentJudgmentExtra.value.financialImpact)) {
      pendingAttributeUpdate.value = {
        financialImpact: currentJudgmentExtra.value.financialImpact,
        attributeChanges
      };
      showAttributeUpdateDialog.value = true;
    } else {
      // 直接显示AI结果
      showAiResultModal(approved, feedback, attributeChanges);
    }
  } catch (e) {
    console.error(e);
    hideAiJudgingAnimation();
    uni.showToast({ title: '提交失败', icon: 'none' });
    // 失败时重新打开弹窗让用户重试
    showDecisionModal.value = true;
  } finally {
    submitting.value = false;
  }
};

// 处理属性更新对话框确认
const handleAttributeUpdateConfirm = async (updateRelationship: boolean, updateIdentity: boolean) => {
  showAttributeUpdateDialog.value = false;

  // 显示AI结果
  if (aiResult.value) {
    showAiResult.value = true;
  }
};

// 处理属性更新对话框取消
const handleAttributeUpdateCancel = () => {
  showAttributeUpdateDialog.value = false;

  // 直接显示AI结果
  if (aiResult.value) {
    showAiResult.value = true;
  }
};

// 处理资产信息表单保存
const handleAssetInfoConfirm = async (assetData: any) => {
  try {
    // 保存资产
    await addAsset(daydreamId.value, pendingNodeId.value, assetData as DreamAssetRequest);

    // 标记资产信息完成
    await completeAssetInfo(pendingNodeId.value, {
      updateRelationship: false,
      updateIdentity: false
    });

    showAssetInfoForm.value = false;
    pendingSuggestedAsset.value = null;

    uni.showToast({ title: '资产信息已保存', icon: 'success' });

    // 重新加载数据
    await loadDaydream();
    await loadTimeline();
  } catch (e) {
    console.error(e);
    uni.showToast({ title: '保存失败', icon: 'none' });
  }
};

// 处理资产信息表单取消
const handleAssetInfoCancel = () => {
  showAssetInfoForm.value = false;
  pendingSuggestedAsset.value = null;

  // 继续完成流程
  finishDecisionFlow();
};

// 完成决策流程
const finishDecisionFlow = async () => {
  if (aiResult.value) {
    const { approved, attributeChanges } = aiResult.value;

    hideAiResultModal();

    if (isRejudgeMode.value) {
      // 重新判定模式
      if (attributeChanges) {
        showAttributeChanges(attributeChanges);
      }
      await loadDaydream();
      await loadTimeline();
      uni.showToast({ title: '重新判定完成', icon: 'success' });
    } else {
      // 新决策模式
      if (approved) {
        // 成功：显示属性变化动画，回到时间轴
        if (attributeChanges) {
          showAttributeChanges(attributeChanges);
        }

        // 重新加载数据
        await loadDaydream();
        await loadTimeline();

        uni.showToast({ title: '决策成功', icon: 'success' });
      } else {
        // 失败：回到决策页面，让用户重新决策
        showDecisionModal.value = true;
      }
    }

    // 重置表单（仅在非重新判定模式）
    if (!isRejudgeMode.value) {
      decisionForm.value = { userDecision: '', decisionSummary: '', nodeDate: '' };
      selectedTemplate.value = null;
    }

    isRejudgeMode.value = false;
  }
};

// 处理AI判定结果确认
const handleAiResultConfirm = async () => {
  if (!aiResult.value) return;

  const { approved } = aiResult.value;

  hideAiResultModal();

  // 检查是否需要完善资产信息
  if (approved && currentJudgmentExtra.value?.needsAssetInfo && currentJudgmentExtra.value.suggestedAssets) {
    const asset = currentJudgmentExtra.value.suggestedAssets.find(a => a.needsLocation);
    if (asset) {
      // 找到最新的节点
      await loadTimeline();
      if (timeline.value.length > 0) {
        pendingNodeId.value = timeline.value[0].id;
        pendingNodeDate.value = timeline.value[0].nodeDate || '';
      }
      pendingSuggestedAsset.value = asset;
      showAssetInfoForm.value = true;
      return;
    }
  }

  // 不需要完善资产信息，直接完成流程
  finishDecisionFlow();
};

// 撤销上一个决策
const handleUndo = async () => {
  uni.showModal({
    title: '确认撤销',
    content: '确定要撤销上一个决策吗？这将删除该决策节点并回退属性。',
    success: async (res) => {
      if (res.confirm) {
        undoing.value = true;
        try {
          await undoLastDecision(daydreamId.value);
          uni.showToast({ title: '已撤销', icon: 'success' });
          await loadDaydream();
          await loadTimeline();
        } catch (e) {
          uni.showToast({ title: '撤销失败', icon: 'none' });
        } finally {
          undoing.value = false;
        }
      }
    }
  });
};

// 重新判定
const handleRejudge = async (nodeId: string) => {
  uni.showModal({
    title: '重新判定',
    content: '确定要重新进行AI判定吗？这将更新判定结果和属性。',
    success: async (res) => {
      if (res.confirm) {
        try {
          isRejudgeMode.value = true;

          // 显示AI判定动画
          showAiJudgingAnimation();

          // 发起API请求
          const response = await rejudgeNode(daydreamId.value, nodeId);

          // 隐藏AI判定动画
          hideAiJudgingAnimation();

          // 获取判定结果
          const approved = response.data?.isApproved ?? true;
          const feedback = response.data?.aiFeedback ?? '';
          const attributeChanges = response.extra?.attributeChanges;

          // 保存增强结果
          currentJudgmentExtra.value = {
            aiReasoningTrace: response.extra?.aiReasoningTrace,
            financialImpact: response.extra?.financialImpact,
            suggestedAssets: response.extra?.suggestedAssets,
            needsAssetInfo: response.extra?.needsAssetInfo
          };

          // 如果判定通过且有增强信息，显示属性更新对话框
          if (approved && (attributeChanges || currentJudgmentExtra.value.financialImpact)) {
            pendingAttributeUpdate.value = {
              financialImpact: currentJudgmentExtra.value.financialImpact,
              attributeChanges
            };
            showAttributeUpdateDialog.value = true;
          } else {
            // 直接显示AI结果
            showAiResultModal(approved, feedback, attributeChanges);
          }
        } catch (e) {
          hideAiJudgingAnimation();
          uni.showToast({ title: '操作失败', icon: 'none' });
        }
      }
    }
  });
};

const submitRollback = async () => {
  if (!rollbackForm.value.nodeId) return;
  rollbackSubmitting.value = true;
  try {
    await rollbackToNode(daydreamId.value, rollbackForm.value.nodeId);
    uni.showToast({ title: '回滚成功', icon: 'success' });
    showRollbackModal.value = false;
    await loadTimeline();
    await loadDaydream();
  } catch (e) {
    console.error('回滚失败', e);
    uni.showToast({ title: '回滚失败', icon: 'none' });
  } finally {
    rollbackSubmitting.value = false;
  }
};

const handleRollback = (node: TimelineNodeResponse) => {
  rollbackForm.value = {
    nodeId: node.id,
    nodeDate: node.nodeDate,
    userDecision: node.userDecision || ''
  };
  showRollbackModal.value = true;
};

// 加载节点点赞状态
const loadNodeLikeStatus = async (nodeId: string) => {
  try {
    const res = await getNodeLikeStatus(nodeId);
    if (res.data) {
      nodeLikeStatuses.value[nodeId] = res.data;
    }
  } catch (e) {
    console.error('加载节点点赞状态失败', e);
  }
};

// 操作方法
const handleFinish = async () => {
  showActionSheet.value = false;
  uni.showModal({
    title: '确认结束',
    content: '确定要结束这个白日梦吗？',
    success: async (res) => {
      if (res.confirm) {
        try {
          await finishDaydream(daydreamId.value);
          uni.showToast({ title: '已结束', icon: 'success' });
          await loadDaydream();
        } catch (e) {
          uni.showToast({ title: '操作失败', icon: 'none' });
        }
      }
    }
  });
};

const handleTogglePrivacy = async () => {
  showActionSheet.value = false;
  try {
    if (daydream.value?.isPublic) {
      await unpublishDaydream(daydreamId.value);
      uni.showToast({ title: '已设为私密', icon: 'success' });
    } else {
      await publishDaydream(daydreamId.value);
      uni.showToast({ title: '已设为公开', icon: 'success' });
    }
    await loadDaydream();
  } catch (e) {
    uni.showToast({ title: '操作失败', icon: 'none' });
  }
};

const handleDelete = async () => {
  showActionSheet.value = false;
  uni.showModal({
    title: '确认归档',
    content: '确定要将这个白日梦移至档案库吗？',
    confirmText: '归档',
    success: async (res) => {
      if (res.confirm) {
        try {
          await archiveDaydream(daydreamId.value);
          uni.showToast({ title: '已归档', icon: 'success' });
          uni.navigateBack();
        } catch (e) {
          uni.showToast({ title: '操作失败', icon: 'none' });
        }
      }
    }
  });
};

// 处理打赏
const handleRewardConfirm = async (amount: number, message?: string) => {
  rewarding.value = true;
  try {
    await rewardDream(daydreamId.value, { amount, message });
    showRewardModal.value = false;
    uni.showToast({ title: '打赏成功', icon: 'success' });
    // 重新加载梦境信息以更新打赏金额
    loadDaydream();
    // 刷新钱包余额
    await walletStore.fetchWallet();
  } catch (e) {
    console.error('打赏失败', e);
    uni.showToast({ title: '打赏失败', icon: 'none' });
  } finally {
    rewarding.value = false;
  }
};

onMounted(() => {
  const pages = getCurrentPages();
  const currentPage = pages[pages.length - 1];
  const options = currentPage.options as any;
  if (options.id) {
    daydreamId.value = options.id;
    // 如果有activeTab参数，设置初始tab
    if (options.activeTab === 'comments' || options.activeTab === 'timeline' ||
        options.activeTab === 'context' || options.activeTab === 'relationships') {
      activeTab.value = options.activeTab;
    }
    loadDaydream();
    loadTimeline();
    loadDreamLikeStatus();
  }
});

onUnmounted(() => {
  // 清理轮询定时器
  if (pollingTimer) {
    clearTimeout(pollingTimer);
    pollingTimer = null;
  }
});
</script>

<style lang="scss" scoped>
.material-icon {
  font-family: 'Material Symbols Outlined';
  font-weight: normal;
  font-style: normal;
  font-size: 48rpx;
  line-height: 1;
  letter-spacing: normal;
  text-transform: none;
  display: inline-block;
  white-space: nowrap;
  word-wrap: normal;
  direction: ltr;
  -webkit-font-feature-settings: 'liga';
  -webkit-font-smoothing: antialiased;
}

.daydream-detail-page {
  min-height: 100vh;
  background-color: #F9F9FE;
  padding-bottom: 200rpx;
}

/* 顶部导航栏 */
.top-nav {
  position: fixed;
  top: 0;
  width: 100%;
  z-index: 50;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(30rpx);
  -webkit-backdrop-filter: blur(30rpx);
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32rpx;
  height: 128rpx;
  box-sizing: border-box;
}

.nav-left,
.nav-center,
.nav-right {
  display: flex;
  align-items: center;
}

.nav-left {
  width: 120rpx;
  justify-content: flex-start;
}

.nav-center {
  flex: 1;
  justify-content: center;
}

.nav-right {
  width: 120rpx;
  justify-content: flex-end;
  gap: 16rpx;
}

.nav-button {
  color: #0058BC;
  display: flex;
  align-items: center;
  background: none;
  border: none;
  padding: 0;
  transition: transform 0.2s;
}

.nav-button:active {
  transform: scale(0.9);
}

.nav-title {
  font-weight: 600;
  font-size: 36rpx;
  margin: 0;
  color: #1a1c1f;
}

.main-content {
  padding-top: 192rpx;
  padding-bottom: 200rpx;
  padding-left: 32rpx;
  padding-right: 32rpx;
  max-width: 750rpx;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 40rpx;
  width: 100%;
  box-sizing: border-box;
}

/* Hero Section: Bento Style */
.hero-section {
  background: #ffffff;
  border-radius: 48rpx;
  padding: 64rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);
  position: relative;
  overflow: hidden;
}

.hero-blob {
  position: absolute;
  top: 0;
  right: 0;
  width: 384rpx;
  height: 384rpx;
  background: linear-gradient(135deg, rgba(0, 88, 188, 0.05) 0%, rgba(0, 112, 235, 0.08) 100%);
  border-radius: 50%;
  margin-right: -160rpx;
  margin-top: -160rpx;
  filter: blur(48rpx);
}

.hero-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 48rpx;
  position: relative;
  z-index: 10;
}

.hero-left {
  flex: 1;
}

.status-badge {
  display: inline-block;
  background: rgba(0, 88, 188, 0.1);
  color: #0058BC;
  font-size: 24rpx;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  padding: 8rpx 24rpx;
  border-radius: 9999px;
  margin-bottom: 24rpx;
}

.hero-title {
  font-size: 64rpx;
  font-weight: 700;
  line-height: 1.2;
  color: #1a1c1f;
}

.author-avatar {
  width: 96rpx;
  height: 96rpx;
  border-radius: 50%;
  overflow: hidden;
  background: #E2E2E7;
  flex-shrink: 0;

  image {
    width: 100%;
    height: 100%;
  }

  .avatar-placeholder {
    font-size: 40rpx;
    color: #414755;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
  }
}

/* 进度条 */
.progress-section {
  margin-bottom: 48rpx;
  position: relative;
  z-index: 10;
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 8rpx;
}

.progress-label {
  font-size: 24rpx;
  font-weight: 700;
  color: #414755;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.progress-value {
  font-size: 24rpx;
  font-weight: 700;
  color: #0058BC;
}

.progress-bar {
  width: 100%;
  height: 16rpx;
  background: #E2E2E7;
  border-radius: 9999px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #0058BC 0%, #0070EB 100%);
  border-radius: 9999px;
  transition: width 0.3s ease;
}

/* 时间信息 */
.meta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 48rpx;
  position: relative;
  z-index: 10;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 16rpx;
  font-size: 24rpx;
  color: #414755;
}

.meta-icon {
  font-size: 32rpx;
  color: #414755;
}

/* Stats Row */
.stats-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16rpx;
  gap: 32rpx;
  overflow-x: auto;
  no-scrollbar: true;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
  min-width: 120rpx;

  &.reward-item {
    .stat-icon {
      color: #0058BC;
    }
    .stat-value {
      color: #0058BC;
    }
  }
}

.stat-icon {
  font-size: 40rpx;
  color: #414755;
  transition: transform 0.2s;

  &.liked {
    color: #FF3B30;
    transform: scale(1.2);
  }
}

.stat-value {
  font-size: 24rpx;
  font-weight: 700;
  color: #414755;
}

/* Tabs Navigation */
.tabs-nav {
  display: flex;
  border: none;
  background: #F3F3F8;
  border-radius: 32rpx;
  padding: 8rpx;
  overflow: hidden;
  gap: 4rpx;
}

.tab-item {
  flex: 1;
  padding: 16rpx 8rpx;
  border-radius: 9999px;
  text-align: center;
  font-size: 26rpx;
  font-weight: 500;
  color: #414755;
  transition: all 0.2s;
  white-space: nowrap;

  &.active {
    background: #ffffff;
    color: #0058BC;
    font-weight: 700;
    box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.04);
  }
}

/* Timeline Section */
.timeline-section {
  position: relative;
}

.timeline-line {
  position: absolute;
  left: 46rpx;
  top: 16rpx;
  bottom: 0;
  width: 4rpx;
  background: linear-gradient(180deg, rgba(0, 88, 188, 0.2) 0%, #E2E2E7 50%, transparent 100%);
}

.empty-timeline {
  padding: 120rpx 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24rpx;
}

.empty-icon {
  font-size: 160rpx;
  color: #C7C7CC;
}

.empty-text {
  font-size: 32rpx;
  font-weight: 600;
  color: #414755;
}

.empty-subtext {
  font-size: 26rpx;
  color: #8E8E93;
}

.timeline-list {
  display: flex;
  flex-direction: column;
  gap: 48rpx;
}

.timeline-item {
  position: relative;
  padding-left: 96rpx;

  &.item-faded {
    opacity: 0.6;
  }
}

.node-dot-wrapper {
  position: absolute;
  left: 0;
  top: 4rpx;
  width: 96rpx;
  height: 96rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.node-dot {
  width: 24rpx;
  height: 24rpx;
  border-radius: 50%;
  background: #E2E2E7;
  display: flex;
  align-items: center;
  justify-content: center;
  ring: 8rpx;
  ring-color: rgba(0, 88, 188, 0.1);

  &.approved {
    background: #34C759;
    box-shadow: 0 0 0 16rpx rgba(52, 199, 89, 0.1);
  }

  &.rejected {
    background: #FF3B30;
  }

  &.processing {
    background: linear-gradient(135deg, #FFC107 0%, #FF9500 100%);
    animation: pulse 1s ease-in-out infinite;
  }

  .dot-icon {
    font-size: 20rpx;
    color: #ffffff;
    font-weight: 700;
  }
}

.node-content {
  background: #ffffff;
  border-radius: 32rpx;
  padding: 48rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);
}

.node-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32rpx;
}

.node-day-badge {
  font-size: 24rpx;
  font-weight: 700;
  color: #004493;
  background: #D8E2FF;
  padding: 8rpx 16rpx;
  border-radius: 8rpx;
}

.node-date {
  font-size: 24rpx;
  color: #414755;
}

.node-summary {
  font-size: 32rpx;
  line-height: 1.6;
  color: #1a1c1f;
  margin-bottom: 32rpx;
}

/* 决策卡片 */
.decision-card {
  padding: 32rpx;
  background: #F3F3F8;
  border-radius: 32rpx;
  margin-bottom: 16rpx;
}

.ai-card {
  padding: 32rpx;
  background: rgba(0, 88, 188, 0.05);
  border: 1px solid rgba(0, 88, 188, 0.1);
  border-radius: 32rpx;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 16rpx;
}

.card-icon {
  font-size: 32rpx;
  color: #0058BC;
}

.card-title {
  font-size: 24rpx;
  font-weight: 700;
  color: #0058BC;
  text-transform: uppercase;
}

.card-content {
  font-size: 28rpx;
  color: #1a1c1f;
  line-height: 1.6;
}

/* Tab Content Section */
.tab-content-section {
  padding: 0;
}

.empty-state {
  padding: 120rpx 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24rpx;

  .empty-icon {
    font-size: 160rpx;
    color: #C7C7CC;
  }

  .empty-text {
    font-size: 28rpx;
    color: #8E8E93;
  }
}

.context-content {
  display: flex;
  flex-direction: column;
  gap: 32rpx;
}

.context-card {
  background: #ffffff;
  border-radius: 32rpx;
  padding: 48rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);

  .card-header {
    margin-bottom: 24rpx;
  }

  .context-name {
    font-size: 48rpx;
    font-weight: 600;
    color: #1a1c1f;
    display: block;
    margin-bottom: 12rpx;
  }

  .context-desc {
    font-size: 28rpx;
    color: #414755;
    display: block;
  }

  .context-value {
    font-size: 56rpx;
    font-weight: 700;
    color: #9e3d00;
  }

  .context-location {
    font-size: 28rpx;
    color: #1a1c1f;
    line-height: 1.6;
  }
}

.section-header-row {
  margin-bottom: 32rpx;
}

.section-header-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #1a1c1f;
}

.attribute-tip {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 24rpx 32rpx;
  background: rgba(52, 199, 89, 0.15);
  border-radius: 24rpx;
  margin-bottom: 32rpx;

  .tip-icon {
    font-size: 32rpx;
    color: #2d8a2a;
  }

  .tip-text {
    font-size: 24rpx;
    color: #2d8a2a;
    flex: 1;
  }
}

.attribute-section {
  margin-top: 48rpx;
  padding-top: 48rpx;
  border-top: 1px solid rgba(193, 198, 215, 0.2);
}

.attribute-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16rpx;
}

.attribute-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
  padding: 24rpx 16rpx;
  background: #ffffff;
  border-radius: 32rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);

  .attr-icon {
    font-size: 40rpx;
  }

  .attr-label {
    font-size: 22rpx;
    color: #414755;
  }

  .attr-value {
    font-size: 26rpx;
    font-weight: 700;
    color: #9e3d00;
  }
}

/* 社会关系 */
.relationships-list {
  display: flex;
  flex-direction: column;
  gap: 32rpx;
}

.relationship-card {
  background: #ffffff;
  border-radius: 32rpx;
  padding: 48rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);
}

.rel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;
}

.rel-avatar {
  width: 96rpx;
  height: 96rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #0058BC 0%, #0070EB 100%);
  color: #ffffff;
  font-size: 36rpx;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rel-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  margin-left: 24rpx;
}

.rel-name {
  font-size: 32rpx;
  font-weight: 700;
  color: #1a1c1f;
}

.rel-type {
  font-size: 24rpx;
  color: #414755;
  background: rgba(65, 71, 85, 0.1);
  padding: 8rpx 24rpx;
  border-radius: 16rpx;
  align-self: flex-start;
}

.rel-intimacy {
  display: flex;
  gap: 8rpx;
}

.star-icon {
  font-size: 32rpx;
  color: #C7C7CC;

  &.active {
    color: #FFC107;
  }
}

.rel-body {
  padding-left: 120rpx;
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.rel-desc {
  font-size: 26rpx;
  color: #1a1c1f;
  line-height: 1.5;
}

.rel-notes {
  font-size: 24rpx;
  color: #414755;
  line-height: 1.5;
}

.bottom-space {
  height: 80rpx;
}

.loading-container {
  display: flex;
  align-items: center;
  justify-content: center;
  padding-top: 300rpx;
}

.loading-text {
  font-size: 28rpx;
  color: #8E8E93;
}

/* 固定操作栏 */
.fixed-action-bar {
  position: fixed;
  bottom: 32rpx;
  left: 0;
  right: 0;
  z-index: 40;
  padding: 0 32rpx;
  max-width: 750rpx;
  margin: 0 auto;
}

.action-bar-content {
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(48rpx);
  -webkit-backdrop-filter: blur(48rpx);
  border-radius: 48rpx;
  padding: 12rpx;
  display: flex;
  gap: 12rpx;
  box-shadow: 0 24rpx 80rpx rgba(26, 28, 31, 0.1);
}

.action-btn {
  height: 112rpx;
  border-radius: 9999px;
  font-size: 28rpx;
  font-weight: 600;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  transition: transform 0.2s;

  &.secondary {
    padding: 0 48rpx;
    background: #E2E2E7;
    color: #1a1c1f;
  }

  &.primary {
    flex: 1;
    background: linear-gradient(135deg, #0058BC 0%, #0070EB 100%);
    color: #ffffff;
    font-weight: 700;
    letter-spacing: 0.02em;
  }

  &:active {
    transform: scale(0.95);
  }

  &::after {
    border: none;
  }

  &:disabled {
    opacity: 0.5;
  }
}

.btn-icon {
  font-size: 32rpx;
}

/* 属性变化飘字效果 */
.float-text-container {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
  z-index: 9999;
}

.float-text {
  position: absolute;
  font-size: 36rpx;
  font-weight: bold;
  animation: floatUp 1.5s ease-out forwards;

  &.positive {
    color: #34C759;
  }

  &.negative {
    color: #FF3B30;
  }
}

@keyframes floatUp {
  0% {
    opacity: 1;
    transform: translateY(0);
  }
  100% {
    opacity: 0;
    transform: translateY(-160rpx);
  }
}

/* AI判定动画 */
.ai-judging-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  animation: fadeIn 0.3s ease;
}

.ai-judging-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 48rpx;
  padding: 96rpx 72rpx;
  background: #ffffff;
  border-radius: 48rpx;
  width: 560rpx;
}

.ai-judging-icon {
  font-size: 160rpx;
  animation: pulse 1s ease-in-out infinite;
  color: #0058BC;
}

.ai-judging-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #1a1c1f;
}

.ai-judging-steps {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 32rpx;
}

.step-item {
  display: flex;
  align-items: center;
  gap: 24rpx;
  opacity: 0.3;
  transition: all 0.3s ease;

  &.active {
    opacity: 1;
  }

  &.done {
    opacity: 1;

    .step-dot {
      background: #34C759;
    }

    .step-text {
      color: #2d8a2a;
    }
  }

  .step-dot {
    width: 24rpx;
    height: 24rpx;
    border-radius: 50%;
    background: #C7C7CC;
    flex-shrink: 0;
    transition: all 0.3s ease;
  }

  &.active .step-dot {
    background: linear-gradient(135deg, #0058BC 0%, #0070EB 100%);
    transform: scale(1.3);
    box-shadow: 0 0 32rpx rgba(0, 88, 188, 0.5);
  }

  .step-text {
    font-size: 26rpx;
    color: #414755;
    transition: all 0.3s ease;
  }

  &.active .step-text {
    color: #0058BC;
    font-weight: 600;
  }
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes bounceIn {
  0% {
    transform: scale(0.5);
    opacity: 0;
  }
  50% {
    transform: scale(1.1);
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

/* AI判定结果展示 */
.ai-result-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  animation: fadeIn 0.3s ease;
}

.ai-result-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 48rpx;
  padding: 96rpx 72rpx;
  background: #ffffff;
  border-radius: 48rpx;
  width: 560rpx;
}

.ai-result-icon {
  width: 240rpx;
  height: 240rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 120rpx;
  animation: bounceIn 0.5s ease;

  &.approved {
    background: rgba(52, 199, 89, 0.2);
    color: #34C759;
  }

  &.rejected {
    background: rgba(255, 59, 48, 0.2);
    color: #FF3B30;
  }
}

.ai-result-title {
  font-size: 36rpx;
  font-weight: 700;

  &.approved {
    color: #34C759;
  }

  &.rejected {
    color: #FF3B30;
  }
}

.ai-result-feedback {
  font-size: 28rpx;
  color: #414755;
  line-height: 1.6;
  text-align: center;
}

.ai-result-confirm {
  margin-top: 16rpx;
  background: linear-gradient(135deg, #0058BC 0%, #0070EB 100%);
  color: #ffffff;
  font-size: 28rpx;
  font-weight: 600;
  padding: 24rpx 72rpx;
  border-radius: 9999px;
  border: none;
}

/* 决策弹窗 */
.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 99;
}

.decision-modal,
.modal-content-wrapper {
  background: #ffffff;
  border-radius: 48rpx;
  width: 640rpx;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 48rpx 48rpx 32rpx;
  border-bottom: 1px solid rgba(193, 198, 215, 0.2);
}

.modal-title {
  font-size: 36rpx;
  font-weight: 700;
  color: #1a1c1f;
}

.modal-close {
  font-size: 40rpx;
  color: #8E8E93;
  padding: 8rpx;
}

.modal-content-scroll {
  flex: 1;
  max-height: 60vh;
}

.modal-content {
  padding: 32rpx 48rpx;
}

.template-section {
  margin-bottom: 32rpx;
}

.section-label {
  font-size: 28rpx;
  font-weight: 600;
  color: #414755;
  margin-bottom: 16rpx;
  display: block;
}

.template-scroll {
  width: 100%;
}

.template-list {
  display: flex;
  gap: 16rpx;
  padding: 4rpx 0;
  flex-wrap: nowrap;
  width: max-content;
}

.template-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
  padding: 20rpx 16rpx;
  background: #F3F3F8;
  border-radius: 24rpx;
  transition: all 0.2s;
  flex-shrink: 0;
  width: 140rpx;

  &.active {
    background: linear-gradient(135deg, rgba(0, 88, 188, 0.1) 0%, rgba(0, 112, 235, 0.15) 100%);
    border: 2rpx solid #0058BC;
  }
}

.template-icon {
  font-size: 40rpx;
  color: #0058BC;
}

.template-name {
  font-size: 24rpx;
  color: #1a1c1f;
  font-weight: 500;
}

.input-group {
  margin-bottom: 32rpx;
}

.input-label {
  font-size: 28rpx;
  font-weight: 600;
  color: #1a1c1f;
  margin-bottom: 12rpx;
  display: block;
}

.decision-input {
  width: 100%;
  min-height: 200rpx;
  padding: 24rpx;
  background: #F3F3F8;
  border-radius: 24rpx;
  font-size: 28rpx;
  color: #1a1c1f;
  box-sizing: border-box;
}

.picker-input {
  padding: 24rpx;
  background: #F3F3F8;
  border-radius: 24rpx;
  font-size: 28rpx;
  color: #1a1c1f;
}

.date-hint {
  font-size: 22rpx;
  color: #8E8E93;
  margin-top: 8rpx;
  display: block;
}

.modal-footer {
  display: flex;
  gap: 16rpx;
  padding: 32rpx 48rpx 48rpx;
  border-top: 1px solid rgba(193, 198, 215, 0.2);
}

.cancel-btn,
.modal-btn {
  flex: 1;
  padding: 28rpx 0;
  border-radius: 9999px;
  font-size: 28rpx;
  font-weight: 600;
  border: none;

  &.cancel {
    background: #F3F3F8;
    color: #414755;
  }

  &.confirm {
    background: linear-gradient(135deg, #0058BC 0%, #0070EB 100%);
    color: #ffffff;

    &.danger {
      background: linear-gradient(135deg, #FF3B30 0%, #FF9500 100%);
    }
  }

  &::after {
    border: none;
  }

  &:disabled {
    opacity: 0.5;
  }
}

.confirm-btn {
  flex: 1;
  padding: 28rpx 0;
  border-radius: 9999px;
  font-size: 28rpx;
  font-weight: 600;
  border: none;
  background: linear-gradient(135deg, #0058BC 0%, #0070EB 100%);
  color: #ffffff;

  &::after {
    border: none;
  }

  &:disabled {
    opacity: 0.5;
  }
}

/* 操作菜单 */
.action-sheet-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  z-index: 9998;
}

.action-sheet {
  background: #ffffff;
  border-radius: 48rpx 48rpx 0 0;
  width: 100%;
  max-width: 750rpx;
  overflow: hidden;
}

.action-sheet-header {
  padding: 48rpx;
  border-bottom: 1px solid rgba(193, 198, 215, 0.2);
}

.action-sheet-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #1a1c1f;
  text-align: center;
}

.action-sheet-body {
  padding: 16rpx 0;
}

.action-item {
  display: flex;
  align-items: center;
  gap: 24rpx;
  padding: 32rpx 48rpx;
  transition: background 0.2s;

  &:active {
    background: #F3F3F8;
  }

  &.delete {
    .action-icon,
    .action-text {
      color: #FF3B30;
    }
  }
}

.action-icon {
  font-size: 40rpx;
  color: #1a1c1f;
}

.action-text {
  font-size: 28rpx;
  color: #1a1c1f;
  font-weight: 500;
}

.action-sheet-cancel {
  padding: 32rpx;
  border-top: 16rpx solid #F2F2F7;
  text-align: center;
}

.cancel-text {
  font-size: 28rpx;
  color: #1a1c1f;
  font-weight: 500;
}

/* 回滚相关 */
.modal-body {
  padding: 32rpx 48rpx;
}

.rollback-warning {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
  padding: 32rpx;
  margin-bottom: 32rpx;
}

.warning-icon {
  font-size: 80rpx;
  color: #FF9500;
}

.warning-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #1a1c1f;
}

.rollback-info {
  margin-bottom: 32rpx;
  padding: 24rpx;
  background: #F3F3F8;
  border-radius: 24rpx;
}

.rollback-info-label {
  font-size: 24rpx;
  color: #414755;
  display: block;
  margin-bottom: 8rpx;
}

.rollback-info-date {
  font-size: 28rpx;
  font-weight: 600;
  color: #1a1c1f;
  display: block;
  margin-bottom: 8rpx;
}

.rollback-info-decision {
  font-size: 26rpx;
  color: #414755;
  display: block;
}

.rollback-tip {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 24rpx;
  background: rgba(0, 88, 188, 0.1);
  border-radius: 24rpx;
}

.tip-icon {
  font-size: 32rpx;
  color: #0058BC;
  flex-shrink: 0;
}

.tip-text {
  font-size: 24rpx;
  color: #004493;
  flex: 1;
  line-height: 1.5;
}
</style>
