<template>
  <view class="daydream-list-page">
    <!-- 头部 -->
    <view class="header-section">
      <view class="header-title">我的白日梦</view>
      <view class="header-actions">
        <button class="create-btn" @click="goToCreate">
          <text class="btn-icon">✨</text>
          <text>开启白日梦</text>
        </button>
      </view>
    </view>

    <!-- 活跃梦境限额提示 -->
    <view class="quota-section" v-if="activeCount >= 0">
      <text class="quota-icon">🎯</text>
      <text class="quota-text">活跃梦境: {{ activeCount }}/3</text>
    </view>

    <!-- 筛选 -->
    <view class="filter-section">
      <scroll-view class="filter-scroll" scroll-x>
        <view
          class="filter-item"
          :class="{ active: currentStatus === null }"
          @click="switchStatus(null)"
        >
          全部
        </view>
        <view
          class="filter-item"
          :class="{ active: currentStatus === 1 }"
          @click="switchStatus(1)"
        >
          进行中
        </view>
        <view
          class="filter-item"
          :class="{ active: currentStatus === 2 }"
          @click="switchStatus(2)"
        >
          已完成
        </view>
      </scroll-view>
      <view class="archive-link" @click="goToArchive">
        <text class="archive-icon">📦</text>
        <text class="archive-text">梦想档案库</text>
        <text class="archive-arrow">›</text>
      </view>
    </view>

    <!-- 白日梦列表 -->
    <scroll-view class="daydream-scroll" scroll-y @scrolltolower="loadMore">
      <view v-if="daydreamList.length === 0 && !loading" class="empty-state">
        <text class="empty-icon">🌙</text>
        <text class="empty-text">还没有开启白日梦</text>
        <text class="empty-subtext">点击上方按钮开启你的第一个白日梦吧</text>
      </view>

      <view class="daydream-list">
        <view
          v-for="daydream in daydreamList"
          :key="daydream.id"
          class="swipe-item-wrapper"
        >
          <!-- 左滑操作按钮 - 仿微信样式 -->
          <view class="swipe-actions">
            <view
              v-if="!daydream.isFinished"
              class="action-btn finish"
              @click="handleFinish(daydream)"
            >
              <text class="action-text">结束</text>
            </view>
            <view
              class="action-btn privacy"
              @click="handleTogglePrivacy(daydream)"
            >
              <text class="action-text">{{ daydream.isPublic ? '私密' : '公开' }}</text>
            </view>
            <view
              class="action-btn delete"
              @click="handleDelete(daydream)"
            >
              <text class="action-text">删除</text>
            </view>
          </view>

          <!-- 卡片内容 -->
          <view
            class="daydream-card"
            :class="{ 'swipe-open': openCardId === daydream.id }"
            :style="getCardStyle(daydream)"
            @touchstart="onTouchStart($event, daydream)"
            @touchmove="onTouchMove($event, daydream)"
            @touchend="onTouchEnd($event, daydream)"
            @click="onCardClick(daydream)"
          >
            <view v-if="daydream.coverUrl" class="daydream-cover">
              <image :src="daydream.coverUrl" mode="aspectFill" />
            </view>
            <view class="daydream-content">
              <view class="daydream-title">{{ daydream.title }}</view>
              <view class="daydream-preview" v-if="daydream.description">
                {{ daydream.description.length > 80 ? daydream.description.substring(0, 80) + '...' : daydream.description }}
              </view>

              <!-- 进度条 -->
              <view class="progress-section">
                <view class="progress-bar">
                  <view class="progress-fill" :style="{ width: daydream.progress + '%' }"></view>
                </view>
                <text class="progress-text">{{ daydream.progress }}%</text>
              </view>

              <view class="daydream-meta">
                <view class="meta-item">
                  <text class="meta-icon">📅</text>
                  <text>{{ daydream.startDate }} ~ {{ daydream.currentDate }}</text>
                </view>
                <view class="meta-tags">
                  <text v-if="daydream.isPublic" class="tag public">公开</text>
                  <text v-else class="tag private">私密</text>
                  <text v-if="daydream.isActive" class="tag active">活跃</text>
                </view>
              </view>
            </view>
            <view class="daydream-stats">
              <view class="stat-item">
                <text class="stat-icon">👁️</text>
                <text>{{ daydream.viewCount }}</text>
              </view>
              <view class="stat-item">
                <text class="stat-icon">❤️</text>
                <text>{{ daydream.likeCount }}</text>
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
import {
  getMyDaydreams,
  getMyActiveDaydreams,
  archiveDaydream,
  finishDaydream,
  publishDaydream,
  unpublishDaydream
} from '@/api/daydream';
import type { DaydreamResponse } from '@/types';

