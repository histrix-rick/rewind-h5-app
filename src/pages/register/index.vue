<template>
  <view class="register-container">
    <!-- 背景装饰 -->
    <view class="background-decoration">
      <view class="glow-1"></view>
      <view class="glow-2"></view>
    </view>

    <main class="main-content">
      <!-- 状态1: 未实名认证 -->
      <template v-if="verificationStatus === 'unverified'">
        <!-- Hero Section -->
        <section class="hero-section">
          <h1 class="hero-title">注册</h1>
          <p class="hero-subtitle">
            成为白日梦想家，探索你的无限可能
          </p>
        </section>

        <!-- 实名认证按钮 -->
        <section class="cta-section">
          <button class="verify-button" @click="showVerificationModal = true">
            <view class="verify-button-content">
              <view class="verify-icon-wrapper">
                <text class="material-icon">verified_user</text>
              </view>
              <text class="verify-button-text">开始实名认证</text>
            </view>
            <text class="material-icon chevron">chevron_right</text>
          </button>
          <view class="verify-hint">
            <text class="material-icon small">lock</text>
            <text class="hint-text">请先完成实名认证以解锁账户注册</text>
          </view>
        </section>

        <!-- 禁用的表单卡片 -->
        <view class="form-card disabled-card">
          <view class="disabled-overlay"></view>
          <form class="register-form disabled-form">
            <!-- 身份信息组 -->
            <view class="form-group">
              <label class="input-label">
                <text class="label-text">账号</text>
                <input
                  class="input-field"
                  disabled
                  placeholder="选择一个唯一的用户名"
                  type="text"
                />
              </label>
              <view class="input-row">
                <label class="input-label half">
                  <text class="label-text">密码</text>
                  <input
                    class="input-field"
                    disabled
                    placeholder="••••••••"
                    type="password"
                  />
                </label>
                <label class="input-label half">
                  <text class="label-text">确认密码</text>
                  <input
                    class="input-field"
                    disabled
                    placeholder="••••••••"
                    type="password"
                  />
                </label>
              </view>
            </view>

            <view class="form-spacer"></view>

            <!-- 联系方式组 -->
            <view class="form-group">
              <label class="input-label">
                <view class="label-row">
                  <text class="label-text">手机号</text>
                  <text class="optional-tag">OPTIONAL</text>
                </view>
                <input
                  class="input-field"
                  disabled
                  placeholder="+86 1XX XXXX XXXX"
                  type="tel"
                />
              </label>
              <label class="input-label">
                <view class="label-row">
                  <text class="label-text">邮箱</text>
                  <text class="optional-tag">OPTIONAL</text>
                </view>
                <input
                  class="input-field"
                  disabled
                  placeholder="hello@example.com"
                  type="email"
                />
              </label>
            </view>

            <!-- 协议 -->
            <view class="agreement-section">
              <label class="agreement-label">
                <view class="checkbox-wrapper">
                  <checkbox class="agreement-checkbox" disabled />
                </view>
                <text class="agreement-text">
                  我同意关于我个人数据的
                  <text class="link-text">服务协议</text>和
                  <text class="link-text">隐私政策</text>。
                </text>
              </label>
            </view>

            <!-- 创建账户按钮 -->
            <button class="create-button disabled" disabled type="button">
              创建账户
            </button>
          </form>
        </view>
      </template>

      <!-- 状态2: 认证成功 -->
      <template v-else-if="verificationStatus === 'verified'">
        <!-- 成功头部 -->
        <header class="success-header">
          <view class="success-icon-wrapper">
            <text class="material-icon success-icon">verified</text>
          </view>
          <h1 class="success-title">完善个人资料</h1>
          <p class="success-subtitle">实名认证已通过。请设置您的账户信息以完成注册。</p>
        </header>

        <!-- 表单区域 -->
        <view class="form-section">
          <!-- 已验证身份卡片 -->
          <section class="verified-card-section">
            <view class="verified-card">
              <h2 class="verified-card-title">已验证身份</h2>
              <view class="verified-info-list">
                <view class="verified-info-item">
                  <view class="info-label-group">
                    <text class="info-label">真实姓名</text>
                    <text class="info-value">{{ verifiedName }}</text>
                  </view>
                  <text class="material-icon check-icon">check_circle</text>
                </view>
                <view class="verified-info-item">
                  <view class="info-label-group">
                    <text class="info-label">身份证号</text>
                    <text class="info-value">{{ maskedIdCard }}</text>
                  </view>
                  <text class="material-icon check-icon">check_circle</text>
                </view>
              </view>
            </view>
          </section>

          <!-- 注册表单 -->
          <form class="active-form" @submit.prevent="handleRegister">
            <!-- 用户名 -->
            <view class="active-input-group">
              <text class="active-label">用户名</text>
              <input
                class="active-input"
                v-model="registerForm.username"
                placeholder="选择一个唯一的用户名"
                type="text"
              />
            </view>

            <!-- 密码组 -->
            <view class="password-section">
              <view class="active-input-group">
                <text class="active-label">密码</text>
                <view class="password-input-wrapper">
                  <input
                    class="active-input password-input"
                    v-model="registerForm.password"
                    :type="showPassword ? 'text' : 'password'"
                    placeholder="至少 8 位字符"
                  />
                  <button class="visibility-button" type="button" @click="showPassword = !showPassword">
                    <text class="material-icon">{{ showPassword ? 'visibility_off' : 'visibility' }}</text>
                  </button>
                </view>
              </view>
              <view class="active-input-group">
                <text class="active-label">确认密码</text>
                <input
                  class="active-input"
                  v-model="registerForm.confirmPassword"
                  :type="showConfirmPassword ? 'text' : 'password'"
                  placeholder="重复密码"
                />
              </view>
            </view>

            <!-- 手机号 -->
            <view class="active-input-group">
              <text class="active-label">手机号码</text>
              <view class="phone-input-wrapper">
                <view class="country-code">+86</view>
                <input
                  class="active-input phone-input"
                  v-model="registerForm.phone"
                  placeholder="138 0000 0000"
                  type="tel"
                  maxlength="11"
                />
              </view>
            </view>

            <!-- 邮箱 -->
            <view class="active-input-group">
              <text class="active-label">电子邮箱</text>
              <input
                class="active-input"
                v-model="registerForm.email"
                placeholder="name@example.com"
                type="email"
              />
            </view>

            <!-- 协议 -->
            <view class="active-agreement">
              <checkbox
                class="terms-checkbox"
                v-model="agreeToTerms"
              />
              <label class="terms-label" for="terms">
                <text class="terms-text">
                  我同意
                  <text class="terms-link">服务协议</text>和
                  <text class="terms-link">隐私政策</text>。
                </text>
              </label>
            </view>

            <!-- 创建账户按钮 -->
            <view class="submit-section">
              <button
                class="submit-button"
                :class="{ disabled: !canSubmit }"
                :disabled="!canSubmit || loading"
                type="submit"
              >
                <text class="submit-text">创建账户</text>
                <text class="material-icon submit-arrow">arrow_forward</text>
              </button>
            </view>
          </form>
        </view>

        <!-- 底部帮助 -->
        <footer class="help-footer">
          <text class="help-text">需要帮助？</text>
          <text class="help-link">联系支持</text>
        </footer>
      </template>

      <!-- 已有账号 -->
      <view class="login-link-section" v-if="verificationStatus === 'unverified'">
        <text class="login-link-text">已有账号？</text>
        <text class="login-link" @click="goToLogin">点击登录</text>
      </view>
    </main>

    <!-- 实名认证弹框 -->
    <view class="modal-overlay" v-if="showVerificationModal" @click="closeVerificationModal">
      <view class="verification-modal" @click.stop>
        <!-- 弹框头部 -->
        <view class="modal-header">
          <view class="modal-icon-wrapper">
            <text class="material-icon modal-icon">verified_user</text>
          </view>
          <h2 class="modal-title">实名认证</h2>
          <p class="modal-subtitle">请填写您的真实身份信息，以确保账户安全并解锁更多功能。</p>
        </view>

        <!-- 弹框内容 -->
        <view class="modal-content">
          <!-- 姓名 -->
          <view class="modal-input-group">
            <text class="modal-label">真实姓名</text>
            <view class="modal-input-wrapper">
              <input
                class="modal-input"
                v-model="verificationForm.name"
                placeholder="输入您的真实姓名"
                type="text"
                @input="handleNameInput"
              />
              <view class="input-focus-border"></view>
            </view>
          </view>

          <!-- 身份证号 -->
          <view class="modal-input-group">
            <text class="modal-label">身份证号码</text>
            <view class="modal-input-wrapper">
              <input
                class="modal-input"
                v-model="verificationForm.idCard"
                placeholder="输入18位身份证号码"
                type="text"
                maxlength="18"
                @input="handleIdCardInput"
              />
              <view class="input-focus-border"></view>
            </view>
          </view>

          <!-- 提示信息 -->
          <view class="modal-info">
            <text class="material-icon info-icon">info</text>
            <text class="modal-info-text">
              我们将按照《隐私政策》保护您的个人信息，信息仅用于身份核验。
            </text>
          </view>
        </view>

        <!-- 弹框按钮 -->
        <view class="modal-footer">
          <button class="modal-button cancel" type="button" @click="closeVerificationModal">
            取消
          </button>
          <button class="modal-button confirm" type="button" @click="handleVerify">
            立即验证
          </button>
        </view>
      </view>
    </view>

    <!-- 验证失败弹框 -->
    <view class="alert-overlay" v-if="showFailureAlert">
      <view class="failure-alert">
        <view class="alert-content">
          <h3 class="alert-title">验证失败</h3>
          <p class="alert-message">信息不匹配，请核对并重试。</p>
        </view>
        <view class="alert-divider"></view>
        <button class="alert-button" type="button" @click="showFailureAlert = false">
          再试一次
        </button>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { register, verifyRealName } from '@/api/auth';
