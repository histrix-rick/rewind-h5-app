<template>
  <view class="register-container">
    <!-- 背景渐变装饰 -->
    <view class="bg-decoration">
      <view class="bg-circle bg-circle-1"></view>
      <view class="bg-circle bg-circle-2"></view>
    </view>

    <scroll-view class="scroll-content" scroll-y>
      <!-- 顶部导航 -->
      <view class="nav-bar">
        <view class="back-btn" @click="goBack">
          <text class="back-icon">←</text>
        </view>
      </view>

      <!-- Logo区域 -->
      <view class="logo-section">
        <image class="logo-image" src="/static/LOGO.png" mode="aspectFit" />
      </view>

      <!-- 标题区域 -->
      <view class="header-section">
        <text class="header-title">开启记忆之旅</text>
        <text class="header-subtitle">成为先行者，探索你的无限可能</text>
      </view>

      <!-- 注册表单卡片 -->
      <view class="register-card">
        <!-- 实名认证提示 -->
        <view class="auth-notice">
          <text class="notice-icon">🔐</text>
          <text class="notice-text">需要实名认证以开启白日梦</text>
        </view>

        <!-- 用户名 -->
        <view class="input-wrapper">
          <text class="input-icon">👤</text>
          <input
            class="input-field"
            v-model="registerForm.username"
            type="text"
            placeholder="创建用户名"
            placeholder-class="input-placeholder"
          />
        </view>

        <!-- 密码 -->
        <view class="input-wrapper">
          <text class="input-icon">🔒</text>
          <input
            class="input-field"
            v-model="registerForm.password"
            :type="showPassword ? 'text' : 'password'"
            placeholder="设置密码"
            placeholder-class="input-placeholder"
          />
          <text class="toggle-password" @click="showPassword = !showPassword">
            {{ showPassword ? '👁️' : '👁️‍🗨️' }}
          </text>
        </view>

        <!-- 确认密码 -->
        <view class="input-wrapper">
          <text class="input-icon">🔐</text>
          <input
            class="input-field"
            v-model="registerForm.confirmPassword"
            :type="showConfirmPassword ? 'text' : 'password'"
            placeholder="确认密码"
            placeholder-class="input-placeholder"
          />
          <text class="toggle-password" @click="showConfirmPassword = !showConfirmPassword">
            {{ showConfirmPassword ? '👁️' : '👁️‍🗨️' }}
          </text>
        </view>

        <!-- 真实姓名 -->
        <view class="input-wrapper">
          <text class="input-icon">📛</text>
          <input
            class="input-field"
            v-model="registerForm.realName"
            type="text"
            placeholder="真实姓名"
            placeholder-class="input-placeholder"
          />
        </view>

        <!-- 身份证号 -->
        <view class="input-wrapper">
          <text class="input-icon">🪪</text>
          <input
            class="input-field"
            v-model="registerForm.idCardNo"
            type="idcard"
            placeholder="身份证号码"
            placeholder-class="input-placeholder"
            maxlength="18"
          />
        </view>

        <!-- 手机号 -->
        <view class="input-wrapper">
          <text class="input-icon">📱</text>
          <input
            class="input-field"
            v-model="registerForm.phone"
            type="number"
            placeholder="手机号（选填）"
            placeholder-class="input-placeholder"
            maxlength="11"
          />
        </view>

        <!-- 邮箱 -->
        <view class="input-wrapper">
          <text class="input-icon">📧</text>
          <input
            class="input-field"
            v-model="registerForm.email"
            type="email"
            placeholder="电子邮箱（选填）"
            placeholder-class="input-placeholder"
          />
        </view>

        <!-- 协议同意 -->
        <view class="agreement-section">
          <view class="checkbox-wrapper" @click="agreeToTerms = !agreeToTerms">
            <view class="checkbox" :class="{ checked: agreeToTerms }">
              <text v-if="agreeToTerms" class="check-icon">✓</text>
            </view>
          </view>
          <text class="agreement-text">
            我已阅读并同意
            <text class="agreement-link">《用户协议》</text>
            和
            <text class="agreement-link">《隐私政策》</text>
          </text>
        </view>

        <!-- 注册按钮 -->
        <button
          class="register-btn"
          :class="{ disabled: !canRegister }"
          :disabled="!canRegister || loading"
          @click="handleRegister"
        >
          {{ loading ? '注册中...' : '启动存档协议' }}
          <text class="btn-arrow">→</text>
        </button>
      </view>

      <!-- 底部登录引导 -->
      <view class="footer-section">
        <text class="footer-text">已有访问权限？</text>
        <text class="login-btn" @click="goToLogin">立即登录</text>
      </view>

      <view class="bottom-space"></view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { register } from '@/api/auth';
import { useUserStore } from '@/stores/user';

const userStore = useUserStore();

// 表单数据 - 实名认证
const registerForm = ref({
  username: '',
  password: '',
  confirmPassword: '',
  realName: '',
  idCardNo: '',
  phone: '',
  email: ''
});

const showPassword = ref(false);
const showConfirmPassword = ref(false);
const agreeToTerms = ref(false);
const loading = ref(false);

