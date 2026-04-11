<template>
  <view class="daydream-detail-page">
    <!-- 顶部导航栏 -->
    <view class="nav-bar">
      <view class="nav-back" @click="goBack">
        <text class="back-icon">‹</text>
      </view>
      <view class="nav-title">梦境详情</view>
      <view v-if="isOwner" class="nav-action" @click="showActionSheet = true">
        <text class="action-icon">⋯</text>
      </view>
    </view>

    <!-- 头部信息 -->
    <view class="header-section" v-if="daydream">
      <view class="daydream-header">
        <view v-if="daydream.coverUrl" class="daydream-cover">
          <image :src="daydream.coverUrl" mode="aspectFill" />
        </view>
        <view class="daydream-info">
          <view class="daydream-title">{{ daydream.title }}</view>
          <view class="daydream-desc" v-if="daydream.description">{{ daydream.description }}</view>

          <!-- 进度条 -->
          <view class="progress-section">
            <view class="progress-bar">
              <view class="progress-fill" :style="{ width: daydream.progress + '%' }"></view>
            </view>
            <text class="progress-text">{{ daydream.progress }}%</text>
          </view>

          <view class="daydream-meta">
            <text class="meta-item">📅 {{ daydream.startDate }} ~ {{ daydream.currentDate }}</text>
            <text v-if="daydream.isPublic" class="tag public">公开</text>
            <text v-else class="tag private">私密</text>
          </view>

          <!-- 统计信息 -->
          <view class="stats-section">
            <view class="stat-item">
              <text class="stat-icon">👁️</text>
              <text class="stat-value">{{ daydream.viewCount || 0 }}</text>
              <text class="stat-label">浏览</text>
            </view>
            <view class="stat-item stat-like" @click="toggleDreamLike">
              <text class="stat-icon" :class="{ 'liked': dreamLikeStatus.liked }">{{ dreamLikeStatus.liked ? '❤️' : '🤍' }}</text>
              <text class="stat-value">{{ dreamLikeStatus.likeCount }}</text>
              <text class="stat-label">点赞</text>
            </view>
            <view class="stat-item">
              <text class="stat-icon">🔄</text>
              <text class="stat-value">{{ daydream.shareCount || 0 }}</text>
              <text class="stat-label">分享</text>
            </view>
            <view class="stat-item" @click="activeTab = 'comments'">
              <text class="stat-icon">💬</text>
              <text class="stat-value">{{ daydream.commentCount || 0 }}</text>
              <text class="stat-label">评论</text>
            </view>
            <view class="stat-item">
              <text class="stat-icon">🪙</text>
              <text class="stat-value">{{ daydream.rewardAmount || 0 }}</text>
              <text class="stat-label">打赏</text>
            </view>
          </view>

          <!-- 作者信息 -->
          <view v-if="daydream.author" class="author-section" @click="goToUserProfile(daydream.author.id)">
            <view class="author-avatar">
              <image v-if="daydream.author.avatarUrl" :src="daydream.author.avatarUrl" mode="aspectFill" />
              <text v-else class="avatar-placeholder">{{ daydream.author.nickname.charAt(0) }}</text>
            </view>
            <view class="author-info">
              <text class="author-name">{{ daydream.author.nickname }}</text>
              <text class="author-desc">梦境作者</text>
            </view>
          </view>

          <!-- 关注和打赏按钮（非所有者显示） -->
          <view v-if="!isOwner" class="action-buttons-section">
            <button
              class="action-btn follow-btn"
              :class="{ 'following': followStatus.isFollowing }"
              @click="handleFollowUser"
              :disabled="following"
            >
              <text class="btn-icon">{{ followStatus.isFollowing ? '✓' : '+' }}</text>
              <text>{{ followStatus.isFollowing ? '已关注TA' : '关注TA' }}</text>
            </button>
            <button
              class="action-btn dream-follow-btn"
              :class="{ 'following': dreamFollowStatus.isFollowing }"
              @click="handleFollowDream"
              :disabled="dreamFollowing"
            >
              <text class="btn-icon">{{ dreamFollowStatus.isFollowing ? '✓' : '☆' }}</text>
              <text>{{ dreamFollowStatus.isFollowing ? '已追更' : '追更' }}</text>
            </button>
            <button class="action-btn reward-btn" @click="showRewardModal = true" :disabled="rewarding">
              <text class="btn-icon">💰</text>
              <text>打赏</text>
            </button>
          </view>

          <!-- 状态信息 -->
          <view class="status-section">
            <view class="status-item">
              <text class="status-label">状态</text>
              <text :class="['status-badge', getStatusClass(daydream.status)]">{{ getStatusText(daydream.status) }}</text>
            </view>
            <view class="status-item">
              <text class="status-label">创建时间</text>
              <text class="status-value">{{ formatDate(daydream.createdAt) }}</text>
            </view>
            <view class="status-item" v-if="daydream.updatedAt !== daydream.createdAt">
              <text class="status-label">更新时间</text>
              <text class="status-value">{{ formatDate(daydream.updatedAt) }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 标签页导航 -->
    <view class="tabs-nav">
      <view
        v-for="tab in tabs"
        :key="tab.key"
        :class="['tab-item', { active: activeTab === tab.key }]"
        @click="activeTab = tab.key"
      >
        <text class="tab-icon">{{ tab.icon }}</text>
        <text class="tab-text">{{ tab.label }}</text>
      </view>
    </view>

    <!-- 标签页内容 -->
    <scroll-view class="content-scroll" scroll-y>
      <!-- 时间轴 -->
      <view class="tab-content" v-if="activeTab === 'timeline'">
        <view class="timeline-section">
          <view class="section-header">
            <text class="section-title">时间轴</text>
            <view v-if="isOwner" class="header-actions">
              <button
                v-if="timeline.length > 0"
                class="undo-btn"
                @click="handleUndo"
                :disabled="undoing"
              >
                <text class="btn-icon">↩️</text>
                <text>撤销</text>
              </button>
              <button class="add-node-btn" @click="showDecisionModal = true">
                <text class="btn-icon">✏️</text>
                <text>做决策</text>
              </button>
            </view>
          </view>

          <view v-if="timeline.length === 0" class="empty-timeline">
            <text class="empty-icon">⏳</text>
            <text class="empty-text">还没有决策记录</text>
            <text class="empty-subtext">点击上方按钮开始你的第一个决策</text>
          </view>

          <view v-else class="timeline">
            <view
              v-for="(node, index) in timeline"
              :key="node.id"
              class="timeline-node"
              :class="{ 'node-failed': node.isApproved === false }"
            >
              <!-- 节点连接线 -->
              <view class="node-line" v-if="index < timeline.length - 1" :class="{ 'line-failed': node.isApproved === false }"></view>

              <!-- 节点图标 -->
              <view class="node-dot" :class="{
                approved: node.isApproved,
                rejected: node.isApproved === false,
                processing: node.judgmentStatus === 'PROCESSING' || node.judgmentStatus === 'PENDING'
              }">
                <text v-if="node.isApproved" class="dot-icon">✓</text>
                <text v-else-if="node.isApproved === false" class="dot-icon">✗</text>
                <text v-else class="dot-icon">⏳</text>
              </view>

              <!-- 节点内容 -->
              <view class="node-content">
                <view class="node-header">
                  <view class="node-header-left">
                    <text class="node-date">{{ node.nodeDate }}</text>
                    <text v-if="node.isApproved === false" class="failed-tag">判定失败</text>
                    <text v-if="node.judgmentStatus === 'PROCESSING' || node.judgmentStatus === 'PENDING'" class="processing-tag">
                      <text class="processing-dot"></text>
                      判定中
                    </text>
                  </view>
                  <view class="node-actions">
                    <text class="node-sequence">#{{ node.sequenceNum }}</text>
                    <view class="node-action-buttons">
                      <button v-if="isOwner && node.judgmentStatus !== 'PROCESSING' && node.judgmentStatus !== 'PENDING'" class="rejudge-btn" @click="handleRejudge(node.id)">
                        重新判定
                      </button>
                      <button v-if="isOwner && node.isApproved && index < timeline.length - 1" class="branch-btn" @click="handleRollback(node)">
                        回到这一天
                      </button>
                    </view>
                  </view>
                </view>

                <view class="node-decision" v-if="node.userDecision">
                  <text class="decision-label">你的决策：</text>
                  <text class="decision-text">{{ node.userDecision }}</text>
                </view>

                <view class="node-summary" v-if="node.decisionSummary">
                  {{ node.decisionSummary }}
                </view>

                <!-- AI反馈 -->
                <view class="ai-feedback" v-if="node.aiFeedback">
                  <view class="ai-header">
                    <text class="ai-icon">🤖</text>
                    <text class="ai-title">AI现实判官</text>
                    <text
                      class="ai-result"
                      :class="{ approved: node.isApproved, rejected: node.isApproved === false }"
                    >
                      {{ node.isApproved ? '通过' : '驳回' }}
                    </text>
                  </view>
                  <view class="ai-content">{{ node.aiFeedback }}</view>

                  <!-- 推理过程（使用新组件） -->
                  <ReasoningTraceDisplay
                    v-if="node.reasoningTrace"
                    :ai-reasoning-trace="node.reasoningTrace"
                  />
                </view>

                <!-- 属性快照 -->
                <view class="attribute-snapshot" v-if="node.attributeSnapshot">
                  <text class="snapshot-label">当时属性：</text>
                  <view class="snapshot-grid">
                    <text class="snapshot-item">💰{{ node.attributeSnapshot.financialPower }}</text>
                    <text class="snapshot-item">🧠{{ node.attributeSnapshot.intelligence }}</text>
                    <text class="snapshot-item">💪{{ node.attributeSnapshot.physicalPower }}</text>
                    <text class="snapshot-item">✨{{ node.attributeSnapshot.charisma }}</text>
                    <text class="snapshot-item">🍀{{ node.attributeSnapshot.luck }}</text>
                  </view>
                </view>

                <!-- 节点点赞 -->
                <view class="node-actions-bottom">
                  <view
                    class="node-like-btn"
                    @click="toggleNodeLike(node.id)"
                    :class="{ 'liked': nodeLikeStatuses[node.id]?.liked }"
                  >
                    <text class="like-icon">{{ nodeLikeStatuses[node.id]?.liked ? '❤️' : '🤍' }}</text>
                    <text class="like-count">{{ nodeLikeStatuses[node.id]?.likeCount ?? node.likeCount ?? 0 }}</text>
                  </view>
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 梦境上下文 -->
      <view class="tab-content" v-if="activeTab === 'context'">
        <view class="context-section">
          <view class="section-header">
            <text class="section-title">梦境初始设定</text>
          </view>

          <view v-if="!daydreamDetail?.context" class="empty-state">
            <text class="empty-icon">📋</text>
            <text class="empty-text">暂无梦境设定信息</text>
          </view>

          <view v-else class="context-content">
            <!-- 身份设定 -->
            <view class="context-card" v-if="daydreamDetail.context.identity">
              <view class="card-header">
                <text class="card-icon">👤</text>
                <text class="card-title">身份设定</text>
              </view>
              <view class="card-body">
                <text class="context-name">{{ daydreamDetail.context.identity.name }}</text>
                <text class="context-desc" v-if="daydreamDetail.context.identity.description">{{ daydreamDetail.context.identity.description }}</text>
              </view>
            </view>

            <!-- 初始资金 -->
            <view class="context-card">
              <view class="card-header">
                <text class="card-icon">💰</text>
                <text class="card-title">初始资金</text>
              </view>
              <view class="card-body">
                <text class="context-value">¥{{ formatMoney(daydreamDetail.context.financialAmount) }}</text>
              </view>
            </view>

            <!-- 学历水平 -->
            <view class="context-card" v-if="daydreamDetail.context.educationLevel">
              <view class="card-header">
                <text class="card-icon">🎓</text>
                <text class="card-title">学历水平</text>
              </view>
              <view class="card-body">
                <text class="context-name">{{ daydreamDetail.context.educationLevel.name }}</text>
                <text class="context-desc" v-if="daydreamDetail.context.educationLevel.description">{{ daydreamDetail.context.educationLevel.description }}</text>
              </view>
            </view>

            <!-- 出生地 -->
            <view class="context-card" v-if="hasBirthLocation">
              <view class="card-header">
                <text class="card-icon">🏠</text>
                <text class="card-title">出生地</text>
              </view>
              <view class="card-body">
                <text class="context-location">{{ formatLocation(
                  daydreamDetail.context.birthProvince,
                  daydreamDetail.context.birthCity,
                  daydreamDetail.context.birthDistrict,
                  daydreamDetail.context.birthAddress
                ) }}</text>
              </view>
            </view>

            <!-- 梦境所在地 -->
            <view class="context-card" v-if="hasDreamLocation">
              <view class="card-header">
                <text class="card-icon">📍</text>
                <text class="card-title">梦境所在地</text>
              </view>
              <view class="card-body">
                <text class="context-location">{{ formatLocation(
                  daydreamDetail.context.dreamProvince,
                  daydreamDetail.context.dreamCity,
                  daydreamDetail.context.dreamDistrict,
                  daydreamDetail.context.dreamAddress
                ) }}</text>
              </view>
            </view>
          </view>
        </view>

        <!-- 用户全局属性 -->
        <view class="attribute-section" v-if="daydreamDetail?.userAttribute">
          <view class="section-header">
            <text class="section-title">当前全局属性</text>
          </view>
          <view class="attribute-tip">
            <text class="tip-icon">💡</text>
            <text class="tip-text">这些属性会随你的决策动态变化，影响AI判定结果</text>
          </view>
          <view class="attribute-grid">
            <view class="attribute-item">
              <text class="attr-icon">💰</text>
              <text class="attr-label">财力</text>
              <text class="attr-value">{{ daydreamDetail.userAttribute.financialPower }}</text>
            </view>
            <view class="attribute-item">
              <text class="attr-icon">🧠</text>
              <text class="attr-label">智力</text>
              <text class="attr-value">{{ daydreamDetail.userAttribute.intelligence }}</text>
            </view>
            <view class="attribute-item">
              <text class="attr-icon">💪</text>
              <text class="attr-label">体力</text>
              <text class="attr-value">{{ daydreamDetail.userAttribute.physicalPower }}</text>
            </view>
            <view class="attribute-item">
              <text class="attr-icon">✨</text>
              <text class="attr-label">魅力</text>
              <text class="attr-value">{{ daydreamDetail.userAttribute.charisma }}</text>
            </view>
            <view class="attribute-item">
              <text class="attr-icon">🍀</text>
              <text class="attr-label">运气</text>
              <text class="attr-value">{{ daydreamDetail.userAttribute.luck }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 社会关系 -->
      <view class="tab-content" v-if="activeTab === 'relationships'">
        <view class="relationships-section">
          <view class="section-header">
            <text class="section-title">社会关系</text>
          </view>

          <view v-if="!daydreamDetail?.relationships || daydreamDetail.relationships.length === 0" class="empty-state">
            <text class="empty-icon">👥</text>
            <text class="empty-text">还没有添加社会关系</text>
          </view>

          <view v-else class="relationships-list">
            <view
              v-for="rel in daydreamDetail.relationships"
              :key="rel.id"
              class="relationship-card"
            >
              <view class="rel-header">
                <view class="rel-name-section">
                  <text class="rel-avatar">{{ rel.personName.charAt(0) }}</text>
                  <view class="rel-info">
                    <text class="rel-name">{{ rel.personName }}</text>
                    <text class="rel-type" v-if="rel.relationshipType">{{ rel.relationshipType.name }}</text>
                  </view>
                </view>
                <view class="rel-intimacy">
                  <text
                    v-for="i in 5"
                    :key="i"
                    :class="['star', { active: i <= rel.intimacyLevel }]"
                  >★</text>
                </view>
              </view>
              <view class="rel-body" v-if="rel.intimacyDescription || rel.notes">
                <text class="rel-desc" v-if="rel.intimacyDescription">{{ rel.intimacyDescription }}</text>
                <text class="rel-notes" v-if="rel.notes">{{ rel.notes }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 评论 -->
      <view class="tab-content" v-if="activeTab === 'comments'">
        <DreamComments
          :dream-id="daydreamId"
          :is-owner="isOwner"
        />
      </view>

      <view class="bottom-space"></view>
    </scroll-view>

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
        <view class="ai-judging-icon">🤖</view>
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
          <text v-if="aiResult?.approved">✅</text>
          <text v-else>❌</text>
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
              <scroll-view class="template-list" scroll-x>
                <view
                  v-for="tpl in decisionTemplates"
                  :key="tpl.id"
                  :class="['template-item', { active: selectedTemplate?.id === tpl.id }]"
                  @click="selectTemplate(tpl)"
                >
                  <text class="template-icon">{{ tpl.icon }}</text>
                  <text class="template-name">{{ tpl.name }}</text>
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
            <text class="action-icon finish">✅</text>
            <text class="action-text">结束梦境</text>
          </view>
          <view class="action-item" @click="handleTogglePrivacy">
            <text class="action-icon privacy">{{ daydream?.isPublic ? '🔒' : '🌐' }}</text>
            <text class="action-text">{{ daydream?.isPublic ? '设为私密' : '设为公开' }}</text>
          </view>
          <view class="action-item delete" @click="handleDelete">
            <text class="action-icon">🗑️</text>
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
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">确认回滚</text>
          <text class="modal-close" @click="showRollbackModal = false">×</text>
        </view>
        <view class="modal-body">
          <view class="rollback-warning">
            <text class="warning-icon">⚠️</text>
            <text class="warning-title">此操作不可撤销</text>
          </view>
          <view class="rollback-info">
            <text class="rollback-info-label">将回滚到：</text>
            <text class="rollback-info-date">{{ rollbackForm.nodeDate }}</text>
            <text class="rollback-info-decision">{{ rollbackForm.userDecision }}</text>
          </view>
          <view class="rollback-tip">
            <text class="tip-icon">💡</text>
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
  { key: 'timeline' as const, label: '时间轴', icon: '📅' },
  { key: 'context' as const, label: '梦境设定', icon: '⚙️' },
  { key: 'relationships' as const, label: '社会关系', icon: '👥' },
  { key: 'comments' as const, label: '评论', icon: '💬' }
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

const getStatusClass = (status: DaydreamStatus) => {
  const classMap: Record<DaydreamStatus, string> = {
    [DaydreamStatus.INACTIVE]: 'inactive',
    [DaydreamStatus.ACTIVE]: 'active',
    [DaydreamStatus.FINISHED]: 'finished',
    [DaydreamStatus.ARCHIVED]: 'archived'
  };
  return classMap[status] || '';
};

const formatDate = (dateStr: string) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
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

// 切换节点点赞
const toggleNodeLike = async (nodeId: string) => {
  if (likingNodes.value[nodeId]) return;
  likingNodes.value[nodeId] = true;
  try {
    const currentStatus = nodeLikeStatuses.value[nodeId] || { liked: false, likeCount: 0 };
    if (currentStatus.liked) {
      await unlikeNode(nodeId);
      nodeLikeStatuses.value[nodeId] = {
        liked: false,
        likeCount: Math.max(0, currentStatus.likeCount - 1)
      };
    } else {
      await likeNode(nodeId);
      nodeLikeStatuses.value[nodeId] = {
        liked: true,
        likeCount: currentStatus.likeCount + 1
      };
    }
  } catch (e) {
    console.error('节点点赞操作失败', e);
    uni.showToast({ title: '操作失败', icon: 'none' });
  } finally {
    likingNodes.value[nodeId] = false;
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

const loadDaydream = async () => {
  try {
    daydreamDetail.value = await getDaydreamDetailById(daydreamId.value);
    if (daydreamDetail.value?.currentBranchId) {
      currentBranchId.value = daydreamDetail.value.currentBranchId;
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

// 关注/取消关注用户
const handleFollowUser = async () => {
  const targetUserId = daydream.value?.userId;
  if (!targetUserId || following.value) {
    console.log('无法关注：targetUserId=', targetUserId, 'following=', following.value);
    return;
  }
  following.value = true;
  try {
    console.log('关注操作：isFollowing=', followStatus.value.isFollowing, 'targetUserId=', targetUserId);
    if (followStatus.value.isFollowing) {
      const result = await unfollowUser(targetUserId);
      console.log('取消关注成功，返回结果：', result);
      // 重新加载关注状态以获取最新数据
      await loadFollowStatus();
      uni.showToast({ title: '已取消关注TA', icon: 'success' });
    } else {
      const result = await followUser({ followingId: targetUserId });
      console.log('关注成功，返回结果：', result);
      // 重新加载关注状态以获取最新数据
      await loadFollowStatus();
      uni.showToast({ title: '关注TA成功', icon: 'success' });
    }
  } catch (e) {
    console.error('关注操作失败', e);
    uni.showToast({ title: e instanceof Error ? e.message : '操作失败', icon: 'none' });
  } finally {
    following.value = false;
  }
};

// 关注/取消关注梦境
const handleFollowDream = async () => {
  if (!daydreamId.value || dreamFollowing.value) {
    return;
  }
  dreamFollowing.value = true;
  try {
    if (dreamFollowStatus.value.isFollowing) {
      const result = await unfollowDream(daydreamId.value);
      console.log('取消追更成功，返回结果：', result);
      if (result) {
        dreamFollowStatus.value = result;
      }
      uni.showToast({ title: '已取消追更', icon: 'success' });
    } else {
      const result = await followDream(daydreamId.value);
      console.log('追更成功，返回结果：', result);
      if (result) {
        dreamFollowStatus.value = result;
      }
      uni.showToast({ title: '追更成功', icon: 'success' });
    }
  } catch (e) {
    console.error('追更操作失败', e);
    uni.showToast({ title: e instanceof Error ? e.message : '操作失败', icon: 'none' });
  } finally {
    dreamFollowing.value = false;
  }
};

// 跳转到用户资料页
const goToUserProfile = (userId: string) => {
  uni.navigateTo({ url: `/pages/user/profile?id=${userId}` });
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

const handleRollback = (node: TimelineNodeResponse) => {
  rollbackForm.value = {
    nodeId: node.id,
    nodeDate: node.nodeDate,
    userDecision: node.userDecision || ''
  };
  showRollbackModal.value = true;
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

const toggleReasoning = (nodeId: string) => {
  const index = expandedNodes.value.indexOf(nodeId);
  if (index > -1) {
    expandedNodes.value.splice(index, 1);
  } else {
    expandedNodes.value.push(nodeId);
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
    financialPower: { name: '财力', icon: '💰' },
    intelligence: { name: '智力', icon: '🧠' },
    physicalPower: { name: '体力', icon: '💪' },
    charisma: { name: '魅力', icon: '✨' },
    luck: { name: '运气', icon: '🍀' }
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
.daydream-detail-page {
  min-height: 100vh;
  background: #fbf9f1;
  display: flex;
  flex-direction: column;
}

/* 顶部导航栏 */
.nav-bar {
  position: sticky;
  top: 0;
  left: 0;
  right: 0;
  height: 88rpx;
  padding: 0 32rpx;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  z-index: 100;
  border-bottom: 1rpx solid #f0eee6;

  .nav-back {
    width: 60rpx;
    height: 60rpx;
    display: flex;
    align-items: center;
    justify-content: flex-start;

    .back-icon {
      font-size: 48rpx;
      font-weight: 300;
      color: #1b1c17;
      line-height: 1;
    }
  }

  .nav-title {
    font-size: 32rpx;
    font-weight: 600;
    color: #1b1c17;
  }

  .nav-action {
    width: 60rpx;
    height: 60rpx;
    display: flex;
    align-items: center;
    justify-content: flex-end;

    .action-icon {
      font-size: 40rpx;
      color: #1b1c17;
      line-height: 1;
      font-weight: bold;
    }
  }
}

.header-section {
  padding: 32rpx;
  background: #fff;
  border-bottom: 1rpx solid #f0eee6;
}

.daydream-header {
  display: flex;
  gap: 24rpx;
  margin-bottom: 32rpx;

  .daydream-cover {
    width: 200rpx;
    height: 200rpx;
    border-radius: 24rpx;
    overflow: hidden;
    flex-shrink: 0;

    image {
      width: 100%;
      height: 100%;
    }
  }

  .daydream-info {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 12rpx;

    .daydream-title {
      font-size: 36rpx;
      font-weight: 800;
      color: #1b1c17;
    }

    .daydream-desc {
      font-size: 26rpx;
      color: #564338;
      line-height: 1.6;
    }

    .progress-section {
      display: flex;
      align-items: center;
      gap: 16rpx;
      margin-top: 8rpx;

      .progress-bar {
        flex: 1;
        height: 12rpx;
        background: #f0eee6;
        border-radius: 6rpx;
        overflow: hidden;

        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #ff8c42 0%, #91f78e 100%);
          border-radius: 6rpx;
          transition: width 0.3s ease;
        }
      }

      .progress-text {
        font-size: 24rpx;
        color: #9b4500;
        font-weight: 600;
        min-width: 80rpx;
        text-align: right;
      }
    }

    .daydream-meta {
      display: flex;
      align-items: center;
      gap: 16rpx;
      margin-top: 4rpx;

      .meta-item {
        font-size: 24rpx;
        color: #9b8a7c;
      }

      .tag {
        padding: 4rpx 12rpx;
        border-radius: 16rpx;
        font-size: 22rpx;

        &.public {
          background: rgba(145, 247, 142, 0.2);
          color: #2d8a2a;
        }

        &.private {
          background: rgba(155, 69, 0, 0.1);
          color: #9b4500;
        }
      }
    }
  }

  /* 统计信息 */
  .stats-section {
    display: flex;
    justify-content: space-around;
    padding: 24rpx 0;
    margin-top: 24rpx;
    background: #fbf9f1;
    border-radius: 24rpx;

    .stat-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4rpx;

      &.stat-like {
        cursor: pointer;
      }

      .stat-icon {
        font-size: 32rpx;
        transition: transform 0.2s;

        &.liked {
          transform: scale(1.2);
        }
      }

      .stat-value {
        font-size: 28rpx;
        font-weight: 700;
        color: #1b1c17;
      }

      .stat-label {
        font-size: 22rpx;
        color: #9b8a7c;
      }
    }
  }

  /* 关注和打赏按钮区域 */
  .action-buttons-section {
    display: flex;
    gap: 16rpx;
    margin-top: 24rpx;

    .action-btn {
      flex: 1;
      padding: 24rpx 0;
      border-radius: 32rpx;
      font-size: 28rpx;
      font-weight: 600;
      border: none;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8rpx;
      transition: all 0.2s;

      &::after {
        border: none;
      }

      &:disabled {
        opacity: 0.5;
      }

      .btn-icon {
        font-size: 24rpx;
      }
    }

    .follow-btn {
      background: #f0eee6;
      color: #564338;

      &.following {
        background: linear-gradient(135deg, rgba(145, 247, 142, 0.2) 0%, rgba(255, 140, 66, 0.1) 100%);
        color: #2d8a2a;
        border: 2rpx solid #91f78e;
      }
    }

    .dream-follow-btn {
      background: #fff;
      color: #564338;
      border: 2rpx solid #f0eee6;

      &.following {
        background: linear-gradient(135deg, rgba(255, 140, 66, 0.15) 0%, rgba(145, 247, 142, 0.15) 100%);
        color: #9b4500;
        border: 2rpx solid #ff8c42;
      }
    }

    .reward-btn {
      background: linear-gradient(135deg, #ff8c42 0%, #91f78e 100%);
      color: #fff;
    }
  }

  /* 作者信息 */
  .author-section {
    display: flex;
    align-items: center;
    gap: 16rpx;
    padding: 20rpx;
    background: #fbf9f1;
    border-radius: 20rpx;
    margin-top: 24rpx;

    .author-avatar {
      width: 80rpx;
      height: 80rpx;
      border-radius: 50%;
      background: #e8e0d5;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;

      image {
        width: 100%;
        height: 100%;
      }

      .avatar-placeholder {
        font-size: 32rpx;
        color: #564338;
        font-weight: 600;
      }
    }

    .author-info {
      flex: 1;

      .author-name {
        font-size: 30rpx;
        color: #564338;
        font-weight: 600;
        display: block;
        line-height: 1.4;
      }

      .author-desc {
        font-size: 24rpx;
        color: #9b8a7c;
        display: block;
        line-height: 1.4;
      }
    }
  }

  /* 状态信息 */
  .status-section {
    margin-top: 24rpx;
    padding: 20rpx;
    background: #fbf9f1;
    border-radius: 20rpx;
    display: flex;
    flex-wrap: wrap;
    gap: 24rpx;

    .status-item {
      display: flex;
      align-items: center;
      gap: 12rpx;

      .status-label {
        font-size: 24rpx;
        color: #9b8a7c;
      }

      .status-value {
        font-size: 24rpx;
        color: #564338;
      }

      .status-badge {
        padding: 6rpx 16rpx;
        border-radius: 16rpx;
        font-size: 22rpx;
        font-weight: 600;

        &.inactive {
          background: rgba(155, 138, 124, 0.2);
          color: #9b8a7c;
        }

        &.active {
          background: rgba(145, 247, 142, 0.2);
          color: #2d8a2a;
        }

        &.finished {
          background: rgba(155, 69, 0, 0.15);
          color: #9b4500;
        }

        &.archived {
          background: rgba(86, 67, 56, 0.1);
          color: #564338;
        }
      }
    }
  }
}

/* 标签页导航 */
.tabs-nav {
  display: flex;
  background: #fff;
  border-bottom: 1rpx solid #f0eee6;
  padding: 0 16rpx;

  .tab-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 24rpx 16rpx;
    gap: 8rpx;
    position: relative;
    transition: all 0.3s ease;

    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 0;
      height: 4rpx;
      background: linear-gradient(90deg, #ff8c42 0%, #91f78e 100%);
      border-radius: 2rpx 2rpx 0 0;
      transition: width 0.3s ease;
    }

    &.active {
      &::after {
        width: 60rpx;
      }
    }

    .tab-icon {
      font-size: 32rpx;
    }

    .tab-text {
      font-size: 26rpx;
      font-weight: 600;
      color: #9b8a7c;

      .active & {
        color: #1b1c17;
      }
    }
  }
}

.content-scroll {
  flex: 1;
}

.tab-content {
  padding: 32rpx;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32rpx;

  .section-title {
    font-size: 32rpx;
    font-weight: 800;
    color: #1b1c17;
  }

  .header-actions {
    display: flex;
    gap: 16rpx;
  }

  .add-node-btn,
  .undo-btn {
    background: linear-gradient(135deg, #ff8c42 0%, #91f78e 100%);
    color: #fff;
    border: none;
    border-radius: 32rpx;
    padding: 12rpx 24rpx;
    font-size: 26rpx;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 8rpx;

    &:disabled {
      opacity: 0.5;
    }

    .btn-icon {
      font-size: 24rpx;
    }

    &::after {
      border: none;
    }
  }

  .undo-btn {
    background: #f0eee6;
    color: #564338;
  }
}

.empty-state {
  padding: 120rpx 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;

  .empty-icon {
    font-size: 120rpx;
  }

  .empty-text {
    font-size: 28rpx;
    color: #9b8a7c;
  }
}

/* 时间轴样式 */
.empty-timeline {
  padding: 120rpx 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;

  .empty-icon {
    font-size: 120rpx;
  }

  .empty-text {
    font-size: 32rpx;
    color: #564338;
    font-weight: 600;
  }

  .empty-subtext {
    font-size: 26rpx;
    color: #9b8a7c;
  }
}

.timeline {
  position: relative;
  padding-left: 40rpx;
}

.timeline-node {
  position: relative;
  padding-bottom: 48rpx;

  &.node-failed {
    .node-content {
      background: linear-gradient(135deg, rgba(255, 140, 66, 0.05) 0%, rgba(255, 140, 66, 0.08) 100%);
      border: 2rpx solid rgba(255, 140, 66, 0.3);
    }
  }

  .node-dot.processing {
    background: linear-gradient(135deg, #ffc107 0%, #ff9800 100%);
    animation: pulse 1s ease-in-out infinite;
  }

  .node-line {
    position: absolute;
    left: 14rpx;
    top: 48rpx;
    bottom: 0;
    width: 2rpx;
    background: #d4cfc2;

    &.line-failed {
      background: rgba(255, 140, 66, 0.4);
    }
  }

  .node-dot {
    position: absolute;
    left: 0;
    top: 0;
    width: 32rpx;
    height: 32rpx;
    border-radius: 50%;
    background: #d4cfc2;
    display: flex;
    align-items: center;
    justify-content: center;

    &.approved {
      background: #91f78e;
    }

    &.rejected {
      background: #ff8c42;
    }

    .dot-icon {
      font-size: 18rpx;
      color: #fff;
      font-weight: bold;
    }
  }

  .node-content {
    margin-left: 48rpx;
    background: #fff;
    border-radius: 24rpx;
    padding: 24rpx;
    box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04);

    .node-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16rpx;

      .node-header-left {
        display: flex;
        align-items: center;
        gap: 12rpx;
      }

      .node-date {
        font-size: 26rpx;
        font-weight: 700;
        color: #1b1c17;
      }

      .failed-tag {
        padding: 4rpx 12rpx;
        background: rgba(255, 140, 66, 0.2);
        color: #d46a1a;
        font-size: 20rpx;
        font-weight: 600;
        border-radius: 12rpx;
      }

      .processing-tag {
        padding: 4rpx 12rpx;
        background: rgba(255, 193, 7, 0.2);
        color: #f57c00;
        font-size: 20rpx;
        font-weight: 600;
        border-radius: 12rpx;
        display: inline-flex;
        align-items: center;
        gap: 6rpx;

        .processing-dot {
          width: 10rpx;
          height: 10rpx;
          border-radius: 50%;
          background: #ffc107;
          animation: blink 1s ease-in-out infinite;
        }
      }

      .node-actions {
        display: flex;
        align-items: center;
        gap: 16rpx;

        .node-sequence {
          font-size: 22rpx;
          color: #9b8a7c;
        }

        .rejudge-btn {
          font-size: 20rpx;
          padding: 4rpx 12rpx;
          background: #f0eee6;
          color: #564338;
          border: none;
          border-radius: 16rpx;

          &::after {
            border: none;
          }
        }
      }
    }

    .node-decision {
      margin-bottom: 12rpx;

      .decision-label {
        font-size: 24rpx;
        color: #9b4500;
        font-weight: 600;
      }

      .decision-text {
        font-size: 28rpx;
        color: #1b1c17;
        line-height: 1.6;
      }
    }

    .node-summary {
      font-size: 26rpx;
      color: #564338;
      line-height: 1.6;
      margin-bottom: 16rpx;
    }

    .ai-feedback {
      margin-top: 16rpx;
      padding: 20rpx;
      background: linear-gradient(135deg, rgba(255, 140, 66, 0.05) 0%, rgba(145, 247, 142, 0.05) 100%);
      border-radius: 20rpx;

      .ai-header {
        display: flex;
        align-items: center;
        gap: 12rpx;
        margin-bottom: 12rpx;

        .ai-icon {
          font-size: 32rpx;
        }

        .ai-title {
          font-size: 26rpx;
          font-weight: 700;
          color: #1b1c17;
        }

        .ai-result {
          margin-left: auto;
          padding: 4rpx 12rpx;
          border-radius: 16rpx;
          font-size: 22rpx;
          font-weight: 600;

          &.approved {
            background: rgba(145, 247, 142, 0.3);
            color: #2d8a2a;
          }

          &.rejected {
            background: rgba(255, 140, 66, 0.3);
            color: #d46a1a;
          }
        }
      }

      .ai-content {
        font-size: 26rpx;
        color: #564338;
        line-height: 1.6;
      }

      .ai-reasoning {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8rpx;
        margin-top: 12rpx;
        padding-top: 12rpx;
        border-top: 1rpx solid #f0eee6;

        .reasoning-toggle {
          font-size: 24rpx;
          color: #9b4500;
        }

        .reasoning-arrow {
          font-size: 20rpx;
          color: #9b4500;
        }
      }

      .reasoning-content {
        margin-top: 12rpx;
        padding: 16rpx;
        background: #fbf9f1;
        border-radius: 16rpx;
        font-size: 24rpx;
        color: #564338;
        line-height: 1.6;
      }
    }

    .attribute-snapshot {
      margin-top: 16rpx;
      padding-top: 16rpx;
      border-top: 1rpx solid #f0eee6;

      .snapshot-label {
        font-size: 24rpx;
        color: #9b8a7c;
        margin-bottom: 12rpx;
        display: block;
      }

      .snapshot-grid {
        display: flex;
        flex-wrap: wrap;
        gap: 16rpx;

        .snapshot-item {
          font-size: 24rpx;
          color: #564338;
          padding: 8rpx 16rpx;
          background: #fbf9f1;
          border-radius: 16rpx;
        }
      }
    }

    .node-actions-bottom {
      margin-top: 16rpx;
      padding-top: 16rpx;
      border-top: 1rpx solid #f0eee6;
      display: flex;
      justify-content: flex-end;

      .node-like-btn {
        display: flex;
        align-items: center;
        gap: 8rpx;
        padding: 8rpx 16rpx;
        background: #fbf9f1;
        border-radius: 20rpx;
        transition: all 0.2s;

        &.liked {
          background: rgba(255, 140, 66, 0.1);
        }

        .like-icon {
          font-size: 24rpx;
        }

        .like-count {
          font-size: 22rpx;
          color: #564338;
          font-weight: 500;
        }
      }
    }
  }
}

/* 梦境上下文样式 */
.context-section,
.relationships-section {
  .section-header {
    margin-bottom: 24rpx;
  }
}

.context-content {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.context-card {
  background: #fff;
  border-radius: 24rpx;
  padding: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04);

  .card-header {
    display: flex;
    align-items: center;
    gap: 12rpx;
    margin-bottom: 16rpx;

    .card-icon {
      font-size: 36rpx;
    }

    .card-title {
      font-size: 28rpx;
      font-weight: 700;
      color: #1b1c17;
    }
  }

  .card-body {
    padding-left: 48rpx;

    .context-name {
      font-size: 30rpx;
      font-weight: 600;
      color: #1b1c17;
      display: block;
      margin-bottom: 8rpx;
    }

    .context-desc {
      font-size: 24rpx;
      color: #9b8a7c;
      display: block;
    }

    .context-value {
      font-size: 36rpx;
      font-weight: 700;
      color: #9b4500;
    }

    .context-location {
      font-size: 28rpx;
      color: #564338;
      line-height: 1.6;
    }
  }
}

.attribute-tip {
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 16rpx 20rpx;
  background: rgba(145, 247, 142, 0.15);
  border-radius: 16rpx;
  margin-bottom: 24rpx;

  .tip-icon {
    font-size: 28rpx;
  }

  .tip-text {
    font-size: 24rpx;
    color: #2d8a2a;
    flex: 1;
  }
}

.attribute-section {
  margin-top: 32rpx;
  padding-top: 32rpx;
  border-top: 1rpx solid #f0eee6;

  .attribute-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 12rpx;

    .attribute-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8rpx;
      padding: 16rpx 8rpx;
      background: #fff;
      border-radius: 20rpx;
      box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.04);

      .attr-icon {
        font-size: 32rpx;
      }

      .attr-label {
        font-size: 22rpx;
        color: #564338;
      }

      .attr-value {
        font-size: 26rpx;
        font-weight: 700;
        color: #9b4500;
      }
    }
  }
}

/* 社会关系样式 */
.relationships-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.relationship-card {
  background: #fff;
  border-radius: 24rpx;
  padding: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04);

  .rel-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16rpx;

    .rel-name-section {
      display: flex;
      align-items: center;
      gap: 16rpx;

      .rel-avatar {
        width: 80rpx;
        height: 80rpx;
        border-radius: 50%;
        background: linear-gradient(135deg, #ff8c42 0%, #91f78e 100%);
        color: #fff;
        font-size: 32rpx;
        font-weight: 700;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .rel-info {
        display: flex;
        flex-direction: column;
        gap: 4rpx;

        .rel-name {
          font-size: 30rpx;
          font-weight: 700;
          color: #1b1c17;
        }

        .rel-type {
          font-size: 24rpx;
          color: #9b8a7c;
          background: rgba(155, 138, 124, 0.1);
          padding: 4rpx 12rpx;
          border-radius: 12rpx;
          align-self: flex-start;
        }
      }
    }

    .rel-intimacy {
      display: flex;
      gap: 4rpx;

      .star {
        font-size: 28rpx;
        color: #d4cfc2;

        &.active {
          color: #ffc107;
        }
      }
    }
  }

  .rel-body {
    padding-left: 96rpx;
    display: flex;
    flex-direction: column;
    gap: 8rpx;

    .rel-desc {
      font-size: 26rpx;
      color: #564338;
      line-height: 1.5;
    }

    .rel-notes {
      font-size: 24rpx;
      color: #9b8a7c;
      line-height: 1.5;
    }
  }
}

.bottom-space {
  height: 40rpx;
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
    color: #91f78e;
  }

  &.negative {
    color: #ff8c42;
  }
}

@keyframes floatUp {
  0% {
    opacity: 1;
    transform: translateY(0);
  }
  100% {
    opacity: 0;
    transform: translateY(-100rpx);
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
  gap: 32rpx;
  padding: 64rpx 48rpx;
  background: #fff;
  border-radius: 32rpx;
  width: 560rpx;

  .ai-judging-icon {
    font-size: 120rpx;
    animation: pulse 1s ease-in-out infinite;
  }

  .ai-judging-title {
    font-size: 32rpx;
    font-weight: 700;
    color: #1b1c17;
  }

  .ai-judging-steps {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 24rpx;

    .step-item {
      display: flex;
      align-items: center;
      gap: 16rpx;
      opacity: 0.3;
      transition: all 0.3s ease;

      &.active {
        opacity: 1;
      }

      &.done {
        opacity: 1;

        .step-dot {
          background: #91f78e;
        }

        .step-text {
          color: #2d8a2a;
        }
      }

      .step-dot {
        width: 16rpx;
        height: 16rpx;
        border-radius: 50%;
        background: #d4cfc2;
        flex-shrink: 0;
        transition: all 0.3s ease;
      }

      &.active .step-dot {
        background: linear-gradient(135deg, #ff8c42 0%, #91f78e 100%);
        transform: scale(1.3);
        box-shadow: 0 0 20rpx rgba(255, 140, 66, 0.5);
      }

      .step-text {
        font-size: 26rpx;
        color: #564338;
        transition: all 0.3s ease;
      }

      &.active .step-text {
        color: #9b4500;
        font-weight: 600;
      }
    }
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
  gap: 32rpx;
  padding: 64rpx 48rpx;
  background: #fff;
  border-radius: 32rpx;
  width: 560rpx;

  .ai-result-icon {
    width: 160rpx;
    height: 160rpx;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 80rpx;
    animation: bounceIn 0.5s ease;

    &.approved {
      background: rgba(145, 247, 142, 0.2);
    }

    &.rejected {
      background: rgba(255, 140, 66, 0.2);
    }
  }

  .ai-result-title {
    font-size: 40rpx;
    font-weight: 800;

    &.approved {
      color: #2d8a2a;
    }

    &.rejected {
      color: #d46a1a;
    }
  }

  .ai-result-feedback {
    font-size: 28rpx;
    color: #564338;
    line-height: 1.6;
    text-align: center;
    max-height: 300rpx;
    overflow-y: auto;
  }

  .ai-result-confirm {
    margin-top: 32rpx;
    width: 100%;
    padding: 28rpx 0;
    background: linear-gradient(135deg, #ff8c42 0%, #91f78e 100%);
    color: #fff;
    border: none;
    border-radius: 32rpx;
    font-size: 32rpx;
    font-weight: 700;

    &::after {
      border: none;
    }
  }
}

@keyframes bounceIn {
  0% {
    transform: scale(0);
    opacity: 0;
  }
  50% {
    transform: scale(1.2);
  }
  100% {
    transform: scale(1);
    opacity: 1;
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

@keyframes blink {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.3;
  }
}

/* 决策弹窗样式 */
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
  z-index: 999;
}

.decision-modal,
.modal-container {
  width: 600rpx;
  max-height: 80vh;
  background: #fff;
  border-radius: 32rpx;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.2);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 32rpx;
  border-bottom: 1rpx solid #f0eee6;
  flex-shrink: 0;
  background: linear-gradient(135deg, #fbf9f1 0%, #fff 100%);

  .modal-title {
    font-size: 32rpx;
    font-weight: 700;
    color: #1b1c17;
  }

  .modal-close {
    font-size: 48rpx;
    color: #9b8a7c;
    line-height: 1;
  }
}

.modal-body {
  padding: 32rpx;
  flex: 1;
  overflow-y: auto;
  position: relative;
  z-index: 1;
}

.modal-content-scroll {
  flex: 1;
  overflow-y: auto;
}

.modal-content {
  padding: 32rpx;

  .template-section {
    margin-bottom: 24rpx;

    .section-label {
      display: block;
      font-size: 24rpx;
      color: #9b8a7c;
      margin-bottom: 16rpx;
    }

    .template-list {
      display: flex;
      white-space: nowrap;

      .template-item {
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        padding: 16rpx 24rpx;
        background: #fbf9f1;
        border-radius: 16rpx;
        margin-right: 16rpx;
        transition: all 0.2s;

        &.active {
          background: linear-gradient(135deg, rgba(255, 140, 66, 0.1) 0%, rgba(145, 247, 142, 0.1) 100%);
          border: 2rpx solid #ff8c42;
        }

        .template-icon {
          font-size: 40rpx;
          margin-bottom: 8rpx;
        }

        .template-name {
          font-size: 22rpx;
          color: #564338;
        }
      }
    }
  }

  .input-group {
    margin-bottom: 24rpx;

    .input-label {
      display: block;
      font-size: 28rpx;
      font-weight: 600;
      color: #1b1c17;
      margin-bottom: 12rpx;
    }

    .decision-input {
      width: 100%;
      min-height: 200rpx;
      padding: 20rpx;
      background: #fbf9f1;
      border-radius: 20rpx;
      font-size: 28rpx;
      line-height: 1.6;
      color: #1b1c17;
      box-sizing: border-box;
    }

    .picker-input {
      padding: 20rpx;
      background: #fbf9f1;
      border-radius: 20rpx;
      font-size: 28rpx;
      color: #1b1c17;
    }

    .date-hint {
      display: block;
      font-size: 22rpx;
      color: #9b8a7c;
      margin-top: 8rpx;
    }
  }
}

.modal-footer {
  display: flex;
  gap: 16rpx;
  padding: 24rpx 32rpx;
  border-top: 1rpx solid #f0eee6;
  flex-shrink: 0;

  .cancel-btn {
    flex: 1;
    padding: 28rpx 0;
    background: #f0eee6;
    color: #564338;
    border: none;
    border-radius: 32rpx;
    font-size: 28rpx;
    font-weight: 600;

    &::after {
      border: none;
    }
  }

  .confirm-btn {
    flex: 1;
    padding: 28rpx 0;
    background: linear-gradient(135deg, #ff8c42 0%, #91f78e 100%);
    color: #fff;
    border: none;
    border-radius: 32rpx;
    font-size: 28rpx;
    font-weight: 600;

    &:disabled {
      opacity: 0.6;
    }

    &::after {
      border: none;
    }
  }
}

/* 操作菜单样式 */
.action-sheet-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.2s ease-out;
}

.action-sheet {
  width: 100%;
  background: #f2f2f6;
  border-radius: 24rpx 24rpx 0 0;
  overflow: hidden;
  animation: slideUp 0.3s ease-out;

  .action-sheet-header {
    background: #fff;
    padding: 32rpx;
    text-align: center;
    border-bottom: 1rpx solid #e5e5ea;

    .action-sheet-title {
      font-size: 28rpx;
      color: #8e8e93;
      line-height: 1.4;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
  }

  .action-sheet-body {
    background: #fff;
    margin-top: 16rpx;

    .action-item {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 16rpx;
      padding: 32rpx;
      border-bottom: 1rpx solid #e5e5ea;
      background: #fff;
      transition: background 0.15s;

      &:active {
        background: #f2f2f7;
      }

      &.delete {
        .action-text {
          color: #ff3b30;
        }
      }

      .action-icon {
        font-size: 36rpx;
      }

      .action-text {
        font-size: 32rpx;
        color: #007aff;
        font-weight: 400;
      }
    }
  }

  .action-sheet-cancel {
    margin-top: 16rpx;
    background: #fff;
    padding: 32rpx;
    text-align: center;

    .cancel-text {
      font-size: 32rpx;
      color: #007aff;
      font-weight: 600;
    }

    &:active {
      background: #f2f2f7;
    }
  }
}

@keyframes slideUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

/* 分支选择器样式 */
.branch-selector {
  margin-bottom: 24rpx;

  .branch-scroll {
    white-space: nowrap;

    .branch-item {
      display: inline-block;
      padding: 16rpx 32rpx;
      background: #f0eee6;
      border-radius: 40rpx;
      font-size: 26rpx;
      color: #564338;
      margin-right: 16rpx;
      display: inline-flex;
      align-items: center;
      gap: 8rpx;

      &.active {
        background: #9b4500;
        color: #fff;

        .branch-tag {
          background: rgba(255, 255, 255, 0.2);
          color: #fff;
        }
      }

      .branch-tag {
        padding: 2rpx 10rpx;
        background: rgba(155, 69, 0, 0.1);
        color: #9b4500;
        font-size: 20rpx;
        border-radius: 12rpx;
      }
    }
  }
}

/* 节点操作按钮样式 */
.node-action-buttons {
  display: flex;
  gap: 8rpx;

  .rejudge-btn,
  .branch-btn {
    padding: 8rpx 16rpx;
    background: rgba(155, 69, 0, 0.1);
    color: #9b4500;
    border: none;
    border-radius: 16rpx;
    font-size: 22rpx;
    font-weight: 500;

    &::after {
      border: none;
    }
  }

  .branch-btn {
    background: rgba(255, 140, 66, 0.15);
    color: #d46a1a;
  }
}

/* 创建分支弹窗样式 */
.rollback-warning {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
  padding: 32rpx 24rpx;
  margin-bottom: 24rpx;

  .warning-icon {
    font-size: 64rpx;
  }

  .warning-title {
    font-size: 32rpx;
    font-weight: 800;
    color: #ff3b30;
  }
}

.rollback-info {
  padding: 24rpx;
  background: linear-gradient(135deg, rgba(255, 59, 48, 0.08) 0%, rgba(255, 140, 66, 0.08) 100%);
  border: 2rpx solid rgba(255, 59, 48, 0.2);
  border-radius: 20rpx;
  margin-bottom: 24rpx;
  display: flex;
  flex-direction: column;
  gap: 12rpx;

  .rollback-info-label {
    font-size: 26rpx;
    color: #ff3b30;
    font-weight: 600;
  }

  .rollback-info-date {
    font-size: 32rpx;
    font-weight: 800;
    color: #1b1c17;
  }

  .rollback-info-decision {
    font-size: 28rpx;
    color: #564338;
    line-height: 1.6;
    font-weight: 500;
    background: rgba(255, 255, 255, 0.8);
    padding: 16rpx;
    border-radius: 12rpx;
  }
}

.rollback-tip {
  display: flex;
  align-items: flex-start;
  gap: 16rpx;
  padding: 20rpx 24rpx;
  background: linear-gradient(135deg, rgba(255, 59, 48, 0.1) 0%, rgba(255, 140, 66, 0.08) 100%);
  border: 2rpx solid rgba(255, 59, 48, 0.2);
  border-radius: 20rpx;
  margin-top: 24rpx;

  .tip-icon {
    font-size: 36rpx;
    flex-shrink: 0;
  }

  .tip-text {
    flex: 1;
    font-size: 26rpx;
    color: #ff3b30;
    line-height: 1.6;
    font-weight: 500;
  }
}

.modal-btn.confirm.danger {
  background: linear-gradient(135deg, #ff3b30 0%, #ff8c42 100%);
  color: #fff;
}

/* 输入框样式增强 */
.input-group {
  margin-bottom: 24rpx;

  .input-label {
    display: block;
    font-size: 28rpx;
    color: #1b1c17;
    font-weight: 700;
    margin-bottom: 16rpx;
  }

  .text-input-wrapper {
    width: 100%;
    background: #fff;
    border-radius: 20rpx;
    box-sizing: border-box;
    overflow: hidden;
    border: 2rpx solid #d4cfc2;
  }

  .text-input {
    width: 100%;
    padding: 24rpx;
    font-size: 28rpx;
    color: #1b1c17;
    line-height: 1.5;
    min-height: 80rpx;
    box-sizing: border-box;
  }

  .text-placeholder {
    color: #9b8a7c;
  }
}

/* 编辑页面弹窗样式 */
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
  z-index: 999;
  padding: 32rpx;
}

.modal-content {
  width: 100%;
  max-width: 600rpx;
  background: #fff;
  border-radius: 24rpx;
  overflow: hidden;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 32rpx;
  border-bottom: 1rpx solid #f0eee6;

  .modal-title {
    font-size: 32rpx;
    font-weight: 600;
    color: #1b1c17;
  }

  .modal-close {
    font-size: 48rpx;
    color: #9b8a7c;
    line-height: 1;
  }
}

.modal-body {
  padding: 32rpx;
  max-height: 70vh;
  overflow-y: auto;
}

.modal-footer {
  display: flex;
  gap: 16rpx;
  padding: 24rpx 32rpx;
  border-top: 1rpx solid #f0eee6;

  .modal-btn {
    flex: 1;
    padding: 24rpx;
    border-radius: 16rpx;
    font-size: 28rpx;
    border: none;

    &.cancel {
      background: #f5f5f5;
      color: #666;
    }

    &.confirm {
      background: linear-gradient(135deg, #ff8c42 0%, #91f78e 100%);
      color: #fff;
    }

    &::after {
      border: none;
    }
  }
}

.form-item {
  margin-bottom: 32rpx;

  .form-label {
    display: block;
    font-size: 28rpx;
    color: #1b1c17;
    margin-bottom: 12rpx;
    font-weight: 500;
  }

  .form-input-wrapper {
    width: 100%;
    background: #fbf9f1;
    border-radius: 16rpx;
    box-sizing: border-box;
    overflow: hidden;
  }

  .form-input {
    width: 100%;
    padding: 24rpx;
    font-size: 28rpx;
    color: #1b1c17;
    line-height: 1.5;
    min-height: 80rpx;
    box-sizing: border-box;
  }

  .form-placeholder {
    color: #9b8a7c;
  }
}
</style>
