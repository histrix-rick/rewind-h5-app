<template>
  <view class="home-container">
    <!-- Top Navigation Bar -->
    <header class="top-nav">
      <view class="greeting-wrapper">
        <h1 class="greeting-text">{{ greeting }} {{ userNickname }}</h1>
      </view>
      <view class="avatar-wrapper" @click="goToProfile">
        <image
          v-if="userStore.userInfo?.avatarUrl"
          class="user-avatar"
          :src="userStore.userInfo.avatarUrl"
          mode="aspectFill"
        />
        <view v-else class="user-avatar-placeholder">
          <text class="material-icon">person</text>
        </view>
      </view>
    </header>

    <main class="main-content">
      <!-- Hero Section with Create Button -->
      <section class="hero-section">
        <button class="create-button" @click="goToCreate">
          <text class="material-icon button-icon">add_circle</text>
          <text class="button-text">开启白日梦</text>
        </button>
      </section>

      <!-- Stats Section -->
      <section class="stats-section">
        <h3 class="section-header">数据概览</h3>
        <view class="stats-grid">
          <view class="stat-card">
            <text class="stat-value">{{ dreamCount }}</text>
            <text class="stat-label">梦境总数</text>
          </view>
          <view class="stat-card">
            <text class="stat-value">{{ publicCount }}</text>
            <text class="stat-label">公开数</text>
          </view>
          <view class="stat-card">
            <text class="stat-value">{{ totalEarned }}</text>
            <text class="stat-label">累计获得</text>
          </view>
        </view>
      </section>

      <!-- Recent Dreams Section -->
      <section class="dreams-section" v-if="recentDreams.length > 0">
        <view class="section-header-wrapper">
          <h3 class="section-header">最近的梦境</h3>
          <text class="see-all" @click="goToMyDreams">查看全部</text>
        </view>
        <view class="dreams-list">
          <view
            v-for="dream in recentDreams"
            :key="dream.id"
            class="dream-card"
            :class="{ draft: dream.status === 0 }"
            @click="goToDetail(dream.id, dream)"
          >
            <view class="dream-cover-wrapper">
              <image
                v-if="dream.coverUrl"
                class="dream-cover"
                :src="dream.coverUrl"
                mode="aspectFill"
              />
              <view v-else class="dream-cover-placeholder">
                <text class="material-icon">nightlight</text>
              </view>
            </view>
            <view class="dream-content">
              <h4 class="dream-title">
                <text v-if="dream.status === 0" class="draft-badge">[草稿]</text>
                {{ dream.title }}
              </h4>
              <text class="dream-date">{{ formatDate(dream.createdAt) }}</text>
              <view class="dream-progress">
                <view class="progress-bar">
                  <view class="progress-fill" :style="{ width: dream.progress + '%' }"></view>
                </view>
                <text class="progress-text">{{ dream.progress }}%</text>
              </view>
            </view>
          </view>
        </view>
      </section>

      <!-- Empty State for Recent Dreams -->
      <section class="dreams-section" v-else>
        <view class="empty-state">
          <text class="material-icon empty-icon">cloud_queue</text>
          <text class="empty-text">还没有梦境</text>
          <text class="empty-subtext">点击上方按钮开始你的第一个白日梦</text>
        </view>
      </section>
    </main>

    <CustomTabBar />
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import CustomTabBar from '@/components/CustomTabBar.vue';
import { useUserStore } from '@/stores/user';
import { useWalletStore } from '@/stores/wallet';
import { getMyActiveDaydreams, getMyDaydreams } from '@/api/daydream';
import { getUserStats } from '@/api/user';
import type { DaydreamResponse, UserStatsResponse } from '@/types';

const userStore = useUserStore();
const walletStore = useWalletStore();

const dreamCount = ref(0);
const publicCount = ref(0);
const totalEarned = ref(0);
const recentDreams = ref<DaydreamResponse[]>([]);

const greeting = computed(() => {
  const hour = new Date().getHours();
  if (hour < 6) return '凌晨好';
  if (hour < 12) return '早上好';
  if (hour < 14) return '中午好';
  if (hour < 18) return '下午好';
  if (hour < 22) return '晚上好';
  return '夜深了';
});

const userNickname = computed(() => {
  return userStore.userInfo?.nickname || userStore.userInfo?.username || '';
});

const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) return '今天';
  if (days === 1) return '昨天';
  if (days < 7) return `${days}天前`;
  return `${date.getMonth() + 1}月${date.getDate()}日`;
};

const loadWallet = async () => {
  try {
    await walletStore.fetchWallet();
    totalEarned.value = walletStore.wallet?.totalEarned || 0;
  } catch (e) {
    console.error(e);
  }
};

const loadUserStats = async () => {
  try {
    const stats: UserStatsResponse = await getUserStats();
    if (stats) {
      dreamCount.value = stats.dreamCount || 0;
      publicCount.value = stats.publicCount || 0;
    }
  } catch (e) {
    console.error(e);
  }
};

const loadRecentDreams = async () => {
  try {
    // 获取活跃梦境
    const activeDreams = await getMyActiveDaydreams();
    // 获取草稿梦境
    const draftDreamsRes = await getMyDaydreams({ status: 0, page: 1, size: 10 });
    const draftDreams = draftDreamsRes?.content || [];

    // 合并草稿和活跃梦境，草稿在前
    const allDreams = [...draftDreams, ...(activeDreams || [])];
    if (allDreams.length > 0) {
      recentDreams.value = allDreams.slice(0, 3);
    }
  } catch (e) {
    console.error(e);
  }
};

