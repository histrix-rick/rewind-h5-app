<template>
  <view class="submit-feedback-page">
    <header class="top-nav">
      <view class="nav-left">
        <button class="nav-button" @click="goBack">
          <text class="material-icon">arrow_back_ios</text>
        </button>
      </view>
      <view class="nav-center">
        <h1 class="nav-title">意见反馈</h1>
      </view>
      <view class="nav-right"></view>
    </header>

    <main class="main-content">
      <view class="form-section">
        <view class="input-group">
          <text class="input-label">反馈分类 *</text>
          <picker mode="selector" :range="categoryNames" @change="onCategoryChange">
            <view class="picker-field">
              {{ selectedCategoryName || '请选择分类' }}
              <text class="material-icon picker-arrow">expand_more</text>
            </view>
          </picker>
        </view>
        <view class="input-group">
          <text class="input-label">反馈内容 *</text>
          <textarea
            class="textarea-field"
            v-model="form.content"
            placeholder="请详细描述您的意见或建议"
            maxlength="1000"
          />
        </view>
        <view class="input-group">
          <text class="input-label">联系方式（选填）</text>
          <input
            class="input-field"
            v-model="form.contact"
            placeholder="请留下您的手机号或邮箱，方便我们联系您"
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
import { ref, onMounted, computed } from 'vue';
import { createFeedback, getFeedbackCategories, type CreateFeedbackRequest } from '@/api/customerService';
import type { FeedbackCategory } from '@/types';

const submitting = ref(false);
const categories = ref<FeedbackCategory[]>([]);
const selectedCategoryName = ref('');

const form = ref<CreateFeedbackRequest>({
  categoryId: 0,
  content: '',
  contact: ''
});

const categoryNames = computed(() => {
  return categories.value.map(cat => cat.name);
});

const goBack = () => {
  uni.navigateBack();
};

const onCategoryChange = (e: any) => {
  const category = categories.value[e.detail.value];
  if (category) {
    form.value.categoryId = category.id;
    selectedCategoryName.value = category.name;
  }
};

const handleSubmit = async () => {
  if (!form.value.categoryId) {
    uni.showToast({ title: '请选择反馈分类', icon: 'none' });
    return;
  }
  if (!form.value.content.trim()) {
    uni.showToast({ title: '请输入反馈内容', icon: 'none' });
    return;
  }

  try {
    submitting.value = true;
    await createFeedback(form.value);
    uni.showToast({ title: '反馈提交成功', icon: 'success' });
    setTimeout(() => {
      uni.navigateBack();
    }, 1500);
  } catch (e) {
    console.error('提交反馈失败:', e);
  } finally {
    submitting.value = false;
  }
};

const loadCategories = async () => {
  try {
    const data = await getFeedbackCategories();
    categories.value = data || [];
  } catch (e) {
    console.error('加载分类失败:', e);
  }
};

onMounted(() => {
  loadCategories();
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

.submit-feedback-page {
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