// 常量定义
const SWIPE_THRESHOLD = 50; // 触发滑动的阈值（px）
const BUTTON_WIDTH = 80; // 单个操作按钮宽度（px）
const ANIMATION_DURATION = 200; // 动画时长（ms）

const currentStatus = ref<number | null>(null);
const daydreamList = ref<DaydreamResponse[]>([]);
const activeCount = ref(0);
const loading = ref(false);
const page = ref(0);
const hasMore = ref(true);

// 滑动相关状态
const openCardId = ref<string | null>(null);
const touchStartX = ref(0);
const touchStartY = ref(0);
const touchCurrentX = ref(0);
const isDragging = ref(false);
const isHorizontal = ref(false);
const cardOffsets = ref<Record<string, number>>({});

const loadDaydreams = async (reset = false) => {
  if (reset) {
    page.value = 0;
    hasMore.value = true;
    daydreamList.value = [];
    openCardId.value = null;
    cardOffsets.value = {};
    isDragging.value = false;
    isHorizontal.value = false;
  }

  if (!hasMore.value) return;

  loading.value = true;
  try {
    const res = await getMyDaydreams({
      status: currentStatus.value ?? undefined,
      page: page.value,
      size: 20
    });
    if (res && res.content) {
      daydreamList.value = [...daydreamList.value, ...res.content];
      hasMore.value = res.content.length === 20;
      page.value++;
    }
  } catch (e) {
    console.error('Failed to load daydreams:', e);
  } finally {
    loading.value = false;
  }
};

const loadActiveCount = async () => {
  try {
    const activeList = await getMyActiveDaydreams();
    activeCount.value = activeList.length;
  } catch (e) {
    console.error(e);
  }
};

const switchStatus = (status: number | null) => {
  currentStatus.value = status;
  loadDaydreams(true);
};

const loadMore = () => {
  if (!loading.value && hasMore.value) {
    loadDaydreams();
  }
};

const goToCreate = () => {
  uni.navigateTo({ url: '/pages/dream/edit' });
};

const goToDetail = (id: string) => {
  uni.navigateTo({ url: `/pages/dream/detail?id=${id}` });
};

// 计算操作按钮总宽度
const getTotalButtonsWidth = (daydream: DaydreamResponse) => {
  let count = 2; // 私密/公开 + 删除
  if (!daydream.isFinished) count++; // 未结束的多一个结束按钮
  return count * BUTTON_WIDTH;
};

// 获取卡片样式
const getCardStyle = (daydream: DaydreamResponse) => {
  const offset = cardOffsets.value[daydream.id] || 0;
  return {
    transform: `translateX(${-offset}px)`,
    transition: isDragging.value ? 'none' : `transform ${ANIMATION_DURATION}ms ease-out`
  };
};

// 触摸开始
const onTouchStart = (e: any, daydream: DaydreamResponse) => {
  // 如果点击的是另一个卡片，先关闭之前打开的
  if (openCardId.value && openCardId.value !== daydream.id) {
    cardOffsets.value[openCardId.value] = 0;
    openCardId.value = null;
  }

  touchStartX.value = e.touches[0].clientX;
  touchStartY.value = e.touches[0].clientY;
  touchCurrentX.value = e.touches[0].clientX;
  isDragging.value = true;
  isHorizontal.value = false;
};

// 触摸移动
const onTouchMove = (e: any, daydream: DaydreamResponse) => {
  if (!isDragging.value) return;

  const currentX = e.touches[0].clientX;
  const currentY = e.touches[0].clientY;
  const deltaX = touchStartX.value - currentX;
  const deltaY = touchStartY.value - currentY;

  // 判断是否是横向滑动
  if (!isHorizontal.value && Math.abs(deltaX) > 5) {
    isHorizontal.value = Math.abs(deltaX) > Math.abs(deltaY);
  }

  if (!isHorizontal.value) {
    return; // 纵向滑动，不处理
  }

  touchCurrentX.value = currentX;
  let diff = deltaX;

  // 限制滑动范围 - 只能左滑
  const maxDistance = getTotalButtonsWidth(daydream);
  if (diff < 0) diff = 0;
  if (diff > maxDistance) diff = maxDistance;

  cardOffsets.value[daydream.id] = diff;
};

