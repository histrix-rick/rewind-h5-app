<template>
  <view class="mine-page">
    <header class="top-nav">
      <view class="nav-left"></view>
      <view class="nav-center">
        <h1 class="nav-title">个人中心</h1>
      </view>
      <view class="nav-right">
        <button class="nav-button" @click="goToSettings">
          <text class="material-icon">settings</text>
        </button>
      </view>
    </header>

    <main class="main-content">
      <section class="profile-section">
        <view class="profile-avatar-wrapper" @click="chooseAvatar">
          <image
            v-if="userStore.userInfo?.avatarUrl"
            class="profile-avatar"
            :src="userStore.userInfo.avatarUrl"
            mode="aspectFill"
          />
          <view v-else class="profile-avatar-placeholder">
            <text class="material-icon">person</text>
          </view>
          <view class="avatar-edit-icon">
            <text class="material-icon">camera_alt</text>
          </view>
        </view>
        <view class="profile-info">
          <h2 class="profile-name">{{ userStore.userInfo?.nickname || userStore.userInfo?.username || '云端梦想家' }}</h2>
          <text class="profile-id">ID: {{ formattedUserId }}</text>
        </view>
      </section>

      <section class="wallet-section" @click="goToWallet">
        <view class="wallet-card">
          <view class="wallet-left">
            <view class="wallet-icon-wrapper">
              <text class="material-icon">account_balance_wallet</text>
            </view>
            <view class="wallet-text">
              <text class="wallet-label">我的钱包</text>
              <text class="wallet-balance">{{ walletStore.wallet?.balance || 0 }} 梦想币</text>
            </view>
          </view>
        </view>
      </section>

      <section class="bento-section">
        <view class="bento-grid">
          <view class="bento-card">
            <text class="material-icon bento-icon blue">auto_awesome</text>
            <view class="bento-text">
              <text class="bento-value">{{ dreamCount }}</text>
              <text class="bento-label">梦境总数</text>
            </view>
          </view>
          <view class="bento-card">
            <text class="material-icon bento-icon secondary">public</text>
            <view class="bento-text">
              <text class="bento-value">{{ publicCount }}</text>
              <text class="bento-label">公开数</text>
            </view>
          </view>
          <view class="bento-card">
            <text class="material-icon bento-icon tertiary">visibility</text>
            <view class="bento-text">
              <text class="bento-value">{{ formatNumber(totalViews) }}</text>
              <text class="bento-label">累计浏览</text>
            </view>
          </view>
          <view class="bento-card">
            <text class="material-icon bento-icon error">favorite</text>
            <view class="bento-text">
              <text class="bento-value">{{ formatNumber(totalLikes) }}</text>
              <text class="bento-label">累计获赞</text>
            </view>
          </view>
        </view>
      </section>

      <section class="settings-section">
        <view class="settings-card">
          <view class="list-item" @click="goToNotification">
            <view class="item-content">
              <text class="material-icon list-icon blue">notifications</text>
              <text class="item-title">消息通知</text>
            </view>
            <text class="material-icon list-arrow">arrow_forward_ios</text>
          </view>
          <view class="divider"></view>
          <view class="list-item" @click="goToFollowing">
            <view class="item-content">
              <text class="material-icon list-icon pink">person_add</text>
              <text class="item-title">我的关注</text>
            </view>
            <text class="material-icon list-arrow">arrow_forward_ios</text>
          </view>
          <view class="divider"></view>
          <view class="list-item" @click="goToArchive">
            <view class="item-content">
              <text class="material-icon list-icon indigo">inventory_2</text>
              <text class="item-title">已归档梦境</text>
            </view>
            <text class="material-icon list-arrow">arrow_forward_ios</text>
          </view>
          <view class="divider"></view>
          <view class="list-item" @click="goToSettings">
            <view class="item-content">
              <text class="material-icon list-icon gray">person</text>
              <text class="item-title">个人设置</text>
            </view>
            <text class="material-icon list-arrow">arrow_forward_ios</text>
          </view>
          <view class="divider"></view>
          <view class="list-item" @click="handleAbout">
            <view class="item-content">
              <text class="material-icon list-icon orange">info</text>
              <text class="item-title">关于我们</text>
            </view>
            <text class="material-icon list-arrow">arrow_forward_ios</text>
          </view>
          <view class="divider"></view>
          <view class="list-item" @click="goToCustomerService">
            <view class="item-content">
              <text class="material-icon list-icon blue">help</text>
              <text class="item-title">客服中心</text>
            </view>
            <text class="material-icon list-arrow">arrow_forward_ios</text>
          </view>
        </view>
      </section>

      <button class="logout-button" @click="handleLogout">
        退出登录
      </button>
    </main>

    <CustomTabBar />
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import CustomTabBar from '@/components/CustomTabBar.vue';
import { useUserStore } from '@/stores/user';
import { useWalletStore } from '@/stores/wallet';
import { getUserStats } from '@/api/user';
import { uploadFile } from '@/api/file';
import { updateAvatar } from '@/api/user';
import type { UserStatsResponse } from '@/types';

const userStore = useUserStore();
const walletStore = useWalletStore();

const dreamCount = ref(0);
const publicCount = ref(0);
const totalViews = ref(0);
const totalLikes = ref(0);

const formattedUserId = computed(() => {
  const userId = userStore.userInfo?.userId || '';
  return userId.length > 8 ? userId.substring(0, 8) + '...' : userId;
});

const formatNumber = (num: number): string => {
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k';
  }
  return num.toString();
};

