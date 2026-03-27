<template>
  <view class="custom-tab-bar">
    <view
      v-for="(item, index) in tabList"
      :key="item.pagePath"
      class="tab-item"
      :class="{ active: currentIndex === index }"
      @click="switchTab(item.pagePath, index)"
    >
      <text class="tab-icon">{{ currentIndex === index ? item.selectedIcon : item.icon }}</text>
      <text class="tab-text">{{ item.text }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

const tabList = [
  {
    pagePath: '/pages/index/index',
    text: '首页',
    icon: '🏠',
    selectedIcon: '🏡'
  },
  {
    pagePath: '/pages/dream/square',
    text: '广场',
    icon: '🌌',
    selectedIcon: '✨'
  },
  {
    pagePath: '/pages/dream/list',
    text: '梦境',
    icon: '🌙',
    selectedIcon: '⭐'
  },
  {
    pagePath: '/pages/mine/index',
    text: '我的',
    icon: '👤',
    selectedIcon: '🧑'
  }
];

const currentIndex = ref(0);

const switchTab = (pagePath: string, index: number) => {
  currentIndex.value = index;
  uni.reLaunch({ url: pagePath });
};

// 初始化当前页
const initCurrentTab = () => {
  const pages = getCurrentPages();
  if (pages.length > 0) {
    const currentPage = pages[pages.length - 1];
    const route = '/' + currentPage.route;
    const index = tabList.findIndex(item => item.pagePath === route);
    if (index !== -1) {
      currentIndex.value = index;
    }
  }
};

initCurrentTab();
</script>

<style lang="scss" scoped>
.custom-tab-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 120rpx;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding-bottom: env(safe-area-inset-bottom);
  box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.06);
  z-index: 9999;

  .tab-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4rpx;
    height: 100%;
    transition: all 0.2s ease;

    .tab-icon {
      font-size: 40rpx;
      line-height: 1;
    }

    .tab-text {
      font-size: 22rpx;
      color: #9b8a7c;
      font-weight: 500;
    }

    &.active {
      .tab-text {
        color: #9b4500;
        font-weight: 700;
      }
    }
  }
}
</style>
