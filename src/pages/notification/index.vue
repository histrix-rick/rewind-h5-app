<template>
  <view class="notification-page">
    <!-- 顶部导航栏 -->
    <view class="nav-bar">
      <view class="nav-back" @click="goBack">
        <text class="back-icon">‹</text>
      </view>
      <view class="nav-title">消息通知</view>
      <view class="nav-action" @click="showActionMenu">
        <text class="action-icon">⋯</text>
      </view>
    </view>

    <scroll-view class="scroll-content" scroll-y @scrolltolower="loadMore">
      <!-- 空状态 -->
      <view v-if="notifications.length === 0 && !loading" class="empty-state">
        <text class="empty-icon">🔔</text>
        <text class="empty-text">暂无通知</text>
      </view>

      <!-- 通知列表 -->
      <view v-else class="notification-list">
        <view
          v-for="item in notifications"
          :key="item.id"
          class="notification-item"
          :class="{ unread: !item.isRead }"
          @click="handleNotificationClick(item)"
        >
          <view class="notification-icon">
            <text>{{ getNotificationIcon(item.type) }}</text>
          </view>
          <view class="notification-content">
            <view class="notification-header">
              <text class="notification-title">{{ item.title }}</text>
              <text class="notification-time">{{ formatTime(item.createdAt) }}</text>
            </view>
            <text class="notification-desc" v-if="item.content">{{ item.content }}</text>
          </view>
          <view v-if="!item.isRead" class="unread-dot"></view>
        </view>
      </view>

      <!-- 加载更多 -->
      <view v-if="loading" class="loading-more">
        <text class="loading-text">加载中...</text>
      </view>
      <view v-if="!hasMore && notifications.length > 0" class="no-more">
        <text class="no-more-text">没有更多了</text>
      </view>

      <view class="bottom-space"></view>
    </scroll-view>

    <!-- 操作菜单 -->
    <view v-if="showActionSheet" class="action-sheet-mask" @click="showActionSheet = false">
      <view class="action-sheet" @click.stop>
        <view class="action-sheet-body">
          <view class="action-item" @click="handleMarkAllRead">
            <text class="action-icon">✅</text>
            <text class="action-text">全部已读</text>
          </view>
          <view class="action-item delete" @click="handleClearAll">
            <text class="action-icon">🗑️</text>
            <text class="action-text">清空通知</text>
          </view>
        </view>
        <view class="action-sheet-cancel" @click="showActionSheet = false">
          <text class="cancel-text">取消</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteAllNotifications
} from '@/api/notification';
import type { NotificationResponse } from '@/types';

const notifications = ref<NotificationResponse[]>([]);
const loading = ref(false);
const hasMore = ref(true);
const page = ref(0);
const PAGE_SIZE = 20;
const showActionSheet = ref(false);

const goBack = () => {
  uni.navigateBack();
};

const showActionMenu = () => {
  showActionSheet.value = true;
};

const getNotificationIcon = (type: string) => {
  const iconMap: Record<string, string> = {
    'SYSTEM': '🔔',
    'DREAM_LIKE': '❤️',
    'NODE_LIKE': '👍',
    'DREAM_COMMENT': '💬',
    'COMMENT_REPLY': '↩️',
    'USER_FOLLOW': '👤',
    'DREAM_REWARD': '💰'
  };
  return iconMap[type] || '📌';
};

const formatTime = (time: string) => {
  const date = new Date(time);
  const now = new Date();
  const diff = now.getTime() - date.getTime();

  if (diff < 60000) {
    return '刚刚';
  }
  if (diff < 3600000) {
    return Math.floor(diff / 60000) + '分钟前';
  }
  if (diff < 86400000) {
    return Math.floor(diff / 3600000) + '小时前';
  }
  return date.toLocaleDateString();
};