import { useUserStore } from '@/stores/user';

const userStore = useUserStore();

// 验证状态: 'unverified' | 'verifying' | 'failed' | 'verified'
const verificationStatus = ref<'unverified' | 'verifying' | 'verified'>('unverified');
const showVerificationModal = ref(false);
const showFailureAlert = ref(false);

// 实名认证表单
const verificationForm = ref({
  name: '',
  idCard: ''
});

// 已验证信息
const verifiedName = ref('JASON CHEN');
const maskedIdCard = ref('•••• •••• •••• 8821');

// 注册表单
const registerForm = ref({
  username: '',
  password: '',
  confirmPassword: '',
  phone: '',
  email: ''
});

const showPassword = ref(false);
const showConfirmPassword = ref(false);
const agreeToTerms = ref(false);
const loading = ref(false);

const canSubmit = computed(() => {
  return (
    registerForm.value.username &&
    registerForm.value.password &&
    registerForm.value.confirmPassword &&
    registerForm.value.password === registerForm.value.confirmPassword &&
    registerForm.value.password.length >= 8 &&
    agreeToTerms.value
  );
});

const closeVerificationModal = () => {
  showVerificationModal.value = false;
  verificationForm.value = { name: '', idCard: '' };
};

// 姓名输入校验
const handleNameInput = (e: any) => {
  let value = e.detail.value;
  // 只允许中文字符、英文字母、空格、点（用于名字中间的点）
  value = value.replace(/[^\u4e00-\u9fa5a-zA-Z·\s]/g, '');
  // 限制长度20字符
  if (value.length > 20) {
    value = value.slice(0, 20);
  }
  verificationForm.value.name = value;
};

