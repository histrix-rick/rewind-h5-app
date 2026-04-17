<template>
  <view class="submit-ticket-page">
    <header class="top-nav">
      <view class="nav-left">
        <button class="nav-button" @click="goBack">
          <text class="material-icon">arrow_back_ios</text>
        </button>
      </view>
      <view class="nav-center">
        <h1 class="nav-title">提交工单</h1>
      </view>
      <view class="nav-right"></view>
    </header>

    <main class="main-content">
      <view class="form-section">
        <view class="input-group">
          <text class="input-label">标题 *</text>
          <input
            class="input-field"
            v-model="form.title"
            placeholder="请简要描述您的问题"
            maxlength="100"
          />
        </view>
        <view class="input-group">
          <text class="input-label">问题分类</text>
          <picker mode="selector" :range="categoryLabels" @change="onCategoryChange">
            <view class="picker-field">
              {{ selectedCategoryLabel || '请选择分类' }}
              <text class="material-icon picker-arrow">expand_more</text>
            </view>
          </picker>
        </view>
        <view class="input-group">
          <text class="input-label">优先级</text>
          <picker mode="selector" :range="priorityLabels" @change="onPriorityChange">
            <view class="picker-field">
              {{ selectedPriorityLabel || '请选择优先级' }}
              <text class="material-icon picker-arrow">expand_more</text>
            </view>
          </picker>
        </view>
        <view class="input-group">
          <text class="input-label">详细描述 *</text>
          <textarea
            class="textarea-field"
            v-model="form.description"
            placeholder="请详细描述您遇到的问题，以便我们更好地帮助您"
            maxlength="1000"
          />
        </view>
      </view>

      <button class="submit-button" @click="handleSubmit" :disabled="submitting">
        {{ submitting ? '提交中...' : '提交' }}
      </button>
    </main>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { createTicket, type CreateTicketRequest } from '@/api/customerService';

const submitting = ref(false);

// 分类显示名称 -> 后端枚举值映射
const categoryMap: Record<string, string> = {
  '技术问题': 'TECHNICAL',
  '功能建议': 'SUGGESTION',
  '账号问题': 'ACCOUNT',
  '支付问题': 'PAYMENT',
  '内容问题': 'CONTENT',
  '其他': 'OTHER'
};

// 优先级显示名称 -> 后端枚举值映射
const priorityMap: Record<string, string> = {
  '低': 'LOW',
  '中': 'MEDIUM',
  '高': 'HIGH',
  '紧急': 'URGENT'
};

const categoryLabels = Object.keys(categoryMap);
const priorityLabels = Object.keys(priorityMap);

// 选中的显示名称
const selectedCategoryLabel = ref('');
const selectedPriorityLabel = ref('');

const form = ref<CreateTicketRequest>({
  title: '',
  description: '',
  category: undefined,
  priority: undefined
});

const goBack = () => {
  uni.navigateBack();
};

const onCategoryChange = (e: any) => {
  const label = categoryLabels[e.detail.value];
  selectedCategoryLabel.value = label;
  form.value.category = categoryMap[label];
};

const onPriorityChange = (e: any) => {
  const label = priorityLabels[e.detail.value];
  selectedPriorityLabel.value = label;
  form.value.priority = priorityMap[label];
};

const handleSubmit = async () => {
  if (submitting.value) {
    return;
  }
  if (!form.value.title.trim()) {
    uni.showToast({ title: '请输入标题', icon: 'none' });
    return;
  }
  if (!form.value.description.trim()) {
    uni.showToast({ title: '请输入详细描述', icon: 'none' });
    return;
  }

  try {
    submitting.value = true;
    await createTicket(form.value);
    uni.showToast({ title: '工单提交成功', icon: 'success' });
    setTimeout(() => {
      uni.navigateBack();
    }, 1500);
  } catch (e) {
    console.error('提交工单失败:', e);
    uni.showToast({ title: '提交失败，请重试', icon: 'none' });
  } finally {
    submitting.value = false;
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

.submit-ticket-page {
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

.input-field,
.textarea-field,
.picker-field {
  background: #F2F2F7;
  border-radius: 16rpx;
  padding: 24rpx 32rpx;
  font-size: 32rpx;
  color: #1a1c1f;
}

.textarea-field {
  min-height: 200rpx;
}

.picker-field {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.picker-arrow {
  color: #C1C6D7;
  font-size: 32rpx;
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
