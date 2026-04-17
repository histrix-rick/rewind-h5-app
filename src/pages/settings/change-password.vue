<template>
  <view class="change-password-page">
    <header class="top-nav">
      <view class="nav-left">
        <button class="nav-button" @click="goBack">
          <text class="material-icon">arrow_back_ios</text>
        </button>
      </view>
      <view class="nav-center">
        <h1 class="nav-title">修改密码</h1>
      </view>
      <view class="nav-right"></view>
    </header>

    <main class="main-content">
      <view class="form-section">
        <view class="input-group">
          <text class="input-label">旧密码</text>
          <input
            class="input-field"
            v-model="form.oldPassword"
            type="password"
            placeholder="请输入旧密码"
          />
        </view>
        <view class="input-group">
          <text class="input-label">新密码</text>
          <input
            class="input-field"
            v-model="form.newPassword"
            type="password"
            placeholder="请输入新密码（6-32位）"
            maxlength="32"
          />
        </view>
        <view class="input-group">
          <text class="input-label">确认新密码</text>
          <input
            class="input-field"
            v-model="form.confirmPassword"
            type="password"
            placeholder="请再次输入新密码"
            maxlength="32"
          />
        </view>
      </view>

      <button class="submit-button" @click="handleSubmit" :disabled="changing">
        {{ changing ? '修改中...' : '确认修改' }}
      </button>
    </main>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { changeUserPassword } from '@/api/auth';
import { useUserStore } from '@/stores/user';

const userStore = useUserStore();
const changing = ref(false);

const form = ref({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
});

const goBack = () => {
  uni.navigateBack();
};

const handleSubmit = async () => {
  const { oldPassword, newPassword, confirmPassword } = form.value;

  if (!oldPassword) {
    uni.showToast({ title: '请输入旧密码', icon: 'none' });
    return;
  }
  if (!newPassword || newPassword.length < 6) {
    uni.showToast({ title: '新密码长度至少6位', icon: 'none' });
    return;
  }
  if (newPassword !== confirmPassword) {
    uni.showToast({ title: '两次密码输入不一致', icon: 'none' });
    return;
  }

  try {
    changing.value = true;
    await changeUserPassword(form.value);
    uni.showToast({ title: '密码修改成功', icon: 'success' });
    userStore.logout();
    setTimeout(() => {
      uni.reLaunch({ url: '/pages/login/index' });
    }, 1500);
  } catch (e) {
    console.error('修改密码失败:', e);
  } finally {
    changing.value = false;
  }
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

.change-password-page {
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

.form-section {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 40rpx 32rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);
  display: flex;
  flex-direction: column;
  gap: 32rpx;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.input-label {
  font-size: 28rpx;
  color: #414755;
  font-weight: 500;
}

.input-field {
  background: #F2F2F7;
  border-radius: 16rpx;
  padding: 24rpx 32rpx;
  font-size: 32rpx;
  color: #1a1c1f;
}

.submit-button {
  width: 100%;
  background: #007AFF;
  color: #ffffff;
  font-weight: 600;
  font-size: 32rpx;
  padding: 32rpx 0;
  border-radius: 9999px;
  border: none;
  margin-top: 40rpx;

  &:disabled {
    opacity: 0.6;
  }
}
</style>