// 身份证输入校验
const handleIdCardInput = (e: any) => {
  let value = e.detail.value;
  // 只允许数字和X/x
  value = value.toUpperCase().replace(/[^0-9X]/g, '');
  // 限制长度18字符
  if (value.length > 18) {
    value = value.slice(0, 18);
  }
  verificationForm.value.idCard = value;
};

// 身份证格式验证
const validateIdCard = (idCard: string): boolean => {
  const reg = /^[1-9]\d{5}(18|19|20)\d{2}((0[1-9])|(1[0-2]))(([0-2][1-9])|10|20|30|31)\d{3}[0-9Xx]$/;
  return reg.test(idCard);
};

const handleVerify = async () => {
  if (!verificationForm.value.name || !verificationForm.value.idCard) {
    uni.showToast({ title: '请填写完整信息', icon: 'none' });
    return;
  }

  // 身份证格式验证
  if (!validateIdCard(verificationForm.value.idCard)) {
    showFailureAlert.value = true;
    return;
  }

  verificationStatus.value = 'verifying';

  try {
    // 调用后台实名认证接口
    const res = await verifyRealName({
      realName: verificationForm.value.name,
      idCardNo: verificationForm.value.idCard
    });

    if (res.passed) {
      // 验证成功
      verifiedName.value = verificationForm.value.name.toUpperCase();
      maskedIdCard.value = '•••• •••• •••• ' + verificationForm.value.idCard.slice(-4);
      verificationStatus.value = 'verified';
      showVerificationModal.value = false;
      uni.showToast({ title: '实名认证成功', icon: 'success' });
    } else {
      // 验证失败
      verificationStatus.value = 'unverified';
      showFailureAlert.value = true;
    }
  } catch (error) {
    console.error('实名认证失败:', error);
    verificationStatus.value = 'unverified';
    showFailureAlert.value = true;
  }
};