// 触摸结束
const onTouchEnd = (e: any, daydream: DaydreamResponse) => {
  if (!isDragging.value) return;
  isDragging.value = false;

  if (!isHorizontal.value) {
    // 不是横向滑动，恢复原状
    if (openCardId.value !== daydream.id) {
      cardOffsets.value[daydream.id] = 0;
    }
    return;
  }

  const diff = touchStartX.value - touchCurrentX.value;
  const maxDistance = getTotalButtonsWidth(daydream);
  const threshold = maxDistance / 2;

  if (diff > threshold) {
    // 打开操作菜单
    cardOffsets.value[daydream.id] = maxDistance;
    openCardId.value = daydream.id;
  } else if (openCardId.value === daydream.id && diff > -threshold) {
    // 保持打开状态
    cardOffsets.value[daydream.id] = maxDistance;
  } else {
    // 关闭操作菜单
    cardOffsets.value[daydream.id] = 0;
    openCardId.value = null;
  }
};

// 卡片点击
const onCardClick = (daydream: DaydreamResponse) => {
  // 如果有打开的菜单，先关闭
  if (openCardId.value === daydream.id) {
    cardOffsets.value[daydream.id] = 0;
    openCardId.value = null;
    return;
  }
  // 如果有其他打开的菜单，先关闭
  if (openCardId.value && openCardId.value !== daydream.id) {
    cardOffsets.value[openCardId.value] = 0;
    openCardId.value = null;
    return;
  }
  // 没有打开的菜单，进入详情
  goToDetail(daydream.id);
};

// 操作方法
const handleFinish = async (daydream: DaydreamResponse) => {
  uni.showModal({
    title: '确认结束',
    content: '确定要结束这个白日梦吗？',
    success: async (res) => {
      if (res.confirm) {
        try {
          await finishDaydream(daydream.id);
          uni.showToast({ title: '已结束', icon: 'success' });
          // 关闭菜单
          cardOffsets.value[daydream.id] = 0;
          openCardId.value = null;
          loadDaydreams(true);
          loadActiveCount();
        } catch (e) {
          uni.showToast({ title: '操作失败', icon: 'none' });
        }
      }
    }
  });
};

const handleTogglePrivacy = async (daydream: DaydreamResponse) => {
  try {
    if (daydream.isPublic) {
      await unpublishDaydream(daydream.id);
      uni.showToast({ title: '已设为私密', icon: 'success' });
    } else {
      await publishDaydream(daydream.id);
      uni.showToast({ title: '已设为公开', icon: 'success' });
    }
    // 关闭菜单
    cardOffsets.value[daydream.id] = 0;
    openCardId.value = null;
    loadDaydreams(true);
  } catch (e) {
    uni.showToast({ title: '操作失败', icon: 'none' });
  }
};

const handleDelete = async (daydream: DaydreamResponse) => {
  uni.showModal({
    title: '确认归档',
    content: '确定要将这个白日梦移至档案库吗？',
    confirmText: '归档',
    success: async (res) => {
      if (res.confirm) {
        try {
          await archiveDaydream(daydream.id);
          uni.showToast({ title: '已归档', icon: 'success' });
          // 关闭菜单
          cardOffsets.value[daydream.id] = 0;
          openCardId.value = null;
          loadDaydreams(true);
          loadActiveCount();
        } catch (e) {
          uni.showToast({ title: '操作失败', icon: 'none' });
        }
      }
    }
  });
};

const goToArchive = () => {
  uni.navigateTo({ url: '/pages/archive/index' });
};

onMounted(() => {
  loadActiveCount();
  loadDaydreams(true);
});
</script>

<style lang="scss" scoped>
.daydream-list-page {
  min-height: 100vh;
  background: #fbf9f1;
  display: flex;
  flex-direction: column;
  padding-bottom: 120rpx;
  box-sizing: border-box;
}

