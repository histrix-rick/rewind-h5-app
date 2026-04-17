<template>
  <view class="settings-page">
    <header class="top-nav">
      <view class="nav-left">
        <button class="nav-button" @click="goBack">
          <text class="material-icon">arrow_back_ios</text>
        </button>
      </view>
      <view class="nav-center">
        <h1 class="nav-title">设置</h1>
      </view>
      <view class="nav-right"></view>
    </header>

    <main class="main-content">
      <section class="settings-section">
        <view class="settings-card">
          <view class="list-item" @click="goToProfileSettings">
            <view class="item-content">
              <text class="material-icon list-icon blue">person</text>
              <text class="item-title">个人资料</text>
            </view>
            <text class="material-icon list-arrow">arrow_forward_ios</text>
          </view>
          <view class="divider"></view>
          <view class="list-item" @click="goToIdentitySettings">
            <view class="item-content">
              <text class="material-icon list-icon purple">badge</text>
              <text class="item-title">身份管理</text>
            </view>
            <text class="material-icon list-arrow">arrow_forward_ios</text>
          </view>
          <view class="divider"></view>
          <view class="list-item" @click="goToPrivacySettings">
            <view class="item-content">
              <text class="material-icon list-icon indigo">lock</text>
              <text class="item-title">隐私设置</text>
            </view>
            <text class="material-icon list-arrow">arrow_forward_ios</text>
          </view>
          <view class="divider"></view>
          <view class="list-item" @click="goToNotificationSettings">
            <view class="item-content">
              <text class="material-icon list-icon pink">notifications</text>
              <text class="item-title">消息通知</text>
            </view>
            <text class="material-icon list-arrow">arrow_forward_ios</text>
          </view>
        </view>
      </section>

      <section class="settings-section">
        <view class="settings-card">
          <view class="list-item" @click="goToSecurity">
            <view class="item-content">
              <text class="material-icon list-icon orange">security</text>
              <text class="item-title">账号安全</text>
            </view>
            <text class="material-icon list-arrow">arrow_forward_ios</text>
          </view>
          <view class="divider"></view>
          <view class="list-item" @click="goToAbout">
            <view class="item-content">
              <text class="material-icon list-icon gray">info</text>
              <text class="item-title">关于我们</text>
            </view>
            <text class="material-icon list-arrow">arrow_forward_ios</text>
          </view>
        </view>
      </section>

      <section class="settings-section">
        <view class="settings-card">
          <view class="list-item" @click="handleHelp">
            <view class="item-content">
              <text class="material-icon list-icon blue">help</text>
              <text class="item-title">客服中心</text>
            </view>
            <text class="material-icon list-arrow">arrow_forward_ios</text>
          </view>
        </view>
      </section>
    </main>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useUserStore } from '@/stores/user';

const userStore = useUserStore();

const goBack = () => {
  uni.navigateBack();
};

const goToProfileSettings = () => {
  uni.navigateTo({ url: '/pages/settings/profile' });
};

const goToIdentitySettings = () => {
  uni.navigateTo({ url: '/pages/settings/identity' });
};

const goToPrivacySettings = () => {
  uni.showToast({ title: '功能开发中', icon: 'none' });
};

const goToNotificationSettings = () => {
  uni.showToast({ title: '功能开发中', icon: 'none' });
};

const goToSecurity = () => {
  uni.navigateTo({ url: '/pages/settings/security' });
};

const goToAbout = () => {
  uni.showModal({
    title: '白日梦想家',
    content: '版本 1.0.0\n\n记录每一个珍贵的梦境瞬间',
    showCancel: false
  });
};

const handleHelp = () => {
  uni.navigateTo({ url: '/pages/customer-service/index' });
};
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

.settings-page {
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
.list-icon.purple { color: #8B5CF6; }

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
</style>
