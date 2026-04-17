<template>
  <view class="security-page">
    <header class="top-nav">
      <view class="nav-left">
        <button class="nav-button" @click="goBack">
          <text class="material-icon">arrow_back_ios</text>
        </button>
      </view>
      <view class="nav-center">
        <h1 class="nav-title">账号安全</h1>
      </view>
      <view class="nav-right"></view>
    </header>

    <main class="main-content">
      <section class="settings-section">
        <view class="settings-card">
          <view class="list-item" @click="goToChangePassword">
            <view class="item-content">
              <text class="material-icon list-icon blue">lock</text>
              <text class="item-title">修改密码</text>
            </view>
            <text class="material-icon list-arrow">arrow_forward_ios</text>
          </view>
          <view class="divider"></view>
          <view class="list-item" @click="goToForgotPassword">
            <view class="item-content">
              <text class="material-icon list-icon orange">sms</text>
              <text class="item-title">忘记密码</text>
            </view>
            <text class="material-icon list-arrow">arrow_forward_ios</text>
          </view>
        </view>
      </section>

      <section class="tips-section">
        <text class="tips-title">安全提示</text>
        <view class="tips-list">
          <text class="tips-item">• 请定期更换密码，确保账号安全</text>
          <text class="tips-item">• 密码长度至少6位，建议使用字母+数字组合</text>
          <text class="tips-item">• 不要向他人透露您的密码和验证码</text>
        </view>
      </section>
    </main>
  </view>
</template>

<script setup lang="ts">
const goBack = () => {
  uni.navigateBack();
};

const goToChangePassword = () => {
  uni.navigateTo({ url: '/pages/settings/change-password' });
};

const goToForgotPassword = () => {
  uni.navigateTo({ url: '/pages/settings/forgot-password' });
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

.security-page {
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

.tips-section {
  padding: 32rpx;
  background: rgba(59, 130, 246, 0.05);
  border-radius: 24rpx;
}

.tips-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #3B82F6;
  display: block;
  margin-bottom: 16rpx;
}

.tips-list {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.tips-item {
  font-size: 24rpx;
  color: #717786;
  line-height: 1.6;
}
</style>
