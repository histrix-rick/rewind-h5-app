<template>
  <view class="square-page">
    <main class="main-content">
      <!-- Search Section -->
      <view class="search-section">
        <view class="search-box">
          <view class="search-icon-wrapper">
            <text class="material-icon">search</text>
          </view>
          <input
            class="search-input"
            v-model="searchKeyword"
            placeholder="搜索梦境..."
            type="text"
            @confirm="onSearch"
          />
        </view>
      </view>

      <!-- Feed List -->
      <view class="feed-section">
        <view class="feed-list">
          <view
            v-for="dream in dreamList"
            :key="dream.id"
            class="feed-card"
            @click="goToDetail(dream.id)"
          >
            <view class="feed-image-wrapper">
              <image
                v-if="dream.coverUrl"
                class="feed-image"
                :src="dream.coverUrl"
                mode="aspectFill"
              />
              <view v-else class="feed-image-placeholder">
                <text class="material-icon">nightlight</text>
              </view>
            </view>
            <view class="feed-content">
              <view class="feed-header">
                <view class="author-info" @click.stop="goToUserProfile(dream.author?.id)">
                  <image
                    v-if="dream.author?.avatarUrl"
                    class="author-avatar"
                    :src="dream.author.avatarUrl"
                    mode="aspectFill"
                  />
                  <view v-else class="author-avatar-placeholder"></view>
                  <text class="author-name">{{ dream.author?.nickname || '匿名用户' }}</text>
                </view>
                <text class="feed-time">{{ formatTime(dream.authorUpdatedAt || dream.updatedAt) }}</text>
              </view>
              <h3 class="feed-title">{{ dream.title }}</h3>
              <view class="feed-footer">
                <view class="stat-item" @click.stop="handleLike(dream, $event)">
                  <text class="material-icon" :class="{ 'icon-filled': dream.isLiked }">favorite</text>
                  <text class="stat-text">{{ formatNumber(dream.likeCount) }}</text>
                </view>
                <view class="stat-item">
                  <text class="material-icon">visibility</text>
                  <text class="stat-text">{{ formatNumber(dream.viewCount || 0) }}</text>
                </view>
                <view class="stat-item">
                  <text class="material-icon">chat_bubble</text>
                  <text class="stat-text">{{ formatNumber(dream.commentCount || 0) }}</text>
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>

      <view v-if="loading" class="loading-state">
        <text>加载中...</text>
      </view>

      <view class="bottom-padding"></view>
    </main>

    <!-- Floating Action Button -->
    <view class="fab-wrapper">
      <button class="fab-button" @click="goToCreate">
        <text class="material-icon">add</text>
      </button>
    </view>

    <!-- Bottom Navigation Bar -->
    <CustomTabBar />
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import CustomTabBar from '@/components/CustomTabBar.vue';
import { getPublicDreams, searchPublicDreams, toggleLike } from '@/api/daydream';
import type { DaydreamResponse } from '@/types';

const searchKeyword = ref('');
const dreamList = ref<DaydreamResponse[]>([]);
const loading = ref(false);
const page = ref(0);
const hasMore = ref(true);

const formatNumber = (num: number): string => {
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k';
  }
  return num.toString();
};

