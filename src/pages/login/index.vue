<template>
  <view class="login-container">
    <!-- 背景渐变装饰 -->
    <view class="bg-decoration">
      <view class="bg-circle bg-circle-1"></view>
      <view class="bg-circle bg-circle-2"></view>
    </view>

    <scroll-view class="scroll-content" scroll-y>
      <!-- Logo区域 -->
      <view class="logo-section">
        <image class="logo-image" src="/static/LOGO.png" mode="aspectFit" />
        <text class="app-title">REWIND.AI</text>
        <text class="app-subtitle">修复遗憾，重构人生</text>
      </view>

      <!-- 登录卡片 -->
      <view class="login-card">
        <!-- Tab切换 -->
        <view class="tab-bar">
          <view
            class="tab-item"
            :class="{ active: activeTab === 'password' }"
            @click="switchTab('password')"
          >
            账号密码
          </view>
          <view
            class="tab-item"
            :class="{ active: activeTab === 'code' }"
            @click="switchTab('code')"
          >
            验证码登录
          </view>
        </view>

        <!-- 账号密码登录表单 -->
        <view v-if="activeTab === 'password'" class="form-section">
          <view class="input-wrapper">
            <text class="input-icon">@</text>
            <input
              class="input-field"
              v-model="loginForm.account"
              type="text"
              placeholder="账号"
              placeholder-class="input-placeholder"
            />
          </view>

          <view class="input-wrapper">
            <text class="input-icon">🔒</text>
            <input
              class="input-field"
              v-model="loginForm.password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="输入密码"
              placeholder-class="input-placeholder"
            />
            <text class="toggle-password" @click="showPassword = !showPassword">
              {{ showPassword ? '👁️' : '👁️‍🗨️' }}
            </text>
          </view>

          <view class="forgot-password">
            <text class="forgot-text" @click="handleForgotPassword">忘记密码？</text>
          </view>
        </view>

        <!-- 验证码登录表单 -->
        <view v-if="activeTab === 'code'" class="form-section">
          <view class="input-wrapper">
            <text class="input-icon">📱</text>
            <input
              class="input-field"
              v-model="codeForm.phone"
              type="number"
              placeholder="请输入手机号"
              placeholder-class="input-placeholder"
              maxlength="11"
            />
          </view>

          <view class="input-wrapper code-wrapper">
            <text class="input-icon">✉️</text>
            <input
              class="input-field"
              v-model="codeForm.code"
              type="number"
              placeholder="请输入验证码"
              placeholder-class="input-placeholder"
              maxlength="6"
            />
            <button
              class="send-code-btn"
              :disabled="countdown > 0"
              @click="sendCode"
            >
              {{ countdown > 0 ? `${countdown}s` : '获取验证码' }}
            </button>
          </view>
        </view>

        <!-- 登录按钮 -->
        <button
          class="login-btn"
          :class="{ disabled: !canLogin }"
          :disabled="!canLogin || loading"
          @click="handleLogin"
        >
          {{ loading ? '登录中...' : '启动存档协议' }}
          <text class="btn-arrow">→</text>
        </button>

        <!-- 分隔线 -->
        <view class="divider">
          <view class="divider-line"></view>
          <text class="divider-text">一键登录</text>
          <view class="divider-line"></view>
        </view>

        <!-- 第三方登录 -->
        <view class="social-login">
          <view class="social-btn" @click="handleSocialLogin('wechat')">
            <text class="social-icon">💬</text>
          </view>
          <view class="social-btn" @click="handleSocialLogin('qq')">
            <text class="social-icon">🐧</text>
          </view>
          <view class="social-btn" @click="handleSocialLogin('douyin')">
            <text class="social-icon">🎵</text>
          </view>
        </view>
      </view>

      <!-- 底部注册引导 -->
      <view class="footer-section">
        <text class="footer-title">🌳 万物复苏，从这一刻开始</text>
        <view class="register-link">
          <text class="register-text">尚未拥有账号？</text>
          <text class="register-btn" @click="goToRegister">申请成为筑梦者</text>
        </view>
      </view>

      <view class="bottom-space"></view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { login } from '@/api/auth';
