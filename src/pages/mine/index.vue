<template>
  <view class="mine-page">
    <scroll-view class="scroll-content" scroll-y>
      <!-- 用户信息 -->
      <view class="user-section">
        <view class="user-avatar">
          <image v-if="userStore.userInfo?.avatarUrl" :src="userStore.userInfo.avatarUrl" mode="aspectFill" />
          <text v-else class="avatar-text">{{ (userStore.userInfo?.nickname || userStore.userInfo?.username || 'U').charAt(0).toUpperCase() }}</text>
        </view>
        <view class="user-info">
          <view class="user-name">{{ userStore.userInfo?.nickname || userStore.userInfo?.username }}</view>
          <view class="user-id">ID: {{ userStore.userInfo?.userId?.substring(0, 8) }}...</view>
        </view>
        <view class="notification-btn" @click="goToNotification">
          <text class="notification-icon">🔔</text>
          <text v-if="unreadCount > 0" class="notification-badge">{{ unreadCount > 99 ? '99+' : unreadCount }}</text>
        </view>
      </view>

      <!-- 钱包入口 -->
      <view class="wallet-entry" @click="goToWallet">
        <view class="wallet-left">
          <text class="wallet-icon">💰</text>
          <view class="wallet-info">
            <text class="wallet-title">我的钱包</text>
            <text class="wallet-balance">{{ walletStore.wallet?.balance || 0 }} 梦想币</text>
          </view>
        </view>
        <text class="arrow">›</text>
      </view>

      <!-- 数据统计 -->
      <view class="stats-section">
        <view class="stats-title">我的数据</view>
        <view class="stats-grid">
          <view class="stat-card">
            <text class="stat-value">{{ dreamCount }}</text>
            <text class="stat-label">梦境数</text>
          </view>
          <view class="stat-card">
            <text class="stat-value">{{ publicCount }}</text>
            <text class="stat-label">公开数</text>
          </view>
          <view class="stat-card">
            <text class="stat-value">{{ totalViews }}</text>
            <text class="stat-label">总浏览</text>
          </view>
          <view class="stat-card">
            <text class="stat-value">{{ totalLikes }}</text>
            <text class="stat-label">总点赞</text>
          </view>
        </view>
      </view>

      <!-- 菜单列表 -->
      <view class="menu-section">
        <view class="menu-item" @click="goToNotification">
          <view class="menu-left">
            <text class="menu-icon">🔔</text>
            <text class="menu-title">消息通知</text>
          </view>
          <view class="menu-right">
            <text v-if="unreadCount > 0" class="unread-count">{{ unreadCount > 99 ? '99+' : unreadCount }}条未读</text>
            <text class="arrow">›</text>
          </view>
        </view>
        <view class="menu-item" @click="goToFollowing">
          <view class="menu-left">
            <text class="menu-icon">👥</text>
            <text class="menu-title">我的关注</text>
          </view>
          <text class="arrow">›</text>
        </view>
        <view class="menu-item" @click="goToMyDreams">
          <view class="menu-left">
            <text class="menu-icon">🌙</text>
            <text class="menu-title">我的梦境</text>
          </view>
          <text class="arrow">›</text>
        </view>
        <view class="menu-item" @click="goToEditProfile">
          <view class="menu-left">
            <text class="menu-icon">⚙️</text>
            <text class="menu-title">个人设置</text>
          </view>
          <text class="arrow">›</text>
        </view>
        <view class="menu-item" @click="handleAbout">
          <view class="menu-left">
            <text class="menu-icon">ℹ️</text>
            <text class="menu-title">关于我们</text>
          </view>
          <text class="arrow">›</text>
        </view>
      </view>

      <!-- 退出登录 -->
      <view class="logout-section">
        <button class="logout-btn" @click="handleLogout">
          退出登录
        </button>
      </view>

      <view class="bottom-padding"></view>
    </scroll-view>

    <!-- 自定义导航栏 -->
    <CustomTabBar />
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import CustomTabBar from '@/components/CustomTabBar.vue';
import { useUserStore } from '@/stores/user';
import { useWalletStore } from '@/stores/wallet';
import { getMyDaydreams } from '@/api/daydream';
import { getUnreadCount } from '@/api/notification';

const userStore = useUserStore();
const walletStore = useWalletStore();

const dreamCount = ref(0);
const publicCount = ref(0);
const totalViews = ref(0);
const totalLikes = ref(0);
const unreadCount = ref(0);

const loadWallet = async () => {
  try {
    await walletStore.fetchWallet();
  } catch (e) {
    console.error(e);
  }
};

const loadMyDreams = async () => {
  try {
    const res = await getMyDaydreams({ page: 0, size: 100 });
    if (res.content) {
      dreamCount.value = res.totalElements || res.content.length;
      publicCount.value = res.content.filter((d: any) => d.isPublic).length;
      totalViews.value = res.content.reduce((sum: number, d: any) => sum + (d.viewCount || 0), 0);
      totalLikes.value = res.content.reduce((sum: number, d: any) => sum + (d.likeCount || 0), 0);
    }
  } catch (e) {
    console.error(e);
  }
};

const loadUnreadCount = async () => {
  try {
    const res = await getUnreadCount();
    unreadCount.value = res.data?.count || 0;
  } catch (e) {
    console.error(e);
  }
};