const loadWallet = async () => {
  try {
    await walletStore.fetchWallet();
  } catch (e) {
    console.error(e);
  }
};

const loadUserStats = async () => {
  try {
    const stats: UserStatsResponse = await getUserStats();
    if (stats) {
      dreamCount.value = stats.dreamCount || 0;
      publicCount.value = stats.publicCount || 0;
      totalViews.value = stats.totalViews || 0;
      totalLikes.value = stats.totalLikes || 0;
    }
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

const goToArchive = () => {
  uni.navigateTo({ url: '/pages/archive/index' });
};

const goToFollowing = () => {
  uni.navigateTo({ url: '/pages/following/index' });
};

const goToSettings = () => {
  uni.navigateTo({ url: '/pages/settings/index' });
};

const goToCustomerService = () => {
  uni.navigateTo({ url: '/pages/customer-service/index' });
};

const chooseAvatar = () => {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    // #ifndef H5
    crop: {
      quality: 80
    },
    // #endif
    success: async (res) => {
      const tempFilePath = res.tempFilePaths[0];
      if (tempFilePath) {
        await handleAvatarUpload(tempFilePath);
      }
    }
  });
};

const handleAvatarUpload = async (filePath: string) => {
  try {
    uni.showLoading({ title: '上传中...' });
    const result = await uploadFile(filePath);
    if (result && result.fileUrl) {
      await updateAvatar(result.fileUrl);
      if (userStore.userInfo) {
        userStore.setUserInfo({
          ...userStore.userInfo,
          avatarUrl: result.fileUrl
        });
      }
      uni.showToast({ title: '头像更新成功', icon: 'success' });
    }
  } catch (e) {
    console.error('头像上传失败:', e);
    uni.showToast({ title: '头像上传失败', icon: 'none' });
  } finally {
    uni.hideLoading();
  }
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
  loadUserStats();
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

.mine-page {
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
  gap: 40rpx;
  width: 100%;
  box-sizing: border-box;
}

.profile-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 32rpx;
}

.profile-avatar-wrapper {
  position: relative;
}

.profile-avatar {
  width: 192rpx;
  height: 192rpx;
  border-radius: 50%;
  object-fit: cover;
  border: 8rpx solid #ffffff;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
}

.profile-avatar-placeholder {
  width: 192rpx;
  height: 192rpx;
  border-radius: 50%;
  background: #E2E2E7;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 8rpx solid #ffffff;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
}

.profile-avatar-placeholder .material-icon {
  color: #717786;
  font-size: 80rpx;
}

.avatar-edit-icon {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 64rpx;
  height: 64rpx;
  border-radius: 50%;
  background: #007AFF;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 4rpx solid #ffffff;
  z-index: 2;
}

.avatar-edit-icon .material-icon {
  color: #ffffff;
  font-size: 32rpx;
}

.profile-info {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.profile-name {
  font-size: 48rpx;
  font-weight: 700;
  margin: 0;
  color: #1a1c1f;
}

.profile-id {
  font-size: 28rpx;
  color: #414755;
}

.wallet-card {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 48rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.wallet-left {
  display: flex;
  align-items: center;
  gap: 32rpx;
}

.wallet-icon-wrapper {
  width: 96rpx;
  height: 96rpx;
  border-radius: 50%;
  background: #D8E2FF;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #007AFF;
}

.wallet-icon-wrapper .material-icon {
  font-variation-settings: 'FILL' 1;
}

.wallet-text {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.wallet-label {
  font-size: 24rpx;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #414755;
}

.wallet-balance {
  font-size: 40rpx;
  font-weight: 700;
  color: #1a1c1f;
}

.bento-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24rpx;
  width: 100%;
  box-sizing: border-box;
}

.bento-card {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 32rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 180rpx;
}

.bento-icon {
  font-size: 56rpx;
  margin-bottom: auto;
}

.bento-icon.blue { color: #007AFF; }
.bento-icon.secondary { color: #405E96; }
.bento-icon.tertiary { color: #9E3D00; }
.bento-icon.error { color: #BA1A1A; }

.bento-text {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.bento-value {
  font-size: 48rpx;
  font-weight: 700;
  color: #1a1c1f;
}

.bento-label {
  font-size: 20rpx;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: -0.02em;
  color: #414755;
}

.settings-card {
  background: #ffffff;
  border-radius: 24rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);
}

.list-item {
  display: flex;
  align-items: center;
  padding: 32rpx 40rpx;
  background: #ffffff;
}

.list-item:active {
  background: #F3F3F8;
}

.item-content {
  display: flex;
  align-items: center;
  gap: 32rpx;
  flex: 1;
}

.list-icon {
  font-size: 48rpx;
}

.list-icon.blue { color: #3B82F6; }
.list-icon.pink { color: #EC4899; }
.list-icon.indigo { color: #6366F1; }
.list-icon.gray { color: #64748B; }
.list-icon.orange { color: #F97316; }

.item-title {
  font-weight: 500;
  font-size: 32rpx;
  color: #1a1c1f;
}

.list-arrow {
  color: #C1C6D7;
  font-size: 32rpx;
}

.divider {
  height: 1px;
  background: rgba(193, 198, 215, 0.3);
  margin-left: 112rpx;
}

.logout-button {
  width: 100%;
  background: #ffffff;
  color: #BA1A1A;
  font-weight: 600;
  font-size: 32rpx;
  padding: 24rpx 0;
  border-radius: 9999px;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);
  border: none;
}
</style>
