<template>
  <view class="login-container">
    <!-- 背景装饰 -->
    <view class="bg-decoration">
      <view class="bg-blob bg-blob-1"></view>
      <view class="bg-blob bg-blob-2"></view>
    </view>

    <scroll-view class="scroll-content" scroll-y>
      <view class="main-content">
        <!-- Logo区域 -->
        <view class="header-section">
          <view class="logo-wrapper">
            <image class="logo-image" src="/static/LOGO.png" mode="aspectFill" />
          </view>
          <text class="brand-title">REWIND.AI</text>
          <text class="brand-subtitle">做白日梦想家，开启不同人生</text>
        </view>

        <!-- 登录卡片 -->
        <view class="glass-card">
          <!-- Tab导航 -->
          <view class="tab-bar">
            <view
              class="tab-item"
              :class="{ active: activeTab === 'password' }"
              @click="activeTab = 'password'"
            >
              <text class="tab-text">账号密码</text>
            </view>
            <view
              class="tab-item"
              :class="{ active: activeTab === 'code' }"
              @click="activeTab = 'code'"
            >
              <text class="tab-text">验证码登录</text>
            </view>
          </view>

          <!-- 账号密码登录表单 -->
          <view v-if="activeTab === 'password'" class="form-area">
            <!-- 账号输入 -->
            <view class="input-group">
              <text class="input-label">账号</text>
              <view class="input-wrapper">
                <input
                  class="input-field"
                  v-model="loginForm.account"
                  type="text"
                  placeholder="name@example.com"
                  placeholder-class="placeholder-style"
                />
              </view>
            </view>

            <!-- 密码输入 -->
            <view class="input-group">
              <view class="password-label-row">
                <text class="input-label">密码</text>
                <text class="forgot-link" @click="handleForgotPassword">忘记密码?</text>
              </view>
              <view class="input-wrapper password-wrapper">
                <input
                  class="input-field"
                  v-model="loginForm.password"
                  :type="showPassword ? 'text' : 'password'"
                  placeholder="••••••••"
                  placeholder-class="placeholder-style"
                />
                <view class="visibility-btn" @click="showPassword = !showPassword">
                  <text class="visibility-icon">{{ showPassword ? '👁️' : '👁️‍🗨️' }}</text>
                </view>
              </view>
            </view>

            <!-- 登录按钮 -->
            <button
              class="login-button"
              :class="{ disabled: !canPasswordLogin }"
              :disabled="!canPasswordLogin || loading"
              @click="handlePasswordLogin"
            >
              <text class="button-text">{{ loading ? '登录中...' : '登录' }}</text>
            </button>
          </view>

          <!-- 验证码登录表单 -->
          <view v-if="activeTab === 'code'" class="form-area">
            <!-- 手机号输入 -->
            <view class="input-group">
              <text class="input-label">手机号</text>
              <view class="input-wrapper phone-wrapper">
                <text class="country-code">+86</text>
                <input
                  class="input-field"
                  v-model="codeForm.phone"
                  type="number"
                  placeholder="请输入手机号"
                  placeholder-class="placeholder-style"
                  maxlength="11"
                />
              </view>
            </view>

            <!-- 验证码输入 -->
            <view class="input-group">
              <text class="input-label">验证码</text>
              <view class="input-wrapper code-wrapper">
                <input
                  class="input-field"
                  v-model="codeForm.code"
                  type="number"
                  placeholder="请输入验证码"
                  placeholder-class="placeholder-style"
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
              class="login-button"
              :class="{ disabled: !canCodeLogin }"
              :disabled="!canCodeLogin || loading"
              @click="handleCodeLogin"
            >
              <text class="button-text">{{ loading ? '登录中...' : '登录' }}</text>
            </button>
          </view>

          <!-- 分隔线 -->
          <view class="divider-section">
            <view class="divider-line"></view>
            <text class="divider-text">其他登录方式</text>
            <view class="divider-line"></view>
          </view>

          <!-- 社交登录 -->
          <view class="social-login-area">
            <view class="social-button" @click="handleSocialLogin('wechat')">
              <text class="social-icon">💬</text>
            </view>
            <view class="social-button" @click="handleSocialLogin('apple')">
              <text class="social-icon">ios</text>
            </view>
            <view class="social-button" @click="handleSocialLogin('email')">
              <text class="social-icon">@</text>
            </view>
          </view>
        </view>

        <!-- 底部 -->
        <view class="footer-section">
          <view class="register-prompt" @click="goToRegister">
            <text class="prompt-text">还没账号？</text>
            <text class="register-link">申请成为会员</text>
            <text class="register-arrow">→</text>
          </view>

          <view class="agreement-text">
            登录即代表您已阅读并同意
            <text class="agreement-link">服务协议</text>
            与
            <text class="agreement-link">隐私政策</text>
          </view>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { login } from '@/api/auth';
import { useUserStore } from '@/stores/user';

const userStore = useUserStore();

