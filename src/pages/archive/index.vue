<template>
  <view class="archive-page">
    <!-- 头部导航栏 -->
    <view class="header-section">
      <view class="back-btn" @click="goBack">
        <text class="back-icon">‹</text>
      </view>
      <view class="header-title">梦想档案库</view>
      <view class="header-spacer"></view>
    </view>

    <!-- 提示说明 -->
    <view class="tip-section">
      <text class="tip-icon">📦</text>
      <text class="tip-text">这里保存着你已归档的白日梦，可恢复或永久删除</text>
    </view>

    <!-- 归档梦境列表 -->
    <scroll-view class="archive-scroll" scroll-y @scrolltolower="loadMore">
      <view v-if="archiveList.length === 0 && !loading" class="empty-state">
        <text class="empty-icon">🌙</text>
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
                <text class="meta-icon">📅</text>
                <text>{{ daydream.startDate }} ~ {{ daydream.currentDate }}</text>
              </view>
              <view class="meta-item">
                <text class="meta-icon">⏰</text>
                <text>归档于 {{ formatDeletedAt(daydream) }}</text>
              </view>
            </view>
          </view>
          <view class="archive-actions">
            <button class="action-btn restore" @click="handleRestore(daydream)">
              <text class="action-text">恢复</text>
            </button>
            <button class="action-btn delete" @click="handlePermanentDelete(daydream)">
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

const goBack = () => {
  uni.navigateBack();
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
.archive-page {
  min-height: 100vh;
  background: #fbf9f1;
  display: flex;
  flex-direction: column;
}

.header-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32rpx;
  padding-top: calc(32rpx + var(--status-bar-height, 0px));

  .back-btn {
    width: 64rpx;
    height: 64rpx;
    display: flex;
    align-items: center;
    justify-content: center;

    .back-icon {
      font-size: 48rpx;
      color: #564338;
      font-weight: 600;
    }
  }

  .header-title {
    font-size: 36rpx;
    font-weight: 700;
    color: #1b1c17;
  }

  .header-spacer {
    width: 64rpx;
  }
}

.tip-section {
  margin: 0 32rpx 24rpx;
  padding: 20rpx 24rpx;
  background: rgba(155, 69, 0, 0.08);
  border-radius: 24rpx;
  display: flex;
  align-items: center;
  gap: 12rpx;

  .tip-icon {
    font-size: 32rpx;
  }

  .tip-text {
    flex: 1;
    font-size: 26rpx;
    color: #9b4500;
    line-height: 1.5;
  }
}

.archive-scroll {
  flex: 1;
  padding: 0 32rpx;
  height: calc(100vh - 300rpx);
}

.empty-state {
  padding: 160rpx 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;

  .empty-icon {
    font-size: 120rpx;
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

.archive-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  padding-bottom: 40rpx;
}

.archive-card {
  background: #fff;
  border-radius: 32rpx;
  padding: 32rpx;
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04);
}

.archive-cover {
  width: 100%;
  height: 320rpx;
  border-radius: 24rpx;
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
  color: #1b1c17;
}

.archive-preview {
  font-size: 26rpx;
  color: #564338;
  line-height: 1.6;
}

.archive-meta {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  margin-top: 8rpx;

  .meta-item {
    display: flex;
    align-items: center;
    gap: 8rpx;
    font-size: 24rpx;
    color: #9b8a7c;
  }
}

.archive-actions {
  display: flex;
  gap: 16rpx;

  .action-btn {
    flex: 1;
    height: 80rpx;
    border-radius: 40rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    border: none;
    font-size: 28rpx;
    font-weight: 600;

    .action-text {
      color: #fff;
    }

    &.restore {
      background: linear-gradient(135deg, #ff8c42 0%, #91f78e 100%);
    }

    &.delete {
      background: #ff3b30;
    }

    &::after {
      border: none;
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
