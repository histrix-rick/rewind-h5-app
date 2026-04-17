<template>
  <view class="notification-page">
    <header class="top-nav">
      <view class="nav-left">
        <button class="nav-button" @click="goBack">
          <text class="material-icon">arrow_back_ios</text>
        </button>
      </view>
      <view class="nav-center">
        <h1 class="nav-title">消息通知</h1>
      </view>
      <view class="nav-right">
        <button class="nav-button" @click="showActionMenu">
          <text class="material-icon">more_vert</text>
        </button>
      </view>
    </header>

    <main class="main-content">
      <scroll-view class="scroll-content" scroll-y @scrolltolower="loadMore">
        <!-- 空状态 -->
        <view v-if="notifications.length === 0 && !loading" class="empty-state">
          <text class="material-icon empty-icon">notifications_none</text>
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
              <text class="material-icon">{{ getNotificationIcon(item.type) }}</text>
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
    </main>

    <!-- 操作菜单 -->
    <uni-popup ref="actionSheetPopup" type="bottom" safe-area>
      <view class="action-sheet">
        <view class="action-sheet-body">
          <view class="action-item" @click="handleMarkAllRead">
            <text class="material-icon action-icon">done_all</text>
            <text class="action-text">全部已读</text>
          </view>
          <view class="action-item delete" @click="handleClearAll">
            <text class="material-icon action-icon">delete_sweep</text>
            <text class="action-text">清空通知</text>
          </view>
        </view>
        <view class="action-sheet-cancel" @click="closeActionSheet">
          <text class="cancel-text">取消</text>
        </view>
      </view>
    </uni-popup>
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

const goBack = () => {
  uni.navigateBack();
};

const showActionMenu = () => {
  uni.showActionSheet({
    itemList: ['全部已读', '清空通知'],
    itemColor: '#007AFF',
    success: (res) => {
      if (res.tapIndex === 0) {
        handleMarkAllRead();
      } else if (res.tapIndex === 1) {
        handleClearAll();
      }
    }
  });
};

const closeActionSheet = () => {
  // 关闭操作表
};

const getNotificationIcon = (type: string) => {
  const iconMap: Record<string, string> = {
    'SYSTEM': 'notifications',
    'DREAM_LIKE': 'favorite',
    'NODE_LIKE': 'thumb_up',
    'DREAM_COMMENT': 'chat_bubble',
    'COMMENT_REPLY': 'reply',
    'USER_FOLLOW': 'person_add',
    'DREAM_REWARD': 'redeem'
  };
  return iconMap[type] || 'notifications';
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
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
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

.notification-page {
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
  padding-top: 128rpx;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.scroll-content {
  flex: 1;
  padding: 32rpx;
  height: calc(100vh - 128rpx);
}

.empty-state {
  padding: 160rpx 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;

  .empty-icon {
    font-size: 120rpx;
    color: #C1C6D7;
  }

  .empty-text {
    font-size: 28rpx;
    color: #717786;
  }
}

.notification-list {
  background: #ffffff;
  border-radius: 24rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);
}

.notification-item {
  display: flex;
  align-items: flex-start;
  gap: 20rpx;
  padding: 32rpx 40rpx;
  position: relative;
  transition: background 0.2s;

  &.unread {
    background: rgba(0, 122, 255, 0.04);
  }

  &:active {
    background: #F3F3F8;
  }

  &:not(:last-child)::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 112rpx;
    right: 40rpx;
    height: 1px;
    background: rgba(193, 198, 215, 0.2);
  }
}

.notification-icon {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  background: #F2F2F7;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  .material-icon {
    color: #007AFF;
    font-size: 40rpx;
  }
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
      font-size: 30rpx;
      font-weight: 600;
      color: #1a1c1f;
      flex: 1;
    }

    .notification-time {
      font-size: 22rpx;
      color: #717786;
      flex-shrink: 0;
    }
  }

  .notification-desc {
    font-size: 26rpx;
    color: #717786;
    line-height: 1.5;
  }
}

.unread-dot {
  position: absolute;
  top: 32rpx;
  right: 40rpx;
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
  background: #007AFF;
}

.loading-more,
.no-more {
  padding: 40rpx 0;
  text-align: center;

  .loading-text,
  .no-more-text {
    font-size: 24rpx;
    color: #717786;
  }
}

.bottom-space {
  height: 40rpx;
}

/* 操作菜单样式 */
.action-sheet {
  width: 100%;
  background: #F2F2F7;
  border-radius: 32rpx 32rpx 0 0;
  overflow: hidden;

  .action-sheet-body {
    background: #ffffff;
    margin-top: 16rpx;

    .action-item {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 16rpx;
      padding: 32rpx;
      border-bottom: 1px solid #F2F2F7;
      background: #ffffff;
      transition: background 0.15s;

      &:active {
        background: #F3F3F8;
      }

      &.delete {
        .action-text {
          color: #ff3b30;
        }
      }

      .action-icon {
        font-size: 40rpx;
        color: #007AFF;
      }

      .action-text {
        font-size: 32rpx;
        color: #007AFF;
        font-weight: 500;
      }
    }
  }

  .action-sheet-cancel {
    margin-top: 16rpx;
    background: #ffffff;
    padding: 32rpx;
    text-align: center;

    &:active {
      background: #F3F3F8;
    }

    .cancel-text {
      font-size: 32rpx;
      color: #007AFF;
      font-weight: 600;
    }
  }
}
</style>
