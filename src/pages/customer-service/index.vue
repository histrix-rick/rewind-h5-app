<template>
  <view class="customer-service-page">
    <header class="top-nav">
      <view class="nav-left">
        <button class="nav-button" @click="goBack">
          <text class="material-icon">arrow_back_ios</text>
        </button>
      </view>
      <view class="nav-center">
        <h1 class="nav-title">客服中心</h1>
      </view>
      <view class="nav-right"></view>
    </header>

    <main class="main-content">
      <section class="quick-actions">
        <view class="action-grid">
          <view class="action-item" @click="goToAIChat">
            <view class="action-icon ai">
              <text class="material-icon">smart_toy</text>
            </view>
            <text class="action-title">AI客服</text>
          </view>
          <view class="action-item" @click="goToSubmitTicket">
            <view class="action-icon ticket">
              <text class="material-icon">report</text>
            </view>
            <text class="action-title">提交工单</text>
          </view>
          <view class="action-item" @click="goToSubmitFeedback">
            <view class="action-icon feedback">
              <text class="material-icon">feedback</text>
            </view>
            <text class="action-title">意见反馈</text>
          </view>
          <view class="action-item" @click="goToMyTickets">
            <view class="action-icon history">
              <text class="material-icon">history</text>
            </view>
            <text class="action-title">我的工单</text>
          </view>
        </view>
      </section>

      <section class="knowledge-section">
        <view class="section-header">
          <text class="section-title">热门帮助</text>
          <text class="section-more" @click="goToKnowledgeBase">查看更多</text>
        </view>
        <view class="knowledge-list">
          <view
            v-for="article in knowledgeArticles"
            :key="article.id"
            class="knowledge-item"
            @click="viewKnowledgeDetail(article)"
          >
            <text class="material-icon article-icon">article</text>
            <text class="article-title">{{ article.title }}</text>
            <text class="material-icon article-arrow">arrow_forward_ios</text>
          </view>
        </view>
      </section>

      <section class="contact-section">
        <view class="contact-card">
          <view class="contact-header">
            <text class="material-icon contact-icon">support_agent</text>
            <text class="contact-title">人工客服</text>
          </view>
          <text class="contact-desc">工作时间：周一至周五 9:00-18:00</text>
          <button class="contact-btn" @click="contactHumanService">联系客服</button>
        </view>
      </section>
    </main>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { getKnowledgeBase } from '@/api/customerService';
import type { KnowledgeBase } from '@/types';

const knowledgeArticles = ref<KnowledgeBase[]>([]);

const goBack = () => {
  uni.navigateBack();
};

const goToAIChat = () => {
  uni.navigateTo({ url: '/pages/customer-service/ai-chat' });
};

const goToSubmitTicket = () => {
  uni.navigateTo({ url: '/pages/customer-service/submit-ticket' });
};

const goToSubmitFeedback = () => {
  uni.navigateTo({ url: '/pages/customer-service/submit-feedback' });
};

const goToMyTickets = () => {
  uni.navigateTo({ url: '/pages/customer-service/ticket-list' });
};

const goToKnowledgeBase = () => {
  uni.showToast({ title: '功能开发中', icon: 'none' });
};

const viewKnowledgeDetail = (article: KnowledgeBase) => {
  uni.showModal({
    title: article.title,
    content: article.content,
    showCancel: false
  });
};

const contactHumanService = () => {
  uni.showModal({
    title: '联系人工客服',
    content: '请拨打客服热线：400-123-4567\n工作时间：周一至周五 9:00-18:00',
    showCancel: false
  });
};

const loadData = async () => {
  try {
    const articles = await getKnowledgeBase();
    knowledgeArticles.value = articles?.slice(0, 5) || [];
  } catch (e) {
    console.error('加载数据失败:', e);
  }
};

onMounted(() => {
  loadData();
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

.customer-service-page {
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

.quick-actions {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 40rpx 32rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);
}

.action-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 32rpx;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
}

.action-icon {
  width: 112rpx;
  height: 112rpx;
  border-radius: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;

  &.ai {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  }

  &.ticket {
    background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  }

  &.feedback {
    background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  }

  &.history {
    background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
  }

  .material-icon {
    color: #ffffff;
    font-size: 56rpx;
  }
}

.action-title {
  font-size: 24rpx;
  color: #1a1c1f;
  font-weight: 500;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #1a1c1f;
}

.section-more {
  font-size: 28rpx;
  color: #007AFF;
}

.knowledge-section {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 32rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);
}

.knowledge-list {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.knowledge-item {
  display: flex;
  align-items: center;
  padding: 24rpx 0;
  border-bottom: 1px solid rgba(193, 198, 215, 0.2);

  &:last-child {
    border-bottom: none;
  }
}

.article-icon {
  color: #007AFF;
  font-size: 40rpx;
  margin-right: 16rpx;
}

.article-title {
  flex: 1;
  font-size: 28rpx;
  color: #1a1c1f;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.article-arrow {
  color: #C1C6D7;
  font-size: 28rpx;
}

.contact-section {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 24rpx;
  padding: 40rpx 32rpx;
}

.contact-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
}

.contact-header {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.contact-icon {
  color: #ffffff;
  font-size: 56rpx;
}

.contact-title {
  font-size: 36rpx;
  font-weight: 600;
  color: #ffffff;
}

.contact-desc {
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.8);
}

.contact-btn {
  margin-top: 16rpx;
  background: #ffffff;
  color: #667eea;
  font-size: 28rpx;
  font-weight: 600;
  padding: 20rpx 48rpx;
  border-radius: 9999px;
  border: none;
}
</style>