const handleRegister = async () => {
  if (!canSubmit.value || loading.value) return;

  loading.value = true;
  try {
    const res = await register({
      username: registerForm.value.username,
      password: registerForm.value.password,
      confirmPassword: registerForm.value.confirmPassword,
      realName: verificationForm.value.name,
      idCardNo: verificationForm.value.idCard,
      phone: registerForm.value.phone || undefined,
      email: registerForm.value.email || undefined
    });
    userStore.setToken(res.accessToken);
    userStore.setUserInfo(res.userInfo);
    uni.showToast({ title: '注册成功', icon: 'success' });
    setTimeout(() => {
      uni.reLaunch({ url: '/pages/index/index' });
    }, 1200);
  } catch (error) {
    console.error('注册失败:', error);
    // 如果是实名认证失败，显示失败弹框
    showFailureAlert.value = true;
  } finally {
    loading.value = false;
  }
};

const goToLogin = () => {
  uni.navigateBack();
};
</script>

<style lang="scss" scoped>
.register-container {
  min-height: 100vh;
  background-color: #F2F2F7;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'SF Pro Display', system-ui, sans-serif;
  position: relative;
  overflow-x: hidden;
}

// Material Icons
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

.material-icon.small {
  font-size: 36rpx;
}

.material-icon.chevron {
  font-size: 48rpx;
}

// 背景装饰
.background-decoration {
  position: fixed;
  top: 0;
  right: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
  pointer-events: none;

  .glow-1 {
    position: absolute;
    top: -10%;
    right: -10%;
    width: 500px;
    height: 500px;
    border-radius: 9999px;
    background: radial-gradient(circle, rgba(0, 88, 188, 0.2) 0%, rgba(249, 249, 254, 0) 70%);
    filter: blur(120px);
    opacity: 0.6;
  }

  .glow-2 {
    position: absolute;
    bottom: -5%;
    left: -5%;
    width: 400px;
    height: 300px;
    border-radius: 9999px;
    background: radial-gradient(circle, rgba(161, 190, 253, 0.3) 0%, rgba(249, 249, 254, 0) 70%);
    filter: blur(100px);
    opacity: 0.5;
  }
}

.main-content {
  padding: 48rpx 48rpx 48rpx;
  max-width: 750rpx;
  margin: 0 auto;
  padding-top: 96rpx;
}

// Hero Section
.hero-section {
  margin-bottom: 80rpx;
}

.hero-title {
  font-size: 112rpx;
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.02em;
  color: #1a1c1f;
  margin: 0 0 16rpx 0;
}

.hero-subtitle {
  font-size: 36rpx;
  font-weight: 500;
  color: #414755;
  opacity: 0.8;
  line-height: 1.4;
  margin: 0;
}

// CTA Section
.cta-section {
  margin-bottom: 64rpx;
}

