<template>
  <view class="custom-tab-bar">
    <view
      v-for="(item, index) in tabList"
      :key="item.pagePath"
      class="tab-item"
      :class="{ active: currentIndex === index }"
      @click="switchTab(item.pagePath, index)"
    >
      <text class="material-icon tab-icon" :class="{ 'icon-filled': currentIndex === index }">{{ item.icon }}</text>
      <text class="tab-text" :class="{ 'font-bold': currentIndex === index }">
        {{ item.text }}
      </text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const tabList = [
  {
    pagePath: '/pages/index/index',
    text: '首页',
    icon: 'home'
  },
  {
    pagePath: '/pages/dream/square',
    text: '广场',
    icon: 'explore'
  },
  {
    pagePath: '/pages/mine/index',
    text: '我的',
    icon: 'person'
  }
];

const currentIndex = ref(0);

const switchTab = (pagePath: string, index: number) => {
  currentIndex.value = index;
  uni.reLaunch({ url: pagePath });
};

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

.custom-tab-bar {
  position: fixed;
  bottom: 0;
  width: 100%;
  z-index: 50;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(40rpx);
  -webkit-backdrop-filter: blur(40rpx);
  border-top: 1px solid rgba(44, 44, 46, 0.15);
  box-shadow: 0 -1px 0 rgba(0, 0, 0, 0.05);
  display: flex;
  justify-content: space-around;
  align-items: center;
  height: 128rpx;
  padding-left: 48rpx;
  padding-right: 48rpx;
  padding-bottom: 0;
  box-sizing: border-box;
}

.tab-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #94a3b8;
  transition: all 0.2s;
  cursor: pointer;
}

.tab-item:active {
  transform: scale(0.9);
}

.tab-item.active {
  color: #007AFF;
}

.tab-icon {
  margin-bottom: 4rpx;
  font-size: 48rpx;
}

.tab-icon.icon-filled {
  font-variation-settings: 'FILL' 1;
}

.tab-text {
  font-size: 22rpx;
  font-weight: 500;
  letter-spacing: 0.01em;
}

.tab-text.font-bold {
  font-weight: 700;
}
</style>