import { useUserStore } from '@/stores/user';

const userStore = useUserStore();

// Tab切换
const activeTab = ref<'password' | 'code'>('password');

// 密码登录表单
const loginForm = ref({
  account: '',
  password: ''
});

// 验证码登录表单
const codeForm = ref({
  phone: '',
  code: ''
});

const showPassword = ref(false);
const loading = ref(false);
const countdown = ref(0);

// 是否可以登录
const canLogin = computed(() => {
  if (activeTab.value === 'password') {
    return loginForm.value.account && loginForm.value.password;
  } else {
    return codeForm.value.phone && codeForm.value.code;
  }
});

// 切换Tab
const switchTab = (tab: 'password' | 'code') => {
  activeTab.value = tab;
};

// 发送验证码
const sendCode = () => {
  if (!codeForm.value.phone) {
    uni.showToast({ title: '请输入手机号', icon: 'none' });
    return;
  }
  // TODO: 调用发送验证码接口
  countdown.value = 60;
  const timer = setInterval(() => {
    countdown.value--;
    if (countdown.value <= 0) {
      clearInterval(timer);
    }
  }, 1000);
  uni.showToast({ title: '验证码已发送', icon: 'success' });
};

// 处理登录
const handleLogin = async () => {
  if (!canLogin.value || loading.value) return;

  loading.value = true;
  try {
    if (activeTab.value === 'password') {
      const res = await login({
        account: loginForm.value.account,
        password: loginForm.value.password
      });
      userStore.setToken(res.accessToken);
      userStore.setUserInfo(res.userInfo);
      uni.showToast({ title: '登录成功', icon: 'success' });
      setTimeout(() => {
        uni.reLaunch({ url: '/pages/index/index' });
      }, 1500);
    } else {
      // TODO: 验证码登录
      uni.showToast({ title: '验证码登录开发中', icon: 'none' });
    }
  } catch (error) {
    console.error('登录失败:', error);
  } finally {
    loading.value = false;
  }
};

// 忘记密码
const handleForgotPassword = () => {
  uni.showToast({ title: '功能开发中', icon: 'none' });
};

// 第三方登录
const handleSocialLogin = (platform: string) => {
  uni.showToast({ title: `${platform}登录开发中`, icon: 'none' });
};

// 跳转到注册页
const goToRegister = () => {
  uni.navigateTo({ url: '/pages/register/index' });
};
</script>

<style lang="scss" scoped>
.login-container {
  min-height: 100vh;
  background-color: #fbf9f1;
  position: relative;
  overflow: hidden;
}

.bg-decoration {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  z-index: 0;

  .bg-circle-1 {
    position: absolute;
    top: -200rpx;
    right: -100rpx;
    width: 400rpx;
    height: 400rpx;
    border-radius: 50%;
    background: linear-gradient(135deg, rgba(255, 140, 66, 0.3) 0%, rgba(145, 247, 142, 0.2) 100%);
    filter: blur(60rpx);
  }

  .bg-circle-2 {
    position: absolute;
    bottom: -150rpx;
    left: -150rpx;
    width: 500rpx;
    height: 500rpx;
    border-radius: 50%;
    background: linear-gradient(135deg, rgba(145, 247, 142, 0.25) 0%, rgba(255, 140, 66, 0.2) 100%);
    filter: blur(80rpx);
  }
}

.scroll-content {
  height: 100vh;
  position: relative;
  z-index: 1;
}