const activeTab = ref<'password' | 'code'>('password');

const loginForm = ref({
  account: '',
  password: ''
});

const codeForm = ref({
  phone: '',
  code: ''
});

const showPassword = ref(false);
const loading = ref(false);
const countdown = ref(0);

const canPasswordLogin = computed(() => {
  return loginForm.value.account && loginForm.value.password;
});

const canCodeLogin = computed(() => {
  return codeForm.value.phone && codeForm.value.code;
});

const handlePasswordLogin = async () => {
  if (!canPasswordLogin.value || loading.value) return;

  loading.value = true;
  try {
    const res = await login({
      account: loginForm.value.account,
      password: loginForm.value.password
    });
    userStore.setToken(res.accessToken);
    userStore.setUserInfo(res.userInfo);
    uni.showToast({ title: '登录成功', icon: 'success' });
    setTimeout(() => {
      uni.reLaunch({ url: '/pages/index/index' });
    }, 1200);
  } catch (error) {
    console.error('登录失败:', error);
  } finally {
    loading.value = false;
  }
};

const handleCodeLogin = async () => {
  if (!canCodeLogin.value || loading.value) return;

  loading.value = true;
  try {
    // TODO: 调用手机号验证码登录接口（待后台实现）
    uni.showToast({ title: '验证码登录功能待实现', icon: 'none' });
  } catch (error) {
    console.error('登录失败:', error);
  } finally {
    loading.value = false;
  }
};

const sendCode = () => {
  if (!codeForm.value.phone) {
    uni.showToast({ title: '请输入手机号', icon: 'none' });
    return;
  }
  if (!/^1[3-9]\d{9}$/.test(codeForm.value.phone)) {
    uni.showToast({ title: '手机号格式不正确', icon: 'none' });
    return;
  }
  // TODO: 调用发送验证码接口（目前后台只有邮箱验证码，用于管理员登录）
  // 手机号验证码功能待后台实现
  countdown.value = 60;
  const timer = setInterval(() => {
    countdown.value--;
    if (countdown.value <= 0) {
      clearInterval(timer);
    }
  }, 1000);
  uni.showToast({ title: '验证码已发送（测试模式）', icon: 'success' });
};

const handleForgotPassword = () => {
  uni.showToast({ title: '功能开发中', icon: 'none' });
};

const handleSocialLogin = (platform: string) => {
  uni.showToast({ title: `${platform}登录开发中`, icon: 'none' });
};

const goToRegister = () => {
  uni.navigateTo({ url: '/pages/register/index' });
};
</script>

<style lang="scss" scoped>
.login-container {
  min-height: 100vh;
  background-color: #f9f9fe;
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

  .bg-blob {
    position: absolute;
    border-radius: 50%;
    opacity: 0.1;
    filter: blur(240rpx);
  }

  .bg-blob-1 {
    top: -20%;
    left: -20%;
    width: 80%;
    height: 80%;
    background: #0058bc;
  }

  .bg-blob-2 {
    bottom: -20%;
    right: -20%;
    width: 100%;
    height: 100%;
    background: #a1befd;
    opacity: 0.2;
  }
}

.scroll-content {
  height: 100vh;
  position: relative;
  z-index: 1;
}

.main-content {
  max-width: 600rpx;
  margin: 0 auto;
  padding: 96rpx 48rpx;
}

.header-section {
  text-align: center;
  margin-bottom: 96rpx;

  .logo-wrapper {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 128rpx;
    height: 128rpx;
    background: #ffffff;
    border-radius: 32rpx;
    box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04);
    border: 1rpx solid rgba(193, 198, 215, 0.2);
    margin-bottom: 48rpx;
    overflow: hidden;

    .logo-image {
      width: 128rpx;
      height: 128rpx;
    }
  }

  .brand-title {
    display: block;
    font-size: 48rpx;
    font-weight: 700;
    color: #1a1c1f;
    letter-spacing: -2rpx;
    margin-bottom: 16rpx;
    font-family: -apple-system, BlinkMacSystemFont, 'Inter', 'SF Pro Display', sans-serif;
  }

  .brand-subtitle {
    display: block;
    font-size: 28rpx;
    font-weight: 500;
    color: #414755;
    letter-spacing: 1rpx;
  }
}

.glass-card {
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(48rpx);
  -webkit-backdrop-filter: blur(48rpx);
  border-radius: 64rpx;
  padding: 64rpx;
  border: 1rpx solid rgba(193, 198, 215, 0.1);
  box-shadow: 0 24rpx 80rpx rgba(26, 28, 31, 0.04);
}

.tab-bar {
  display: flex;
  gap: 64rpx;
  margin-bottom: 80rpx;
  padding-bottom: 32rpx;
  border-bottom: 1rpx solid rgba(193, 198, 215, 0.2);
  position: relative;

  .tab-item {
    padding-bottom: 32rpx;
    position: relative;
    cursor: pointer;

    .tab-text {
      font-size: 28rpx;
      font-weight: 500;
      color: #414755;
      transition: all 0.3s ease;
    }

    &.active {
      .tab-text {
        font-weight: 700;
        color: #0058bc;
      }

      &::after {
        content: '';
        position: absolute;
        bottom: -32rpx;
        left: 0;
        right: 0;
        height: 4rpx;
        background: #0058bc;
      }
    }
  }
}