.verify-button {
  width: 100%;
  background: linear-gradient(135deg, #0058bc 0%, #0070eb 100%);
  color: #ffffff;
  border-radius: 32rpx;
  padding: 40rpx 48rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 12rpx 40rpx rgba(0, 88, 188, 0.15);
  border: none;
  position: relative;
  overflow: hidden;

  &:active {
    transform: scale(0.98);
  }

  &::after {
    border: none;
  }
}

.verify-button-content {
  display: flex;
  align-items: center;
  gap: 32rpx;
}

.verify-icon-wrapper {
  background: rgba(255, 255, 255, 0.2);
  padding: 16rpx;
  border-radius: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;

  .material-icon {
    color: #ffffff;
    font-variation-settings: 'FILL' 1;
  }
}

.verify-button-text {
  font-size: 36rpx;
  font-weight: 600;
  color: #ffffff;
}

.verify-hint {
  margin-top: 32rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16rpx;
  color: rgba(0, 88, 188, 0.7);

  .material-icon {
    font-variation-settings: 'FILL' 1;
  }
}

.hint-text {
  font-size: 28rpx;
  font-weight: 500;
}

// Form Card
.form-card {
  background: #ffffff;
  border-radius: 32rpx;
  padding: 64rpx;
  border: 1rpx solid rgba(193, 198, 215, 0.3);
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.04);
  position: relative;
  overflow: hidden;
}

.disabled-card {
  .disabled-overlay {
    position: absolute;
    inset: 0;
    background: rgba(255, 255, 255, 0.4);
    z-index: 10;
    pointer-events: none;
  }
}

.disabled-form {
  opacity: 0.4;
  pointer-events: none;
}

.form-group {
  margin-bottom: 32rpx;
}

.input-label {
  display: block;
  margin-bottom: 16rpx;
}

.label-text {
  font-size: 24rpx;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: #414755;
  padding: 0 8rpx;
}

.label-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 8rpx;
  margin-bottom: 16rpx;
}

.optional-tag {
  font-size: 22rpx;
  color: #717786;
  font-weight: 500;
}

.input-field {
  width: 100%;
  background: rgba(226, 226, 231, 0.4);
  border: none;
  border-radius: 32rpx;
  padding: 32rpx 40rpx;
  font-size: 32rpx;
  color: #1a1c1f;
  transition: all 0.2s ease;

  &::placeholder {
    color: rgba(65, 71, 85, 0.5);
  }
}

.input-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 32rpx;

  .input-label.half {
    width: 100%;
  }
}

.form-spacer {
  height: 32rpx;
}

.agreement-section {
  padding-top: 48rpx;
}

.agreement-label {
  display: flex;
  align-items: flex-start;
  gap: 24rpx;
}

.checkbox-wrapper {
  padding-top: 8rpx;
}

.agreement-text {
  font-size: 28rpx;
  color: #414755;
  line-height: 1.5;
}

.link-text {
  color: #0058bc;
  font-weight: 600;
}

.create-button {
  width: 100%;
  background: #e8e8ed;
  color: rgba(0, 88, 188, 0.4);
  border-radius: 32rpx;
  padding: 40rpx 0;
  font-size: 36rpx;
  font-weight: 700;
  margin-top: 32rpx;
  border: none;

  &::after {
    border: none;
  }

  &.disabled {
    cursor: not-allowed;
  }
}

// 登录链接
.login-link-section {
  text-align: center;
  margin-top: 64rpx;
}

.login-link-text {
  font-size: 28rpx;
  color: #414755;
  font-weight: 500;
}

.login-link {
  color: #0058bc;
  font-weight: 700;
  margin-left: 8rpx;
}

// ========== 认证成功状态 ==========

.success-header {
  margin-bottom: 80rpx;
  text-align: center;
}

.success-icon-wrapper {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 128rpx;
  height: 128rpx;
  background: rgba(0, 88, 188, 0.1);
  border-radius: 9999px;
  margin-bottom: 48rpx;

  .success-icon {
    color: #0058bc;
    font-size: 96rpx;
    font-variation-settings: 'FILL' 1;
  }
}

.success-title {
  font-size: 64rpx;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: #1a1c1f;
  line-height: 1.2;
  margin: 0 0 16rpx 0;
}

.success-subtitle {
  font-size: 32rpx;
  color: #414755;
  line-height: 1.6;
  margin: 0;
}

.form-section {
  margin-bottom: 48rpx;
}

