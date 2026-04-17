<template>
  <view class="ticket-detail-page">
    <header class="top-nav">
      <view class="nav-left">
        <button class="nav-button" @click="goBack">
          <text class="material-icon">arrow_back_ios</text>
        </button>
      </view>
      <view class="nav-center">
        <h1 class="nav-title">工单详情</h1>
      </view>
      <view class="nav-right"></view>
    </header>

    <main class="main-content" v-if="ticket">
      <view class="ticket-card">
        <view class="ticket-header">
          <text class="ticket-title">{{ ticket.title }}</text>
          <view class="ticket-status" :class="getStatusClass(ticket.status)">
            {{ getStatusLabel(ticket.status) }}
          </view>
        </view>

        <view class="ticket-meta-row">
          <view class="ticket-meta-item">
            <text class="material-icon meta-icon">label</text>
            <text class="meta-text">{{ getCategoryLabel(ticket.category) }}</text>
          </view>
          <view class="ticket-meta-item">
            <text class="material-icon meta-icon">schedule</text>
            <text class="meta-text">{{ formatDateTime(ticket.createdAt) }}</text>
          </view>
        </view>

        <view class="ticket-content-section">
          <text class="section-title">问题描述</text>
          <text class="ticket-content">{{ ticket.content }}</text>
        </view>

        <view v-if="ticket.assignedAdminName" class="ticket-assigned">
          <text class="material-icon assigned-icon">support_agent</text>
          <text class="assigned-text">处理人：{{ ticket.assignedAdminName }}</text>
        </view>
      </view>

      <view class="replies-section">
        <view class="section-header">
          <text class="material-icon section-icon">chat</text>
          <text class="section-title">回复记录</text>
        </view>

        <view v-if="repliesLoading" class="replies-loading">
          <text>加载回复中...</text>
        </view>

        <view v-else-if="replies.length === 0" class="replies-empty">
          <text class="material-icon empty-icon">inbox</text>
          <text class="empty-text">暂无回复</text>
        </view>

        <view v-else class="replies-list">
          <view
            v-for="reply in replies"
            :key="reply.id"
            class="reply-item"
            :class="{ 'reply-admin': reply.isAdmin }"
          >
            <view class="reply-header">
              <view class="reply-avatar" :class="{ 'avatar-admin': reply.isAdmin }">
                <text class="material-icon avatar-icon">
                  {{ reply.isAdmin ? 'support_agent' : 'person' }}
                </text>
              </view>
              <view class="reply-info">
                <text class="replyer-name">{{ reply.replyerName }}</text>
                <text class="reply-time">{{ formatDateTime(reply.createdAt) }}</text>
              </view>
              <view v-if="reply.isAdmin" class="reply-badge">管理员</view>
            </view>
            <view class="reply-content">
              <text>{{ reply.content }}</text>
            </view>
          </view>
        </view>
      </view>
    </main>

    <view v-else class="loading-container">
      <text class="loading-text">加载中...</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { getTicketDetail, getTicketReplies } from '@/api/customerService';
import type { Ticket, TicketReply } from '@/types';

const loading = ref(false);
const repliesLoading = ref(false);
const ticket = ref<Ticket | null>(null);
const replies = ref<TicketReply[]>([]);

const goBack = () => {
  uni.navigateBack();
};

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    'PENDING': '待处理',
    'PROCESSING': '处理中',
    'RESOLVED': '已解决',
    'CLOSED': '已关闭'
  };
  return map[status] || status;
};

const getStatusClass = (status: string) => {
  const map: Record<string, string> = {
    'PENDING': 'status-pending',
    'PROCESSING': 'status-processing',
    'RESOLVED': 'status-resolved',
    'CLOSED': 'status-closed'
  };
  return map[status] || '';
};

const getCategoryLabel = (category?: string) => {
  const map: Record<string, string> = {
    'ACCOUNT': '账号问题',
    'PAYMENT': '支付问题',
    'CONTENT': '内容问题',
    'TECHNICAL': '技术问题',
    'SUGGESTION': '建议反馈',
    'OTHER': '其他'
  };
  return category ? (map[category] || category) : '其他';
};

