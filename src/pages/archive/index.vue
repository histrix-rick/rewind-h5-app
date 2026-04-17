<template>
  <view class="archive-page">
    <header class="top-nav">
      <view class="nav-left">
        <button class="nav-button" @click="goBack">
          <text class="material-icon">arrow_back_ios</text>
        </button>
      </view>
      <view class="nav-center">
        <h1 class="nav-title">梦想档案库</h1>
      </view>
      <view class="nav-right"></view>
    </header>

    <main class="main-content">
      <!-- 提示说明 -->
      <view class="tip-section">
        <view class="tip-icon-wrapper">
          <text class="material-icon tip-icon">inventory_2</text>
        </view>
        <text class="tip-text">这里保存着你已归档的白日梦，可恢复或永久删除</text>
      </view>

      <!-- 归档梦境列表 -->
      <scroll-view class="archive-scroll" scroll-y @scrolltolower="loadMore">
        <view v-if="archiveList.length === 0 && !loading" class="empty-state">
          <text class="material-icon empty-icon">nightlight</text>
          <text class="empty-text">档案库是空的</text>
          <text class="empty-subtext">归档的白日梦会出现在这里</text>
        </view>

        <view class="archive-list">
          <view
            v-for="daydream in archiveList"
            :key="daydream.id"
            class="archive-card"
          >
            <view v-if="daydream.coverUrl" class="archive-cover">
              <image :src="daydream.coverUrl" mode="aspectFill" />
            </view>
            <view class="archive-content">
              <view class="archive-title">{{ daydream.title }}</view>
              <view class="archive-preview" v-if="daydream.description">
                {{ daydream.description.length > 60 ? daydream.description.substring(0, 60) + '...' : daydream.description }}
              </view>
              <view class="archive-meta">
                <view class="meta-item">
                  <text class="material-icon meta-icon">event</text>
                  <text>{{ daydream.startDate }} ~ {{ daydream.currentDate }}</text>
                </view>
                <view class="meta-item">
                  <text class="material-icon meta-icon">schedule</text>
                  <text>归档于 {{ formatDeletedAt(daydream) }}</text>
                </view>
              </view>
            </view>
            <view class="archive-actions">
              <button class="action-btn restore" @click="handleRestore(daydream)">
                <text class="material-icon btn-icon">restore</text>
                <text class="action-text">恢复</text>
              </button>
              <button class="action-btn delete" @click="handlePermanentDelete(daydream)">
                <text class="material-icon btn-icon">delete_forever</text>
                <text class="action-text">删除</text>
              </button>
            </view>
          </view>
        </view>

        <view v-if="loading" class="loading-state">
          <text>加载中...</text>
        </view>

        <view class="bottom-padding"></view>
      </scroll-view>
    </main>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { getMyArchivedDaydreams, restoreDaydream, permanentDeleteDaydream } from '@/api/daydream';
import type { DaydreamResponse } from '@/types';

const archiveList = ref<DaydreamResponse[]>([]);
const loading = ref(false);
const page = ref(0);
const hasMore = ref(true);

const goBack = () => {
  uni.navigateBack();
};

const loadArchiveList = async (reset = false) => {
  if (reset) {
    page.value = 0;
    hasMore.value = true;
    archiveList.value = [];
  }

  if (!hasMore.value) return;

  loading.value = true;
  try {
    const res = await getMyArchivedDaydreams({
      page: page.value,
      size: 20
    });
    if (res && res.content) {
      archiveList.value = [...archiveList.value, ...res.content];
      hasMore.value = res.content.length === 20;
      page.value++;
    }
  } catch (e) {
    console.error('Failed to load archive list:', e);
  } finally {
    loading.value = false;
  }
};