const goToCreate = () => {
  uni.navigateTo({ url: '/pages/dream/edit' });
};

const goToProfile = () => {
  uni.reLaunch({ url: '/pages/mine/index' });
};

const goToMyDreams = () => {
  uni.reLaunch({ url: '/pages/dream/list' });
};

const goToDetail = (id: string, dream: any) => {
  // 如果是草稿状态，跳转到编辑页面
  if (dream.status === 0) {
    uni.navigateTo({ url: `/pages/dream/edit?id=${id}` });
  } else {
    uni.navigateTo({ url: `/pages/dream/detail?id=${id}` });
  }
};

onMounted(() => {
  if (!userStore.isLoggedIn()) {
    uni.reLaunch({ url: '/pages/login/index' });
    return;
  }
  loadWallet();
  loadUserStats();
  loadRecentDreams();
});
</script>

<style lang="scss" scoped>
.home-container {
  min-height: 100vh;
  background-color: #F2F2F7;
  padding-bottom: 80px;
}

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

// Top Navigation Bar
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

.greeting-wrapper {
  flex: 1;
}

.greeting-text {
  font-size: 36rpx;
  font-weight: 600;
  color: #1a1c1f;
  margin: 0;
}

.avatar-wrapper {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  overflow: hidden;
  transition: transform 0.2s;
}

.avatar-wrapper:active {
  transform: scale(0.95);
}

.user-avatar {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-avatar-placeholder {
  width: 100%;
  height: 100%;
  background: #E2E2E7;
  display: flex;
  align-items: center;
  justify-content: center;
}

.user-avatar-placeholder .material-icon {
  color: #717786;
  font-size: 40rpx;
}

.main-content {
  max-width: 750rpx;
  margin: 0 auto;
  padding: 192rpx 32rpx 0;
  display: flex;
  flex-direction: column;
  gap: 48rpx;
}

// Hero Section
.hero-section {
  position: relative;
}

.create-button {
  width: 100%;
  background: linear-gradient(135deg, #0058bc 0%, #0070eb 100%);
  color: #ffffff;
  padding: 40rpx 0;
  border-radius: 9999px;
  border: none;
  font-size: 36rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16rpx;
  box-shadow: 0 16rpx 48rpx rgba(0, 88, 188, 0.25);
  transition: all 0.3s;
}

.create-button:active {
  transform: scale(0.98);
  box-shadow: 0 8rpx 24rpx rgba(0, 88, 188, 0.3);
}

.button-icon {
  font-size: 48rpx;
  font-variation-settings: 'FILL' 1;
}

.button-text {
  font-size: 36rpx;
  font-weight: 600;
}

// Stats Section
.stats-section {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.section-header {
  font-size: 28rpx;
  font-weight: 700;
  color: #414755;
  margin: 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24rpx;
}

.stat-card {
  background: #ffffff;
  border-radius: 32rpx;
  padding: 32rpx 16rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  text-align: center;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.02);
}

.stat-value {
  font-size: 44rpx;
  font-weight: 700;
  color: #1a1c1f;
}

.stat-label {
  font-size: 20rpx;
  font-weight: 600;
  color: #414755;
}

// Recent Dreams Section
.dreams-section {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.section-header-wrapper {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.see-all {
  font-size: 24rpx;
  font-weight: 500;
  color: #007AFF;
}

.dreams-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.dream-card {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 24rpx;
  display: flex;
  gap: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.02);
  transition: all 0.2s;
}

.dream-card:active {
  transform: scale(0.98);
  background: #F8F8F8;
}

.dream-card.draft {
  background: linear-gradient(135deg, #FFF8E1 0%, #FFECB3 100%);
  border: 2rpx solid #FFC107;
}

.dream-cover-wrapper {
  width: 144rpx;
  height: 144rpx;
  border-radius: 20rpx;
  overflow: hidden;
  flex-shrink: 0;
}

.dream-cover {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.dream-cover-placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #E2E2E7 0%, #F3F3F8 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.dream-cover-placeholder .material-icon {
  font-size: 56rpx;
  color: #717786;
}

.dream-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  min-width: 0;
}

.dream-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #1a1c1f;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.draft-badge {
  font-size: 20rpx;
  font-weight: 700;
  color: #E65100;
  background: rgba(255, 193, 7, 0.3);
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
  flex-shrink: 0;
}

.dream-date {
  font-size: 24rpx;
  color: #717786;
}

.dream-progress {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-top: auto;
}

.progress-bar {
  flex: 1;
  height: 8rpx;
  background: #E2E2E7;
  border-radius: 9999px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #0058bc 0%, #0070eb 100%);
  border-radius: 9999px;
  transition: width 0.5s ease;
}

.progress-text {
  font-size: 20rpx;
  font-weight: 600;
  color: #414755;
  min-width: 60rpx;
  text-align: right;
}

// Empty State
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 80rpx 0;
  gap: 16rpx;
}

.empty-icon {
  font-size: 96rpx;
  color: #C1C6D7;
  margin-bottom: 16rpx;
}

.empty-text {
  font-size: 28rpx;
  font-weight: 600;
  color: #414755;
}

.empty-subtext {
  font-size: 24rpx;
  color: #717786;
}
</style>