const formatDateTime = (dateStr: string) => {
  const date = new Date(dateStr);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hour}:${minute}`;
};

const loadTicketDetail = async (ticketId: number) => {
  loading.value = true;
  try {
    const res = await getTicketDetail(ticketId);
    ticket.value = res || null;
  } catch (e) {
    console.error('加载工单详情失败:', e);
    uni.showToast({ title: '加载失败', icon: 'none' });
  } finally {
    loading.value = false;
  }
};

const loadReplies = async (ticketId: number) => {
  repliesLoading.value = true;
  try {
    const res = await getTicketReplies(ticketId);
    replies.value = res || [];
  } catch (e) {
    console.error('加载回复失败:', e);
  } finally {
    repliesLoading.value = false;
  }
};

onMounted(() => {
  const pages = getCurrentPages();
  const currentPage = pages[pages.length - 1];
  const options = currentPage.options as { id?: string };

  if (options.id) {
    const ticketId = parseInt(options.id, 10);
    loadTicketDetail(ticketId);
    loadReplies(ticketId);
  } else {
    uni.showToast({ title: '参数错误', icon: 'none' });
    setTimeout(() => {
      uni.navigateBack();
    }, 1500);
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

.ticket-detail-page {
  min-height: 100vh;
  background-color: #F2F2F7;
  padding-bottom: 80px;
}

.top-nav {
  position: fixed;
  top: 0;
  width: 100%;
  z-index: 50;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(30rpx);
  -webkit-backdrop-filter: blur(30rpx);
  border-bottom: 1px solid rgba(44, 44, 46, 0.15);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32rpx;
  height: 128rpx;
  box-sizing: border-box;
}

.nav-left,
.nav-right {
  width: 80rpx;
  display: flex;
  align-items: center;
}

.nav-right {
  justify-content: flex-end;
}

.nav-center {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
}

.nav-button {
  color: #007AFF;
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
}

.main-content {
  padding-top: 192rpx;
  padding-bottom: 160rpx;
  padding-left: 32rpx;
  padding-right: 32rpx;
  max-width: 750rpx;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  width: 100%;
  box-sizing: border-box;
}

.loading-container {
  display: flex;
  align-items: center;
  justify-content: center;
  padding-top: 200rpx;
}

.loading-text {
  font-size: 28rpx;
  color: #8E8E93;
}

.ticket-card {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 32rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);
}

.ticket-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 24rpx;
  gap: 16rpx;
}

.ticket-title {
  flex: 1;
  font-size: 36rpx;
  font-weight: 600;
  color: #1a1c1f;
  line-height: 1.4;
}

.ticket-status {
  flex-shrink: 0;
  font-size: 24rpx;
  font-weight: 500;
  padding: 8rpx 20rpx;
  border-radius: 9999px;

  &.status-pending {
    background: #FFE5E5;
    color: #FF3B30;
  }

  &.status-processing {
    background: #FFF4E5;
    color: #FF9500;
  }

  &.status-resolved {
    background: #E5FFE5;
    color: #34C759;
  }

  &.status-closed {
    background: #F2F2F7;
    color: #8E8E93;
  }
}

.ticket-meta-row {
  display: flex;
  align-items: center;
  gap: 32rpx;
  margin-bottom: 24rpx;
  padding-bottom: 24rpx;
  border-bottom: 1px solid rgba(193, 198, 215, 0.2);
}

.ticket-meta-item {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.meta-icon {
  font-size: 32rpx;
  color: #8E8E93;
}

.meta-text {
  font-size: 26rpx;
  color: #8E8E93;
}

.ticket-content-section {
  margin-bottom: 24rpx;
}

.section-title {
  display: block;
  font-size: 28rpx;
  font-weight: 500;
  color: #414755;
  margin-bottom: 16rpx;
}

.ticket-content {
  font-size: 30rpx;
  color: #1a1c1f;
  line-height: 1.8;
}

.ticket-assigned {
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 20rpx 24rpx;
  background: #F2F2F7;
  border-radius: 16rpx;
}

.assigned-icon {
  font-size: 36rpx;
  color: #007AFF;
}

.assigned-text {
  font-size: 28rpx;
  color: #414755;
}

.replies-section {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 32rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);
}

.section-header {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 32rpx;
}

.section-icon {
  font-size: 40rpx;
  color: #007AFF;
}

.replies-loading,
.replies-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60rpx 0;
  gap: 20rpx;
  color: #8E8E93;
  font-size: 28rpx;
}

.empty-icon {
  font-size: 80rpx;
  color: #C7C7CC;
}

.replies-list {
  display: flex;
  flex-direction: column;
  gap: 32rpx;
}

.reply-item {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  padding-bottom: 32rpx;
  border-bottom: 1px solid rgba(193, 198, 215, 0.15);

  &:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }
}

.reply-header {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.reply-avatar {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  background: #F2F2F7;
  display: flex;
  align-items: center;
  justify-content: center;

  &.avatar-admin {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  }

  .avatar-icon {
    font-size: 36rpx;
    color: #8E8E93;

    .avatar-admin & {
      color: #ffffff;
    }
  }
}

.reply-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.replyer-name {
  font-size: 28rpx;
  font-weight: 500;
  color: #1a1c1f;
}

.reply-time {
  font-size: 24rpx;
  color: #8E8E93;
}

.reply-badge {
  font-size: 20rpx;
  font-weight: 500;
  color: #ffffff;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
}

.reply-content {
  padding-left: 88rpx;
  font-size: 30rpx;
  color: #414755;
  line-height: 1.8;
}
</style>