.header-section {
  padding: 32rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;

  .header-title {
    font-size: 48rpx;
    font-weight: 800;
    color: #1b1c17;
  }

  .create-btn {
    background: linear-gradient(135deg, #ff8c42 0%, #91f78e 100%);
    color: #fff;
    border: none;
    border-radius: 40rpx;
    padding: 16rpx 32rpx;
    font-size: 28rpx;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 8rpx;

    .btn-icon {
      font-size: 32rpx;
    }

    &::after {
      border: none;
    }
  }
}

.quota-section {
  margin: 0 32rpx 24rpx;
  padding: 20rpx 24rpx;
  background: linear-gradient(135deg, rgba(255, 140, 66, 0.15) 0%, rgba(145, 247, 142, 0.15) 100%);
  border-radius: 24rpx;
  display: flex;
  align-items: center;
  gap: 12rpx;

  .quota-icon {
    font-size: 32rpx;
  }

  .quota-text {
    font-size: 28rpx;
    color: #9b4500;
    font-weight: 600;
  }
}

.filter-section {
  padding: 0 32rpx 24rpx;
  display: flex;
  flex-direction: column;
  gap: 24rpx;

  .filter-scroll {
    white-space: nowrap;

    .filter-item {
      display: inline-block;
      padding: 16rpx 32rpx;
      background: #f0eee6;
      border-radius: 40rpx;
      font-size: 28rpx;
      color: #564338;
      margin-right: 16rpx;

      &.active {
        background: #9b4500;
        color: #fff;
      }
    }
  }

  .archive-link {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 24rpx 32rpx;
    background: linear-gradient(135deg, rgba(155, 69, 0, 0.08) 0%, rgba(86, 67, 56, 0.08) 100%);
    border-radius: 24rpx;

    .archive-icon {
      font-size: 36rpx;
    }

    .archive-text {
      flex: 1;
      margin-left: 16rpx;
      font-size: 28rpx;
      color: #564338;
      font-weight: 600;
    }

    .archive-arrow {
      font-size: 40rpx;
      color: #9b8a7c;
    }
  }
}

.daydream-scroll {
  flex: 1;
  padding: 0 32rpx;
  height: calc(100vh - 400rpx);
}

.empty-state {
  padding: 120rpx 0;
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

.daydream-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  padding-bottom: 40rpx;
}

.swipe-item-wrapper {
  position: relative;
  overflow: hidden;
  border-radius: 32rpx;
}

.swipe-actions {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  display: flex;
  z-index: 1;
  height: 100%;

  .action-btn {
    width: 160rpx;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;

    .action-text {
      font-size: 28rpx;
      color: #fff;
      font-weight: 500;
    }

    &.finish {
      background: #007aff;
    }

    &.privacy {
      background: #ff9500;
    }

    &.delete {
      background: #ff3b30;
      border-radius: 0 32rpx 32rpx 0;
    }
  }
}

.daydream-card {
  background: #fff;
  border-radius: 32rpx;
  padding: 32rpx;
  display: flex;
  gap: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04);
  position: relative;
  z-index: 2;

  .daydream-cover {
    width: 160rpx;
    height: 160rpx;
    border-radius: 24rpx;
    overflow: hidden;
    flex-shrink: 0;

    image {
      width: 100%;
      height: 100%;
    }
  }

  .daydream-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 12rpx;

    .daydream-title {
      font-size: 32rpx;
      font-weight: 700;
      color: #1b1c17;
    }

    .daydream-preview {
      font-size: 26rpx;
      color: #564338;
      line-height: 1.6;
      overflow: hidden;
      text-overflow: ellipsis;
      display: -webkit-box;
      -webkit-line-clamp: 1;
      -webkit-box-orient: vertical;
    }

    .progress-section {
      display: flex;
      align-items: center;
      gap: 16rpx;
      margin-top: 8rpx;

      .progress-bar {
        flex: 1;
        height: 12rpx;
        background: #f0eee6;
        border-radius: 6rpx;
        overflow: hidden;

        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #ff8c42 0%, #91f78e 100%);
          border-radius: 6rpx;
          transition: width 0.3s ease;
        }
      }

      .progress-text {
        font-size: 24rpx;
        color: #9b4500;
        font-weight: 600;
        min-width: 80rpx;
        text-align: right;
      }
    }

    .daydream-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 8rpx;

      .meta-item {
        display: flex;
        align-items: center;
        gap: 8rpx;
        font-size: 24rpx;
        color: #9b8a7c;
      }

      .meta-tags {
        display: flex;
        gap: 8rpx;

        .tag {
          padding: 4rpx 12rpx;
          border-radius: 16rpx;
          font-size: 22rpx;

          &.public {
            background: rgba(145, 247, 142, 0.2);
            color: #2d8a2a;
          }

          &.private {
            background: rgba(155, 69, 0, 0.1);
            color: #9b4500;
          }

          &.active {
            background: rgba(255, 140, 66, 0.2);
            color: #d46a1a;
          }
        }
      }
    }
  }

  .daydream-stats {
    display: flex;
    flex-direction: column;
    gap: 12rpx;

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
