<template>
  <view class="ticket-list-page">
    <header class="top-nav">
      <view class="nav-left">
        <button class="nav-button" @click="goBack">
          <text class="material-icon">arrow_back_ios</text>
        </button>
      </view>
      <view class="nav-center">
        <h1 class="nav-title">我的工单</h1>
      </view>
      <view class="nav-right"></view>
    </header>

    <main class="main-content">
      <view v-if="loading" class="loading-container">
        <text class="loading-text">加载中...</text>
      </view>

      <view v-else-if="tickets.length === 0" class="empty-container">
        <text class="material-icon empty-icon">inbox</text>
        <text class="empty-text">暂无工单</text>
      </view>

      <view v-else class="ticket-list">
        <view
          v-for="ticket in tickets"
          :key="ticket.id"
          class="ticket-item"
          @click="viewTicketDetail(ticket)"
        >
          <view class="ticket-header">
            <text class="ticket-title">{{ ticket.title }}</text>
            <view class="ticket-status" :class="getStatusClass(ticket.status)">
              {{ getStatusLabel(ticket.status) }}
            </view>
          </view>
          <text class="ticket-content">{{ ticket.content }}</text>
          <view class="ticket-footer">
            <text class="ticket-time">{{ formatDateTime(ticket.createdAt) }}</text>
            <view class="ticket-meta">
              <text v-if="ticket.replyCount > 0" class="ticket-replies">
                {{ ticket.replyCount }} 条回复
              </text>
              <text class="ticket-category">{{ getCategoryLabel(ticket.category) }}</text>
            </view>
          </view>
        </view>
      </view>
    </main>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { getMyTickets } from '@/api/customerService';
import type { Ticket } from '@/types';

const loading = ref(false);
const tickets = ref<Ticket[]>([]);

const goBack = () => {
  uni.navigateBack();
};

const viewTicketDetail = (ticket: Ticket) => {
  uni.navigateTo({ url: `/pages/customer-service/ticket-detail?id=${ticket.id}` });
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

const loadData = async () => {
  loading.value = true;
  try {
    const res = await getMyTickets();
    tickets.value = res || [];
  } catch (e) {
    console.error('加载工单列表失败:', e);
    uni.showToast({ title: '加载失败', icon: 'none' });
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  loadData();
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

.ticket-list-page {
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
  width: 100%;
  box-sizing: border-box;
}

.loading-container,
.empty-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-top: 200rpx;
  gap: 24rpx;
}

.loading-text {
  font-size: 28rpx;
  color: #8E8E93;
}

.empty-icon {
  font-size: 120rpx;
  color: #C7C7CC;
}

.empty-text {
  font-size: 28rpx;
  color: #8E8E93;
}

.ticket-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.ticket-item {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 32rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);
  transition: transform 0.2s;

  &:active {
    transform: scale(0.98);
  }
}

.ticket-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 16rpx;
  gap: 16rpx;
}

.ticket-title {
  flex: 1;
  font-size: 32rpx;
  font-weight: 600;
  color: #1a1c1f;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ticket-status {
  flex-shrink: 0;
  font-size: 22rpx;
  font-weight: 500;
  padding: 6rpx 16rpx;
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

.ticket-content {
  font-size: 28rpx;
  color: #414755;
  line-height: 1.6;
  margin-bottom: 20rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.ticket-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.ticket-time {
  font-size: 24rpx;
  color: #8E8E93;
}

.ticket-meta {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.ticket-replies {
  font-size: 24rpx;
  color: #007AFF;
}

.ticket-category {
  font-size: 22rpx;
  color: #8E8E93;
  background: #F2F2F7;
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
}
</style>
