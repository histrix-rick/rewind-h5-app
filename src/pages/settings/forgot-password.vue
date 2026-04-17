<template>
  <view class="forgot-password-page">
    <header class="top-nav">
      <view class="nav-left">
        <button class="nav-button" @click="goBack">
          <text class="material-icon">arrow_back_ios</text>
        </button>
      </view>
      <view class="nav-center">
        <h1 class="nav-title">忘记密码</h1>
      </view>
      <view class="nav-right"></view>
    </header>

    <main class="main-content">
      <view class="form-section">
        <view class="input-group">
          <text class="input-label">手机号</text>
          <input
            class="input-field"
            v-model="form.phone"
            type="number"
            placeholder="请输入手机号"
            maxlength="11"
          />
        </view>
        <view class="input-group code-group">
          <text class="input-label">验证码</text>
          <input
            class="input-field code-input"
            v-model="form.code"
            type="number"
            placeholder="请输入验证码"
            maxlength="6"
          />
          <button
            class="code-btn"
            @click="handleSendCode"
            :disabled="countdown > 0"
          >
            {{ countdown > 0 ? `${countdown}s` : '获取验证码' }}
          </button>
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

      <button class="submit-button" @click="handleSubmit" :disabled="resetting">
        {{ resetting ? '重置中...' : '确认重置' }}
      </button>
    </main>
  </view>
</template>

<script setup lang="ts">
import { ref, onUnmounted } from 'vue';
import { resetUserPassword, sendSmsCode } from '@/api/auth';
import { SmsTemplateType } from '@/types';

const resetting = ref(false);
const countdown = ref(0);
let countdownTimer: any = null;

const form = ref({
  phone: '',
  code: '',
  newPassword: '',
  confirmPassword: ''
});

const goBack = () => {
  uni.navigateBack();
};

const handleSendCode = async () => {
  if (!form.value.phone) {
    uni.showToast({ title: '请输入手机号', icon: 'none' });
    return;
  }

  try {
    await sendSmsCode({
      phone: form.value.phone,
      templateType: SmsTemplateType.VERIFY
    });
    startCountdown();
  } catch (e) {
    console.error('发送验证码失败:', e);
  }
};

const startCountdown = () => {
  countdown.value = 60;
  countdownTimer = setInterval(() => {
    countdown.value--;
    if (countdown.value <= 0) {
      clearInterval(countdownTimer);
    }
  }, 1000);
};

const handleSubmit = async () => {
  const { phone, code, newPassword, confirmPassword } = form.value;

  if (!phone) {
    uni.showToast({ title: '请输入手机号', icon: 'none' });
    return;
  }
  if (!code) {
    uni.showToast({ title: '请输入验证码', icon: 'none' });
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
    resetting.value = true;
    await resetUserPassword(form.value);
    uni.showToast({ title: '密码重置成功', icon: 'success' });
    setTimeout(() => {
      uni.reLaunch({ url: '/pages/login/index' });
    }, 1500);
  } catch (e) {
    console.error('重置密码失败:', e);
  } finally {
    resetting.value = false;
  }
};

onUnmounted(() => {
  if (countdownTimer) {
    clearInterval(countdownTimer);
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

.forgot-password-page {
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

.code-group {
  flex-direction: row;
  align-items: center;
  flex-wrap: wrap;
}

.code-group .input-label {
  width: 100%;
}

.code-input {
  flex: 1;
}

.code-btn {
  margin-left: 16rpx;
  background: #007AFF;
  color: #ffffff;
  font-size: 28rpx;
  padding: 24rpx 32rpx;
  border-radius: 16rpx;
  border: none;
  white-space: nowrap;

  &:disabled {
    background: #C1C6D7;
  }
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