const goToWallet = () => {
  uni.navigateTo({ url: '/pages/wallet/index' });
};

const goToNotification = () => {
  uni.navigateTo({ url: '/pages/notification/index' });
};

const goToMyDreams = () => {
  uni.reLaunch({ url: '/pages/dream/list' });
};

const goToFollowing = () => {
  uni.navigateTo({ url: '/pages/following/index' });
};

const goToEditProfile = () => {
  uni.showToast({ title: '功能开发中', icon: 'none' });
};

const handleAbout = () => {
  uni.showModal({
    title: '白日梦想家',
    content: '版本 1.0.0\n\n记录每一个珍贵的梦境瞬间',
    showCancel: false
  });
};

const handleLogout = () => {
  uni.showModal({
    title: '提示',
    content: '确定要退出登录吗？',
    success: (res) => {
      if (res.confirm) {
        userStore.logout();
        uni.reLaunch({ url: '/pages/login/index' });
      }
    }
  });
};

onMounted(() => {
  loadWallet();
  loadMyDreams();
  loadUnreadCount();
});

// 页面显示时刷新未读数量
onShow(() => {
  loadUnreadCount();
});
</script>

<style lang="scss" scoped>
.mine-page {
  min-height: 100vh;
  background: #fbf9f1;
  display: flex;
  flex-direction: column;
  padding-bottom: 120rpx;
  box-sizing: border-box;
  width: 100%;
  overflow-x: hidden;
}

.scroll-content {
  flex: 1;
  padding: 0 32rpx;
  width: 100%;
  box-sizing: border-box;
}

.user-section {
  padding: 60rpx 0 40rpx;
  display: flex;
  align-items: center;
  gap: 24rpx;

  .user-avatar {
    width: 120rpx;
    height: 120rpx;
    border-radius: 50%;
    background: linear-gradient(135deg, #ff8c42 0%, #91f78e 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;

    image {
      width: 100%;
      height: 100%;
    }

    .avatar-text {
      font-size: 48rpx;
      font-weight: 700;
      color: #fff;
    }
  }

  .user-info {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 8rpx;

    .user-name {
      font-size: 36rpx;
      font-weight: 700;
      color: #1b1c17;
    }

    .user-id {
      font-size: 24rpx;
      color: #9b8a7c;
    }
  }

  .notification-btn {
    position: relative;
    width: 80rpx;
    height: 80rpx;
    display: flex;
    align-items: center;
    justify-content: center;

    .notification-icon {
      font-size: 44rpx;
    }

    .notification-badge {
      position: absolute;
      top: 8rpx;
      right: 0;
      min-width: 32rpx;
      height: 32rpx;
      padding: 0 8rpx;
      background: #ff3b30;
      color: #fff;
      font-size: 20rpx;
      font-weight: 600;
      border-radius: 16rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      line-height: 1;
    }
  }
}

.wallet-entry {
  background: linear-gradient(135deg, #ff8c42 0%, #91f78e 100%);
  border-radius: 32rpx;
  padding: 32rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32rpx;

  .wallet-left {
    display: flex;
    align-items: center;
    gap: 20rpx;

    .wallet-icon {
      font-size: 48rpx;
    }

    .wallet-info {
      display: flex;
      flex-direction: column;
      gap: 4rpx;

      .wallet-title {
        font-size: 28rpx;
        color: #fff;
        font-weight: 600;
      }

      .wallet-balance {
        font-size: 32rpx;
        color: rgba(255, 255, 255, 0.95);
        font-weight: 700;
      }
    }
  }

  .arrow {
    font-size: 40rpx;
    color: rgba(255, 255, 255, 0.7);
  }
}

.stats-section {
  margin-bottom: 32rpx;

  .stats-title {
    font-size: 32rpx;
    font-weight: 700;
    color: #1b1c17;
    margin-bottom: 24rpx;
  }

  .stats-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16rpx;

    .stat-card {
      background: #fff;
      border-radius: 24rpx;
      padding: 32rpx 24rpx;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12rpx;

      .stat-value {
        font-size: 40rpx;
        font-weight: 800;
        color: #9b4500;
      }

      .stat-label {
        font-size: 24rpx;
        color: #9b8a7c;
      }
    }
  }
}

.menu-section {
  background: #fff;
  border-radius: 32rpx;
  overflow: hidden;
  margin-bottom: 32rpx;

  .menu-item {
    padding: 32rpx;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1rpx solid #f0eee6;

    &:last-child {
      border-bottom: none;
    }

    .menu-left {
      display: flex;
      align-items: center;
      gap: 20rpx;

      .menu-icon {
        font-size: 36rpx;
      }

      .menu-title {
        font-size: 28rpx;
        color: #1b1c17;
      }
    }

    .menu-right {
      display: flex;
      align-items: center;
      gap: 12rpx;

      .unread-count {
        font-size: 22rpx;
        color: #ff3b30;
        font-weight: 500;
      }
    }

    .arrow {
      font-size: 36rpx;
      color: #c4bbb0;
    }
  }
}

.logout-section {
  .logout-btn {
    width: 100%;
    background: #f0eee6;
    color: #9b4500;
    border: none;
    border-radius: 32rpx;
    padding: 28rpx 0;
    font-size: 30rpx;
    font-weight: 600;

    &::after {
      border: none;
    }
  }
}

.bottom-padding {
  height: 160rpx;
}
</style>