// 身份证号验证
const validateIdCard = (idCard: string): boolean => {
  const reg = /^[1-9]\d{5}(18|19|20)\d{2}((0[1-9])|(1[0-2]))(([0-2][1-9])|10|20|30|31)\d{3}[0-9Xx]$/;
  return reg.test(idCard);
};

// 是否可以注册
const canRegister = computed(() => {
  return (
    registerForm.value.username &&
    registerForm.value.password &&
    registerForm.value.confirmPassword &&
    registerForm.value.realName &&
    registerForm.value.idCardNo &&
    registerForm.value.password === registerForm.value.confirmPassword &&
    validateIdCard(registerForm.value.idCardNo) &&
    agreeToTerms.value
  );
});

// 处理注册
const handleRegister = async () => {
  if (!canRegister.value || loading.value) return;

  // 验证密码
  if (registerForm.value.password.length < 6) {
    uni.showToast({ title: '密码至少6位', icon: 'none' });
    return;
  }

  // 验证身份证
  if (!validateIdCard(registerForm.value.idCardNo)) {
    uni.showToast({ title: '请输入正确的身份证号', icon: 'none' });
    return;
  }

  loading.value = true;
  try {
    const res = await register({
      username: registerForm.value.username,
      password: registerForm.value.password,
      confirmPassword: registerForm.value.confirmPassword,
      realName: registerForm.value.realName,
      idCardNo: registerForm.value.idCardNo,
      phone: registerForm.value.phone || undefined,
      email: registerForm.value.email || undefined
    });
    userStore.setToken(res.accessToken);
    userStore.setUserInfo(res.userInfo);
    uni.showToast({ title: '注册成功', icon: 'success' });
    setTimeout(() => {
      uni.reLaunch({ url: '/pages/index/index' });
    }, 1500);
  } catch (error) {
    console.error('注册失败:', error);
  } finally {
    loading.value = false;
  }
};

// 返回上一页
const goBack = () => {
  uni.navigateBack();
};

// 跳转到登录页
const goToLogin = () => {
  uni.navigateBack();
};
</script>

<style lang="scss" scoped>
.register-container {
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

.nav-bar {
  padding: 80rpx 32rpx 24rpx;

  .back-btn {
    width: 80rpx;
    height: 80rpx;
    border-radius: 50%;
    background: #f5f4ec;
    display: flex;
    align-items: center;
    justify-content: center;

    .back-icon {
      font-size: 40rpx;
      color: #1b1c17;
      font-weight: 600;
    }
  }
}

.logo-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20rpx 0 40rpx;

  .logo-image {
    width: 160rpx;
    height: 160rpx;
  }
}

.header-section {
  padding: 0 32rpx 48rpx;

  .header-title {
    display: block;
    font-size: 56rpx;
    font-weight: 800;
    color: #1b1c17;
    margin-bottom: 16rpx;
  }

  .header-subtitle {
    display: block;
    font-size: 28rpx;
    color: #564338;
  }
}

.register-card {
  margin: 0 32rpx;
  padding: 48rpx 40rpx;
  background: #f5f4ec;
  border-radius: 48rpx;
}

.auth-notice {
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 20rpx 24rpx;
  background: rgba(155, 69, 0, 0.1);
  border-radius: 24rpx;
  margin-bottom: 32rpx;

  .notice-icon {
    font-size: 32rpx;
  }

  .notice-text {
    font-size: 26rpx;
    color: #9b4500;
    font-weight: 500;
  }
}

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

  .input-field,
  .picker-field {
    flex: 1;
    font-size: 32rpx;
    color: #1b1c17;
  }

  .picker-field {
    color: #1b1c17;

    &:empty {
      color: #564338;
      opacity: 0.6;
    }
  }

  .input-placeholder {
    color: #564338;
    opacity: 0.6;
  }

  .toggle-password {
    font-size: 36rpx;
    padding: 8rpx;
  }
}

.agreement-section {
  display: flex;
  align-items: flex-start;
  gap: 16rpx;
  margin: 8rpx 0 40rpx;

  .checkbox-wrapper {
    padding-top: 4rpx;
  }

  .checkbox {
    width: 36rpx;
    height: 36rpx;
    border-radius: 8rpx;
    border: 3rpx solid #ddc1b3;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;

    &.checked {
      background: #9b4500;
      border-color: #9b4500;
    }

    .check-icon {
      font-size: 24rpx;
      color: #ffffff;
      font-weight: 700;
    }
  }

  .agreement-text {
    flex: 1;
    font-size: 24rpx;
    color: #564338;
    line-height: 1.6;

    .agreement-link {
      color: #9b4500;
      font-weight: 600;
    }
  }
}

.register-btn {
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

.footer-section {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  padding: 48rpx 32rpx 40rpx;

  .footer-text {
    font-size: 28rpx;
    color: #1b1c17;
  }

  .login-btn {
    font-size: 30rpx;
    color: #9b4500;
    font-weight: 700;
  }
}

.bottom-space {
  height: 80rpx;
}
</style>
