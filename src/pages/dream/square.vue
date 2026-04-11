<template>
  <view class="square-page">
    <!-- 搜索栏 -->
    <view class="search-section">
      <view class="search-box" @click="showSearch = true">
        <text class="search-icon">🔍</text>
        <text class="search-placeholder">搜索梦境...</text>
      </view>
    </view>

    <!-- 梦境列表 -->
    <scroll-view class="dream-scroll" scroll-y @scrolltolower="loadMore" refresher-enabled @refresherrefresh="onRefresh">
      <view v-if="dreamList.length === 0 && !loading" class="empty-state">
        <text class="empty-icon">🌌</text>
        <text class="empty-text">梦境广场还没有内容</text>
        <text class="empty-subtext">快来记录第一个梦境吧</text>
      </view>

      <view class="dream-list">
        <view
          v-for="dream in dreamList"
          :key="dream.id"
          class="dream-card"
          @click="goToDetail(dream.id)"
        >
          <view v-if="dream.coverUrl" class="dream-cover">
            <image :src="dream.coverUrl" mode="aspectFill" />
          </view>
          <view class="dream-content">
            <view class="dream-title">{{ dream.title }}</view>
            <view class="dream-preview" v-if="dream.description">
              {{ dream.description.length > 80 ? dream.description.substring(0, 80) + '...' : dream.description }}
            </view>

            <!-- 作者信息 -->
            <view v-if="dream.author" class="author-section" @click.stop="goToUserProfile(dream.author.id)">
              <view class="author-avatar">
                <image v-if="dream.author.avatarUrl" :src="dream.author.avatarUrl" mode="aspectFill" />
                <text v-else class="avatar-placeholder">{{ dream.author.nickname.charAt(0) }}</text>
              </view>
              <view class="author-info">
                <text class="author-name">{{ dream.author.nickname }}</text>
              </view>
            </view>

            <view class="dream-footer">
              <view class="dream-date">
                <text class="date-icon">📅</text>
                <text>{{ formatDate(dream.createdAt) }}</text>
              </view>
              <view class="dream-stats">
                <view class="stat-item">
                  <text class="stat-icon">👁️</text>
                  <text>{{ dream.viewCount }}</text>
                </view>
                <view class="stat-item">
                  <text class="stat-icon">❤️</text>
                  <text>{{ dream.likeCount }}</text>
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
    </scroll-view>

    <!-- 自定义导航栏 -->
    <CustomTabBar />
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import CustomTabBar from '@/components/CustomTabBar.vue';
import { getPublicDreams, searchPublicDreams } from '@/api/daydream';
import type { DaydreamResponse } from '@/types';

const showSearch = ref(false);
const searchKeyword = ref('');
const dreamList = ref<DaydreamResponse[]>([]);
const loading = ref(false);
const page = ref(0);
const hasMore = ref(true);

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
      dreamList.value = [...dreamList.value, ...res.content];
      hasMore.value = res.content.length === 20;
      page.value++;
    }
  } catch (e) {
    console.error(e);
  } finally {
    loading.value = false;
  }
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

const goToUserProfile = (userId: string) => {
  uni.navigateTo({ url: `/pages/user/profile?id=${userId}` });
};

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

onMounted(() => {
  loadDreams(true);
});
</script>

<style lang="scss" scoped>
.square-page {
  min-height: 100vh;
  background: #fbf9f1;
  display: flex;
  flex-direction: column;
  padding-bottom: 120rpx;
  box-sizing: border-box;
}

.search-section {
  padding: 24rpx 32rpx;
}

.search-box {
  padding: 24rpx 32rpx;
  background: #fff;
  border-radius: 40rpx;
  display: flex;
  align-items: center;
  gap: 16rpx;

  .search-icon {
    font-size: 32rpx;
  }

  .search-placeholder {
    font-size: 28rpx;
    color: #9b8a7c;
  }
}

.dream-scroll {
  flex: 1;
  height: calc(100vh - 200rpx);
}

.empty-state {
  padding: 160rpx 32rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;

  .empty-icon {
    font-size: 160rpx;
  }

  .empty-text {
    font-size: 32rpx;
    color: #564338;
    font-weight: 600;
  }

  .empty-subtext {
    font-size: 26rpx;
    color: #9b8a7c;
  }
}

.dream-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  padding-bottom: 40rpx;
}

.dream-card {
  background: #fff;
  border-radius: 32rpx;
  overflow: hidden;
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.06);
  box-sizing: border-box;
  width: auto;
  margin: 0 30rpx;

  .dream-cover {
    width: 100%;
    height: 360rpx;

    image {
      width: 100%;
      height: 100%;
    }
  }

  .dream-content {
    padding: 32rpx;
    display: flex;
    flex-direction: column;
    gap: 16rpx;

    .dream-title {
      font-size: 34rpx;
      font-weight: 700;
      color: #1b1c17;
      line-height: 1.4;
    }

    .dream-preview {
      font-size: 28rpx;
      color: #564338;
      line-height: 1.6;
    }

    .author-section {
      display: flex;
      align-items: center;
      gap: 16rpx;
      padding: 16rpx 0;
      border-top: 1rpx solid #f5f0e6;

      .author-avatar {
        width: 64rpx;
        height: 64rpx;
        border-radius: 50%;
        background: #e8e0d5;
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 2rpx solid #e0dcd3;

        image {
          width: 100%;
          height: 100%;
        }

        .avatar-placeholder {
          font-size: 28rpx;
          color: #564338;
          font-weight: 600;
        }
      }

      .author-info {
        flex: 1;

        .author-name {
          font-size: 28rpx;
          color: #564338;
          font-weight: 500;
        }
      }
    }

    .dream-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 4rpx;

      .dream-date {
        display: flex;
        align-items: center;
        gap: 8rpx;
        font-size: 24rpx;
        color: #9b8a7c;

        .date-icon {
          font-size: 28rpx;
        }
      }

      .dream-stats {
        display: flex;
        gap: 24rpx;

        .stat-item {
          display: flex;
          align-items: center;
          gap: 6rpx;
          font-size: 24rpx;
          color: #9b8a7c;

          .stat-icon {
            font-size: 28rpx;
          }
        }
      }
    }
  }
}

.loading-state {
  padding: 40rpx 0;
  text-align: center;
  color: #9b8a7c;
  font-size: 28rpx;
}

.bottom-padding {
  height: 160rpx;
}
</style>
