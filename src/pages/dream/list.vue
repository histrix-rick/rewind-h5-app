<template>
  <view class="daydream-list-page">
    <!-- Top Navigation Bar -->
    <view class="top-nav-bar">
      <view class="nav-left" @click="goBack">
        <text class="material-icon">arrow_back_ios_new</text>
        <text class="nav-text">返回</text>
      </view>
      <view class="nav-center">
        <text class="nav-title">我的梦境</text>
      </view>
      <view class="nav-right" @click="goToCreate">
        <text class="material-icon">add</text>
      </view>
    </view>

    <!-- Main Content -->
    <scroll-view class="list-scroll" scroll-y @scrolltolower="loadMore">
      <!-- 活跃梦境限额提示 -->
      <view class="quota-section" v-if="activeCount >= 0">
        <text class="material-icon">info</text>
        <text class="quota-text">活跃梦境: {{ activeCount }}/3</text>
      </view>

      <!-- 筛选 -->
      <view class="filter-section">
        <scroll-view class="filter-scroll" scroll-x>
          <view
            v-for="filter in filters"
            :key="filter.value"
            class="filter-item"
            :class="{ active: currentStatus === filter.value }"
            @click="switchStatus(filter.value)"
          >
            {{ filter.label }}
          </view>
        </scroll-view>
      </view>

      <!-- 梦境列表 -->
      <view v-if="daydreamList.length === 0 && !loading" class="empty-state">
        <text class="material-icon empty-icon">cloud_queue</text>
        <text class="empty-text">还没有梦境</text>
        <text class="empty-subtext">点击右上角 + 开始你的第一个白日梦</text>
      </view>

      <view class="dreams-list">
        <view
          v-for="daydream in daydreamList"
          :key="daydream.id"
          class="swipe-item-wrapper"
        >
          <!-- 左滑操作按钮 -->
          <view class="swipe-actions" :class="{ 'single-btn': daydream.status !== 1 }" :style="getActionsStyle(daydream)">
            <view
              v-if="daydream.status === 1"
              class="action-btn finish"
              @click="handleFinish(daydream)"
            >
              <text class="action-text">结束</text>
            </view>
            <view
              v-if="daydream.status === 1"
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
            class="dream-card"
            :class="{ draft: daydream.status === 0, 'swipe-open': openCardId === daydream.id }"
            :style="getCardStyle(daydream)"
            @touchstart="onTouchStart($event, daydream)"
            @touchmove="onTouchMove($event, daydream)"
            @touchend="onTouchEnd($event, daydream)"
            @click="onCardClick(daydream)"
          >
          <view class="dream-cover-wrapper">
            <image
              v-if="daydream.coverUrl"
              class="dream-cover"
              :src="daydream.coverUrl"
              mode="aspectFill"
            />
            <view v-else class="dream-cover-placeholder">
              <text class="material-icon">nightlight</text>
            </view>
          </view>
          <view class="dream-content">
            <view class="dream-title-row">
              <text v-if="daydream.status === 0" class="status-badge draft">[草稿]</text>
              <text v-else-if="daydream.status === 1" class="status-badge active">[进行中]</text>
              <text v-else-if="daydream.status === 2" class="status-badge completed">[已完成]</text>
              <h4 class="dream-title">{{ daydream.title }}</h4>
            </view>
            <text class="dream-date">{{ formatDate(daydream.createdAt) }}</text>
            <view class="dream-progress" v-if="daydream.status !== 0">
              <view class="progress-bar">
                <view class="progress-fill" :style="{ width: (daydream.progress || 0) + '%' }"></view>
              </view>
              <text class="progress-text">{{ daydream.progress || 0 }}%</text>
            </view>
            <view class="dream-tags">
              <text v-if="daydream.isPublic" class="tag public">公开</text>
              <text v-else class="tag private">私密</text>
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

    <CustomTabBar />
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { onShow } from '@dcloudio/uni-app';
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

const filters = [
  { label: '全部', value: null },
  { label: '草稿', value: 0 },
  { label: '进行中', value: 1 },
  { label: '已完成', value: 2 }
];

const currentStatus = ref<number | null>(null);
const daydreamList = ref<DaydreamResponse[]>([]);
const activeCount = ref(0);
const loading = ref(false);
const page = ref(0);
const hasMore = ref(true);

// 常量定义
const SWIPE_THRESHOLD = 50; // 触发滑动的阈值（px）
const BUTTON_WIDTH = 100; // 单个操作按钮宽度（px）
const ANIMATION_DURATION = 200; // 动画时长（ms）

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

// 计算操作按钮总宽度
const getTotalButtonsWidth = (daydream: DaydreamResponse) => {
  if (daydream.status === 1) {
    // 进行中状态：结束 + 私密/公开 + 删除
    return 3 * BUTTON_WIDTH;
  }
  // 草稿或已完成状态：只有删除按钮
  return BUTTON_WIDTH;
};

// 获取卡片样式
const getCardStyle = (daydream: DaydreamResponse) => {
  const offset = cardOffsets.value[daydream.id] || 0;
  return {
    transform: `translateX(${-offset}px)`,
    transition: isDragging.value ? 'none' : `transform ${ANIMATION_DURATION}ms ease-out`
  };
};