// 已验证身份卡片
.verified-card-section {
  margin-bottom: 48rpx;
  background: rgba(226, 226, 231, 0.3);
  padding: 8rpx;
  border-radius: 24rpx;
}

.verified-card {
  background: #ffffff;
  border-radius: 32rpx;
  padding: 48rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.04);
}

.verified-card-title {
  font-size: 24rpx;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: #0058bc;
  margin: 0 0 32rpx 0;
}

.verified-info-list {
  display: flex;
  flex-direction: column;
  gap: 32rpx;
}

.verified-info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;

  &:first-child {
    padding-bottom: 24rpx;
    border-bottom: 1rpx solid #e2e2e7;
  }

  &:last-child {
    padding-top: 8rpx;
  }

  .check-icon {
    color: #0058bc;
    font-variation-settings: 'FILL' 1;
  }
}

.info-label-group {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.info-label {
  font-size: 24rpx;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: #414755;
  opacity: 0.6;
}

.info-value {
  font-size: 36rpx;
  font-weight: 500;
  color: #1a1c1f;
  opacity: 0.7;
}

// 活跃表单
.active-form {
  display: flex;
  flex-direction: column;
  gap: 40rpx;
}

.active-input-group {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.active-label {
  padding: 0 16rpx;
  font-size: 24rpx;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: #414755;
}

.active-input {
  width: 100%;
  height: 112rpx;
  background: rgba(226, 226, 231, 0.4);
  border: none;
  border-radius: 24rpx;
  padding: 0 48rpx;
  font-size: 32rpx;
  color: #1a1c1f;
  transition: all 0.2s ease;

  &:focus {
    background: #ffffff;
    box-shadow: 0 0 0 6rpx rgba(0, 88, 188, 0.2);
  }

  &::placeholder {
    color: rgba(65, 71, 85, 0.5);
  }
}

.password-section {
  display: grid;
  grid-template-columns: 1fr;
  gap: 32rpx;
}

.password-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.password-input {
  padding-right: 120rpx;
}

.visibility-button {
  position: absolute;
  right: 32rpx;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  padding: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #414755;

  &::after {
    border: none;
  }

  .material-icon {
    font-size: 48rpx;
  }
}

.phone-input-wrapper {
  display: flex;
  gap: 16rpx;
  align-items: center;
}

.country-code {
  flex-shrink: 0;
  width: 120rpx;
  height: 112rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(226, 226, 231, 0.4);
  border-radius: 24rpx;
  font-size: 32rpx;
  color: #414755;
  font-weight: 500;
}

.phone-input {
  flex: 1;
}

.active-agreement {
  display: flex;
  align-items: flex-start;
  gap: 24rpx;
  padding: 16rpx 8rpx;
}

.terms-text {
  font-size: 28rpx;
  color: #414755;
  line-height: 1.4;
}

.terms-link {
  color: #0058bc;
  font-weight: 600;
}

.submit-section {
  padding-top: 48rpx;
}

.submit-button {
  width: 100%;
  height: 120rpx;
  background: linear-gradient(135deg, #0058bc 0%, #0070eb 100%);
  color: #ffffff;
  border-radius: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16rpx;
  box-shadow: 0 12rpx 40rpx rgba(0, 88, 188, 0.2);
  border: none;

  &:active {
    transform: scale(0.98);
  }

  &::after {
    border: none;
  }

  &.disabled {
    background: #e8e8ed;
    color: rgba(0, 88, 188, 0.4);
    box-shadow: none;
  }
}

.submit-text {
  font-size: 28rpx;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.submit-arrow {
  font-size: 48rpx;
  transition: transform 0.2s ease;
}

.submit-button:active .submit-arrow {
  transform: translateX(8rpx);
}

.help-footer {
  text-align: center;
  margin-top: auto;
  padding-top: 80rpx;
}

.help-text {
  font-size: 28rpx;
  color: #414755;
}

.help-link {
  font-size: 28rpx;
  color: #0058bc;
  font-weight: 500;
}

// ========== 实名认证弹框 ==========

.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48rpx;
  background: rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(4rpx);
}

.verification-modal {
  width: 100%;
  max-width: 600rpx;
  background: #f9f9fe;
  border-radius: 24rpx;
  overflow: hidden;
  box-shadow: 0 12rpx 40rpx rgba(26, 28, 31, 0.06);
  border: 1rpx solid rgba(255, 255, 255, 0.2);
}

.modal-header {
  padding: 64rpx 64rpx 32rpx;
  text-align: center;
}

.modal-icon-wrapper {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 128rpx;
  height: 128rpx;
  border-radius: 9999px;
  background: #d8e2ff;
  margin-bottom: 32rpx;

  .modal-icon {
    color: #0058bc;
    font-size: 96rpx;
    font-variation-settings: 'FILL' 1;
  }
}

.modal-title {
  font-size: 48rpx;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: #1a1c1f;
  margin: 0 0 16rpx 0;
}

.modal-subtitle {
  font-size: 32rpx;
  color: #414755;
  line-height: 1.6;
  margin: 0;
}

.modal-content {
  padding: 32rpx 64rpx;
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.modal-input-group {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.modal-label {
  font-size: 24rpx;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: #414755;
  padding: 0 8rpx;
}

.modal-input-wrapper {
  position: relative;
}

.modal-input {
  width: 100%;
  background: rgba(226, 226, 231, 0.4);
  border: none;
  border-radius: 16rpx;
  padding: 28rpx 32rpx;
  font-size: 32rpx;
  color: #1a1c1f;
  transition: all 0.2s ease;

  &::placeholder {
    color: rgba(65, 71, 85, 0.5);
  }
}

.input-focus-border {
  position: absolute;
  inset: 0;
  border: 2rpx solid transparent;
  border-radius: 16rpx;
  pointer-events: none;
  transition: border-color 0.2s ease;
}

.modal-input:focus + .input-focus-border {
  border-color: rgba(0, 88, 188, 0.2);
}

.modal-info {
  display: flex;
  align-items: flex-start;
  gap: 12rpx;
  margin-top: 32rpx;
  padding: 0 8rpx;

  .info-icon {
    color: #414755;
    margin-top: 4rpx;
    flex-shrink: 0;
  }
}

.modal-info-text {
  font-size: 24rpx;
  color: #414755;
  line-height: 1.4;
}

.modal-footer {
  padding: 48rpx 64rpx 64rpx;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 32rpx;
}

.modal-button {
  height: 96rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  font-weight: 500;
  border-radius: 9999px;
  border: none;
  transition: all 0.2s ease;

  &:active {
    transform: scale(0.95);
  }

  &::after {
    border: none;
  }

  &.cancel {
    background: #e8e8ed;
    color: #0058bc;
  }

  &.confirm {
    background: linear-gradient(135deg, #0058bc 0%, #0070eb 100%);
    color: #ffffff;
    box-shadow: 0 12rpx 40rpx rgba(0, 88, 188, 0.2);
  }
}

// ========== 验证失败弹框 ==========

.alert-overlay {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48rpx;
  background: rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(4rpx);
}

.failure-alert {
  width: 100%;
  max-width: 540rpx;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(40rpx) saturate(180%);
  -webkit-backdrop-filter: blur(40rpx) saturate(180%);
  border-radius: 28rpx;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  text-align: center;
  box-shadow: 0 24rpx 80rpx rgba(0, 0, 0, 0.2);
}

.alert-content {
  padding: 40rpx 32rpx 32rpx;
}

.alert-title {
  font-size: 34rpx;
  font-weight: 600;
  color: #000000;
  line-height: 1.3;
  margin: 0 0 8rpx 0;
}

.alert-message {
  font-size: 26rpx;
  line-height: 1.4;
  color: rgba(0, 0, 0, 0.8);
  margin: 0;
}

.alert-divider {
  height: 1rpx;
  width: 100%;
  background: rgba(0, 0, 0, 0.1);
}

.alert-button {
  width: 100%;
  padding: 24rpx 32rpx;
  font-size: 34rpx;
  font-weight: 600;
  color: #0058bc;
  background: transparent;
  border: none;
  transition: background-color 0.2s ease;

  &:active {
    background: rgba(0, 0, 0, 0.05);
  }

  &::after {
    border: none;
  }
}
</style>