const formatTime = (timeStr: string): string => {
  const date = new Date(timeStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();

  if (diff < 60000) {
    return '刚刚';
  }
  if (diff < 3600000) {
    return Math.floor(diff / 60000) + '分钟前';
  }
  if (diff < 86400000) {
    return Math.floor(diff / 3600000) + '小时前';
  }
  if (diff < 604800000) {
    return Math.floor(diff / 86400000) + '天前';
  }
  return `${date.getMonth() + 1}月${date.getDate()}日`;
};

const loadDreams = async (reset = false) => {
  if (reset) {
    page.value = 0;
    hasMore.value = true;
    dreamList.value = [];
  }

  if (!hasMore.value) return;

  loading.value = true;
  try {
    let res;
    if (searchKeyword.value) {
      res = await searchPublicDreams(searchKeyword.value, {
        page: page.value,
        size: 20
      });
    } else {
      res = await getPublicDreams({
        page: page.value,
        size: 20
      });
    }
    if (res.content) {
      if (reset) {
        dreamList.value = res.content;
      } else {
        dreamList.value = [...dreamList.value, ...res.content];
      }
      hasMore.value = res.content.length === 20;
      page.value++;
    }
  } catch (e) {
    console.error(e);
  } finally {
    loading.value = false;
  }
};

const handleLike = async (dream: DaydreamResponse, event: any) => {
  event.stopPropagation();
  try {
    const res = await toggleLike(dream.id);
    if (res) {
      dream.isLiked = res.liked;
      dream.likeCount = Number(res.likeCount);
    }
  } catch (e) {
    console.error(e);
  }
};

const onSearch = () => {
  loadDreams(true);
};

const onRefresh = () => {
  loadDreams(true);
};

const loadMore = () => {
  if (!loading.value && hasMore.value) {
    loadDreams();
  }
};

const goToDetail = (id: string) => {
  uni.navigateTo({ url: `/pages/dream/detail?id=${id}` });
};

const goToUserProfile = (userId?: string) => {
  if (userId) {
    uni.navigateTo({ url: `/pages/user/profile?id=${userId}` });
  }
};

const goToCreate = () => {
  uni.navigateTo({ url: '/pages/dream/edit' });
};

onMounted(() => {
  loadDreams(true);
});
</script>

<style lang="scss" scoped>
.square-page {
  min-height: 100vh;
  background: #f2f2f7;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  position: relative;
  padding-bottom: 128px;
}

.material-icon {
  font-family: 'Material Symbols Outlined';
  font-weight: normal;
  font-style: normal;
  font-size: 40rpx;
  line-height: 1;
  letter-spacing: normal;
  text-transform: none;
  display: inline-block;
  white-space: nowrap;
  word-wrap: normal;
  direction: ltr;
  -webkit-font-feature-settings: 'liga';
  -webkit-font-smoothing: antialiased;
  vertical-align: middle;
}

.material-icon.icon-filled {
  font-variation-settings: 'FILL' 1;
}

.main-content {
  padding-top: 64rpx;
  padding-bottom: 96rpx;
  padding-left: 32rpx;
  padding-right: 32rpx;
  max-width: 900rpx;
  margin: 0 auto;
}

// Search Section
.search-section {
  margin-bottom: 48rpx;
}

.search-box {
  position: relative;
}

.search-icon-wrapper {
  position: absolute;
  inset: 0;
  left: 32rpx;
  display: flex;
  align-items: center;
  pointer-events: none;
  color: #414755;
}

.search-input {
  width: 100%;
  background: #e2e2e7;
  border: none;
  border-radius: 32rpx;
  padding: 32rpx 32rpx 32rpx 96rpx;
  font-size: 32rpx;
  font-family: 'Inter', sans-serif;
  box-sizing: border-box;
  transition: all 0.3s;
}

.search-input:focus {
  outline: none;
  background: #ffffff;
  box-shadow: 0 0 0 2rpx rgba(0, 88, 188, 0.2);
}

// Feed Section
.feed-section {
  margin-top: 32rpx;
}

.feed-list {
  display: flex;
  flex-direction: column;
  gap: 32rpx;
}

.feed-card {
  background: #ffffff;
  border-radius: 32rpx;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);
  transition: all 0.2s;
}

.feed-card:active {
  background: #F8F8F8;
}

.feed-image-wrapper {
  aspect-ratio: 16/10;
  overflow: hidden;
}

.feed-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.feed-image-placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #E2E2E7 0%, #F3F3F8 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.feed-image-placeholder .material-icon {
  font-size: 96rpx;
  color: #717786;
}

.feed-content {
  padding: 32rpx;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.feed-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.author-info {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.author-avatar {
  width: 56rpx;
  height: 56rpx;
  border-radius: 50%;
  object-fit: cover;
}

.author-avatar-placeholder {
  width: 56rpx;
  height: 56rpx;
  border-radius: 50%;
  background: #e2e2e7;
}

.author-name {
  font-size: 28rpx;
  font-weight: 600;
  color: #1a1c1f;
}

.feed-time {
  font-size: 24rpx;
  color: #717786;
}

.feed-title {
  font-size: 36rpx;
  font-weight: 600;
  letter-spacing: -0.02em;
  margin: 0;
  color: #1a1c1f;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.feed-footer {
  display: flex;
  align-items: center;
  gap: 40rpx;
  padding-top: 16rpx;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 8rpx;
  color: #717786;
  transition: color 0.2s;
}

.stat-item:active {
  color: #007AFF;
}

.stat-item .material-icon {
  font-size: 32rpx;
}

.stat-item .material-icon.icon-filled {
  color: #BA1A1A;
}

.stat-text {
  font-size: 24rpx;
  font-weight: 500;
}

// Loading State
.loading-state {
  padding: 80rpx 0;
  text-align: center;
  color: #717786;
  font-size: 28rpx;
}

.bottom-padding {
  height: 128rpx;
}

// Floating Action Button
.fab-wrapper {
  position: fixed;
  bottom: 160rpx;
  right: 48rpx;
  z-index: 40;
}

.fab-button {
  width: 112rpx;
  height: 112rpx;
  background: linear-gradient(to bottom right, #0058bc, #0070eb);
  color: #ffffff;
  border-radius: 50%;
  box-shadow: 0 24rpx 80rpx rgba(0, 88, 188, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  transition: transform 0.2s;
}

.fab-button:active {
  transform: scale(0.9);
}

.fab-button .material-icon {
  font-size: 56rpx;
}
</style>