// 获取操作按钮样式
const getActionsStyle = (daydream: DaydreamResponse) => {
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

const goBack = () => {
  uni.switchTab({ url: '/pages/index/index' });
};

const goToCreate = () => {
  uni.navigateTo({ url: '/pages/dream/edit' });
};

const goToDetail = (id: string) => {
  uni.navigateTo({ url: `/pages/dream/detail?id=${id}` });
};

const goToEdit = (id: string) => {
  uni.navigateTo({ url: `/pages/dream/edit?id=${id}` });
};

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
  // 没有打开的菜单，进入详情或编辑
  if (daydream.status === 0) {
    goToEdit(daydream.id);
  } else {
    goToDetail(daydream.id);
  }
};

onShow(() => {
  loadActiveCount();
  loadDaydreams(true);
});
</script>

<style lang="scss" scoped>
.daydream-list-page {
  min-height: 100vh;
  background: #f9f9fe;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  overflow-x: hidden;
  box-sizing: border-box;
  padding-bottom: 120rpx;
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

// Top Navigation Bar
.top-nav-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  height: 128rpx;
  padding: 0 48rpx;
  padding-top: var(--status-bar-height, 0rpx);
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(40rpx);
  -webkit-backdrop-filter: blur(40rpx);
  box-shadow: 0 2rpx 0 rgba(0, 0, 0, 0.05);
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-sizing: border-box;
}

.nav-left, .nav-right {
  display: flex;
  align-items: center;
  gap: 8rpx;
  min-width: 120rpx;
  transition: transform 0.2s;

  &:active {
    transform: scale(0.95);
  }
}

.nav-left {
  justify-content: flex-start;
}

.nav-right {
  justify-content: flex-end;
}

.nav-text {
  font-size: 32rpx;
  font-weight: 500;
  color: #0058bc;
}

.nav-center {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
}

.nav-title {
  font-size: 36rpx;
  font-weight: 600;
  color: #1a1c1f;
  letter-spacing: -0.02em;
}

// List Scroll
.list-scroll {
  flex: 1;
  margin-top: 128rpx;
  padding: 32rpx;
  width: 100%;
  box-sizing: border-box;
  max-width: 900rpx;
  margin-left: auto;
  margin-right: auto;
  overflow-y: auto;
}

// Quota Section
.quota-section {
  margin-bottom: 24rpx;
  padding: 20rpx 24rpx;
  background: rgba(0, 88, 188, 0.1);
  border-radius: 32rpx;
  display: flex;
  align-items: center;
  gap: 12rpx;

  .material-icon {
    font-size: 32rpx;
    color: #0058bc;
  }

  .quota-text {
    font-size: 24rpx;
    color: #0058bc;
    font-weight: 600;
  }
}

// Filter Section
.filter-section {
  margin-bottom: 32rpx;
}

.filter-scroll {
  white-space: nowrap;
  display: flex;
  align-items: center;

  .filter-item {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 16rpx 32rpx;
    background: rgba(226, 226, 231, 0.4);
    border-radius: 64rpx;
    font-size: 28rpx;
    color: #414755;
    margin-right: 16rpx;
    height: 72rpx;
    box-sizing: border-box;
    font-weight: 500;
    transition: all 0.2s ease;

    &.active {
      background: #0058bc;
      color: #fff;
    }
  }
}

// Empty State
.empty-state {
  padding: 120rpx 32rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
}

.empty-icon {
  font-size: 120rpx;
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

// Dreams List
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

  &:active {
    transform: scale(0.98);
    background: #F8F8F8;
  }

  &.draft {
    background: rgba(0, 88, 188, 0.05);
    border: 2rpx solid rgba(0, 88, 188, 0.2);
  }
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

  .material-icon {
    font-size: 56rpx;
    color: #717786;
  }
}

.dream-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  min-width: 0;
}

.dream-title-row {
  display: flex;
  align-items: center;
  gap: 8rpx;
  flex-wrap: wrap;
}

.status-badge {
  font-size: 20rpx;
  font-weight: 700;
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
  flex-shrink: 0;

  &.draft {
    color: #0058bc;
    background: rgba(0, 88, 188, 0.15);
  }

  &.active {
    color: #2E7D32;
    background: rgba(76, 175, 80, 0.2);
  }

  &.completed {
    color: #1565C0;
    background: rgba(33, 150, 243, 0.2);
  }
}

.dream-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #1a1c1f;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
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

.dream-tags {
  display: flex;
  gap: 8rpx;
}

.tag {
  padding: 8rpx 16rpx;
  border-radius: 32rpx;
  font-size: 22rpx;
  font-weight: 500;

  &.public {
    background: rgba(76, 175, 80, 0.15);
    color: #2E7D32;
  }

  &.private {
    background: rgba(158, 158, 158, 0.15);
    color: #616161;
  }
}

// Loading State
.loading-state {
  padding: 40rpx 0;
  text-align: center;
  color: #717786;
  font-size: 28rpx;
}

// Bottom Padding
.bottom-padding {
  height: 192rpx;
}

// Swipe Item Wrapper
.swipe-item-wrapper {
  position: relative;
  overflow: hidden;
  width: auto;
  box-sizing: border-box;
  margin: 0 0 24rpx 0;
  border-radius: 24rpx;
}

.swipe-actions {
  position: absolute;
  top: 0;
  right: -300px;
  bottom: 0;
  display: flex;
  z-index: 1;
  height: 100%;

  &.single-btn {
    right: -100px;
  }

  .action-btn {
    width: 100px;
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
    }
  }
}

.dream-card {
  &.swipe-open {
    border-radius: 24rpx 0 0 24rpx;
  }
}
</style>