.form-area {
  margin-bottom: 80rpx;
}

.input-group {
  margin-bottom: 48rpx;

  .input-label {
    display: block;
    font-size: 24rpx;
    font-weight: 700;
    color: #414755;
    text-transform: uppercase;
    letter-spacing: 2rpx;
    margin-bottom: 12rpx;
    margin-left: 8rpx;
  }

  .password-label-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12rpx;
    margin-left: 8rpx;

    .input-label {
      margin-bottom: 0;
      margin-left: 0;
    }

    .forgot-link {
      font-size: 24rpx;
      font-weight: 700;
      color: #0058bc;
      transition: opacity 0.2s ease;

      &:active {
        opacity: 0.7;
      }
    }
  }

  .input-wrapper {
    background: rgba(226, 226, 231, 0.3);
    border-radius: 48rpx;
    padding: 0 40rpx;
    height: 112rpx;
    display: flex;
    align-items: center;
    transition: all 0.3s ease;

    &:focus-within {
      background: #ffffff;
      box-shadow: 0 0 0 8rpx rgba(0, 88, 188, 0.1);
    }

    .input-field {
      flex: 1;
      font-size: 32rpx;
      color: #1a1c1f;
      height: 100%;
    }

    .placeholder-style {
      color: rgba(113, 119, 134, 0.5);
    }

    &.password-wrapper {
      .visibility-btn {
        padding: 16rpx;
        margin-right: -16rpx;

        .visibility-icon {
          font-size: 36rpx;
        }
      }
    }

    &.phone-wrapper {
      .country-code {
        font-size: 32rpx;
        color: #717786;
        margin-right: 16rpx;
        padding-right: 16rpx;
        border-right: 1rpx solid rgba(193, 198, 215, 0.3);
      }
    }

    &.code-wrapper {
      .send-code-btn {
        margin: 0;
        padding: 16rpx 24rpx;
        font-size: 24rpx;
        font-weight: 600;
        background: rgba(0, 88, 188, 0.1);
        color: #0058bc;
        border-radius: 32rpx;
        border: none;
        line-height: 1.2;
        transition: all 0.2s ease;

        &:disabled {
          opacity: 0.4;
        }

        &::after {
          border: none;
        }

        &:active:not(:disabled) {
          background: rgba(0, 88, 188, 0.15);
        }
      }
    }
  }
}

.login-button {
  width: 100%;
  height: 112rpx;
  background: linear-gradient(135deg, #0058bc 0%, #0070eb 100%);
  color: #ffffff;
  border-radius: 48rpx;
  padding: 0;
  font-size: 32rpx;
  font-weight: 600;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 16rpx 48rpx rgba(0, 88, 188, 0.2);
  transition: all 0.2s ease;

  &::after {
    border: none;
  }

  &:active {
    transform: scale(0.98);
  }

  &.disabled {
    opacity: 0.4;
    box-shadow: none;
  }

  .button-text {
    font-size: 32rpx;
    font-weight: 600;
    letter-spacing: 1rpx;
  }
}

.divider-section {
  position: relative;
  text-align: center;
  margin: 80rpx 0;
  display: flex;
  align-items: center;
  gap: 24rpx;

  .divider-line {
    flex: 1;
    height: 1rpx;
    background: rgba(193, 198, 215, 0.3);
  }

  .divider-text {
    font-size: 22rpx;
    font-weight: 700;
    color: #717786;
    text-transform: uppercase;
    letter-spacing: 3rpx;
    padding: 0 32rpx;
  }
}

.social-login-area {
  display: flex;
  justify-content: center;
  gap: 48rpx;

  .social-button {
    width: 96rpx;
    height: 96rpx;
    border-radius: 48rpx;
    background: #f3f3f8;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;

    &:active {
      background: #e8e8ed;
    }

    .social-icon {
      font-size: 32rpx;
      font-weight: 600;
      color: #414755;
    }
  }
}

.footer-section {
  text-align: center;
  margin-top: 96rpx;

  .register-prompt {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8rpx;
    margin-bottom: 64rpx;

    .prompt-text {
      font-size: 28rpx;
      font-weight: 500;
      color: #414755;
    }

    .register-link {
      font-size: 28rpx;
      font-weight: 700;
      color: #0058bc;
    }

    .register-arrow {
      font-size: 28rpx;
      color: #0058bc;
      font-weight: 400;
    }
  }

  .agreement-text {
    font-size: 20rpx;
    color: #717786;
    line-height: 1.6;
    padding: 0 64rpx;

    .agreement-link {
      text-decoration: underline;
    }
  }
}
</style>