const formatDeletedAt = (daydream: DaydreamResponse) => {
  if (daydream.deletedAt) {
    const date = new Date(daydream.deletedAt);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
  return daydream.createdAt.substring(0, 10);
};

const loadMore = () => {
  if (!loading.value && hasMore.value) {
    loadArchiveList();
  }
};

const handleRestore = async (daydream: DaydreamResponse) => {
  uni.showModal({
    title: '确认恢复',
    content: `确定要恢复"${daydream.title}"吗？`,
    confirmText: '恢复',
    success: async (res) => {
      if (res.confirm) {
        try {
          await restoreDaydream(daydream.id);
          uni.showToast({ title: '已恢复', icon: 'success' });
          loadArchiveList(true);
        } catch (e) {
          uni.showToast({ title: '操作失败', icon: 'none' });
        }
      }
    }
  });
};

const handlePermanentDelete = async (daydream: DaydreamResponse) => {
  uni.showModal({
    title: '永久删除',
    content: `确定要永久删除"${daydream.title}"吗？此操作不可恢复！`,
    confirmText: '删除',
    confirmColor: '#ff3b30',
    success: async (res) => {
      if (res.confirm) {
        try {
          await permanentDeleteDaydream(daydream.id);
          uni.showToast({ title: '已永久删除', icon: 'success' });
          loadArchiveList(true);
        } catch (e) {
          uni.showToast({ title: '操作失败', icon: 'none' });
        }
      }
    }
  });
};

onMounted(() => {
  loadArchiveList(true);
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

.archive-page {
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
  padding-top: 128rpx;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.tip-section {
  margin: 24rpx 32rpx;
  padding: 24rpx 28rpx;
  background: rgba(0, 122, 255, 0.08);
  border-radius: 20rpx;
  display: flex;
  align-items: flex-start;
  gap: 16rpx;

  .tip-icon-wrapper {
    width: 56rpx;
    height: 56rpx;
    border-radius: 14rpx;
    background: rgba(0, 122, 255, 0.12);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;

    .tip-icon {
      font-size: 32rpx;
      color: #007AFF;
    }
  }

  .tip-text {
    flex: 1;
    font-size: 26rpx;
    color: #0058bc;
    line-height: 1.6;
  }
}

.archive-scroll {
  flex: 1;
  padding: 0 32rpx;
  height: calc(100vh - 320rpx);
}

.empty-state {
  padding: 160rpx 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;

  .empty-icon {
    font-size: 120rpx;
    color: #C1C6D7;
  }

  .empty-text {
    font-size: 32rpx;
    color: #717786;
    font-weight: 600;
  }

  .empty-subtext {
    font-size: 26rpx;
    color: #C1C6D7;
  }
}

.archive-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  padding-bottom: 40rpx;
}

.archive-card {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 32rpx;
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);
}

.archive-cover {
  width: 100%;
  height: 320rpx;
  border-radius: 20rpx;
  overflow: hidden;

  image {
    width: 100%;
    height: 100%;
  }
}

.archive-content {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.archive-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #1a1c1f;
}

.archive-preview {
  font-size: 26rpx;
  color: #717786;
  line-height: 1.6;
}

.archive-meta {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  margin-top: 8rpx;

  .meta-item {
    display: flex;
    align-items: center;
    gap: 8rpx;
    font-size: 24rpx;
    color: #717786;

    .meta-icon {
      font-size: 28rpx;
      color: #C1C6D7;
    }
  }
}

.archive-actions {
  display: flex;
  gap: 16rpx;

  .action-btn {
    flex: 1;
    height: 88rpx;
    border-radius: 22rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8rpx;
    border: none;
    font-size: 28rpx;
    font-weight: 600;

    &::after {
      border: none;
    }

    .btn-icon {
      font-size: 32rpx;
    }

    .action-text {
      color: #ffffff;
    }

    &.restore {
      background: #007AFF;

      .btn-icon,
      .action-text {
        color: #ffffff;
      }
    }

    &.delete {
      background: #ff3b30;

      .btn-icon,
      .action-text {
        color: #ffffff;
      }
    }
  }
}

.loading-state {
  padding: 40rpx 0;
  text-align: center;
  color: #717786;
  font-size: 28rpx;
}

.bottom-padding {
  height: 160rpx;
}
</style>