const loadNotifications = async (isLoadMore = false) => {
  if (loading.value) return;

  loading.value = true;
  try {
    const pageData = await getNotifications(undefined, page.value, PAGE_SIZE);
    if (pageData) {
      const newNotifications = pageData.content || [];
      if (isLoadMore) {
        notifications.value = [...notifications.value, ...newNotifications];
      } else {
        notifications.value = newNotifications;
      }
      hasMore.value = page.value + 1 < (pageData.totalPages || 1);
    }
  } catch (e) {
    console.error('加载通知失败', e);
  } finally {
    loading.value = false;
  }
};

const loadMore = () => {
  if (!hasMore.value || loading.value) return;
  page.value++;
  loadNotifications(true);
};

const handleNotificationClick = async (item: NotificationResponse) => {
  // 标记为已读
  if (!item.isRead) {
    try {
      await markAsRead(item.id);
      item.isRead = true;
    } catch (e) {
      console.error('标记已读失败', e);
    }
  }

  // 跳转
  if (item.relatedId && item.relatedType === 'DREAM') {
    // 点赞通知跳转到梦境详情，评论通知跳转到梦境详情并定位到评论tab
    const activeTab = (item.type === 'DREAM_COMMENT' || item.type === 'COMMENT_REPLY') ? 'comments' : 'timeline';
    uni.navigateTo({
      url: `/pages/dream/detail?id=${item.relatedId}&activeTab=${activeTab}`
    });
  }
};

const handleMarkAllRead = async () => {
  showActionSheet.value = false;
  try {
    await markAllAsRead();
    notifications.value.forEach(n => n.isRead = true);
    uni.showToast({ title: '已全部标为已读', icon: 'success' });
  } catch (e) {
    console.error('标记全部已读失败', e);
    uni.showToast({ title: '操作失败', icon: 'none' });
  }
};

const handleClearAll = () => {
  showActionSheet.value = false;
  uni.showModal({
    title: '确认清空',
    content: '确定要清空所有通知吗？',
    success: async (res) => {
      if (res.confirm) {
        try {
          await deleteAllNotifications();
          notifications.value = [];
          uni.showToast({ title: '已清空', icon: 'success' });
        } catch (e) {
          console.error('清空通知失败', e);
          uni.showToast({ title: '操作失败', icon: 'none' });
        }
      }
    }
  });
};

onMounted(() => {
  loadNotifications(false);
});
</script>

<style lang="scss" scoped>
.notification-page {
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

.scroll-content {
  flex: 1;
  padding: 32rpx;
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

.notification-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.notification-item {
  background: #fff;
  border-radius: 24rpx;
  padding: 24rpx;
  display: flex;
  align-items: flex-start;
  gap: 20rpx;
  position: relative;
  transition: background 0.2s;

  &.unread {
    background: linear-gradient(135deg, rgba(255, 140, 66, 0.05) 0%, rgba(145, 247, 142, 0.05) 100%);
  }

  &:active {
    background: #f5f3eb;
  }

  .notification-icon {
    width: 80rpx;
    height: 80rpx;
    border-radius: 50%;
    background: #fbf9f1;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    font-size: 36rpx;
  }

  .notification-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 8rpx;

    .notification-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16rpx;

      .notification-title {
        font-size: 28rpx;
        font-weight: 600;
        color: #1b1c17;
        flex: 1;
      }

      .notification-time {
        font-size: 22rpx;
        color: #9b8a7c;
        flex-shrink: 0;
      }
    }

    .notification-desc {
      font-size: 26rpx;
      color: #564338;
      line-height: 1.5;
    }
  }

  .unread-dot {
    position: absolute;
    top: 24rpx;
    right: 24rpx;
    width: 16rpx;
    height: 16rpx;
    border-radius: 50%;
    background: #ff8c42;
  }
}

.loading-more,
.no-more {
  padding: 40rpx 0;
  text-align: center;

  .loading-text,
  .no-more-text {
    font-size: 24rpx;
    color: #9b8a7c;
  }
}

.bottom-space {
  height: 40rpx;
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

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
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
</style>