.logo-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 120rpx;
  padding-bottom: 60rpx;

  .logo-image {
    width: 240rpx;
    height: 240rpx;
    margin-bottom: 32rpx;
  }

  .app-title {
    font-size: 72rpx;
    font-weight: 800;
    color: #1b1c17;
    letter-spacing: 2rpx;
    margin-bottom: 16rpx;
  }

  .app-subtitle {
    font-size: 36rpx;
    color: #564338;
    font-weight: 500;
  }
}

.login-card {
  margin: 0 32rpx;
  padding: 48rpx 40rpx;
  background: #f5f4ec;
  border-radius: 48rpx;
}

.tab-bar {
  display: flex;
  background: #f0eee6;
  border-radius: 32rpx;
  padding: 8rpx;
  margin-bottom: 48rpx;

  .tab-item {
    flex: 1;
    text-align: center;
    padding: 24rpx 0;
    font-size: 32rpx;
    font-weight: 600;
    color: #564338;
    border-radius: 24rpx;
    transition: all 0.3s ease;

    &.active {
      background: #ffffff;
      color: #9b4500;
      box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
    }
  }
}

.form-section {
  .input-wrapper {
    display: flex;
    align-items: center;
    background: #f0eee6;
    border-radius: 32rpx;
    padding: 28rpx 32rpx;
    margin-bottom: 24rpx;
    position: relative;

    .input-icon {
      font-size: 40rpx;
      margin-right: 20rpx;
      opacity: 0.6;
    }

    .input-field {
      flex: 1;
      font-size: 32rpx;
      color: #1b1c17;
    }

    .input-placeholder {
      color: #564338;
      opacity: 0.6;
    }

    .toggle-password {
      font-size: 36rpx;
      padding: 8rpx;
    }

    &.code-wrapper {
      .send-code-btn {
        margin: 0;
        padding: 16rpx 24rpx;
        font-size: 26rpx;
        background: #9b4500;
        color: #ffffff;
        border-radius: 24rpx;
        border: none;
        line-height: 1.2;

        &:disabled {
          opacity: 0.5;
        }

        &::after {
          border: none;
        }
      }
    }
  }

  .forgot-password {
    text-align: right;
    margin-bottom: 48rpx;

    .forgot-text {
      font-size: 28rpx;
      color: #9b4500;
      font-weight: 600;
    }
  }
}

.login-btn {
  width: 100%;
  background: linear-gradient(135deg, #9b4500 0%, #ff8c42 100%);
  color: #ffffff;
  border-radius: 48rpx;
  padding: 36rpx 0;
  font-size: 36rpx;
  font-weight: 700;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16rpx;
  box-shadow: 0 12rpx 40rpx rgba(155, 69, 0, 0.3);
  margin-bottom: 48rpx;

  &::after {
    border: none;
  }

  &.disabled {
    opacity: 0.5;
  }

  .btn-arrow {
    font-size: 40rpx;
    font-weight: 400;
  }
}

.divider {
  display: flex;
  align-items: center;
  gap: 24rpx;
  margin-bottom: 40rpx;

  .divider-line {
    flex: 1;
    height: 2rpx;
    background: rgba(221, 193, 179, 0.4);
  }

  .divider-text {
    font-size: 26rpx;
    color: #564338;
    font-weight: 600;
  }
}

.social-login {
  display: flex;
  justify-content: center;
  gap: 48rpx;

  .social-btn {
    width: 120rpx;
    height: 120rpx;
    border-radius: 50%;
    background: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);

    .social-icon {
      font-size: 52rpx;
    }
  }
}

.footer-section {
  text-align: center;
  padding: 60rpx 32rpx 40rpx;

  .footer-title {
    display: block;
    font-size: 32rpx;
    color: #006e1c;
    font-weight: 700;
    margin-bottom: 24rpx;
  }

  .register-link {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8rpx;

    .register-text {
      font-size: 28rpx;
      color: #1b1c17;
    }

    .register-btn {
      font-size: 30rpx;
      color: #9b4500;
      font-weight: 700;
    }
  }
}

.bottom-space {
  height: 80rpx;
}
</style>
