<template>
  <view class="home-container">
    <!-- 背景装饰 -->
    <view class="bg-decoration">
      <view class="bg-circle bg-circle-1"></view>
      <view class="bg-circle bg-circle-2"></view>
    </view>

    <scroll-view class="scroll-content" scroll-y>
      <!-- 头部 -->
      <view class="header-section">
        <view class="header-top">
          <view class="welcome-text">
            <text class="welcome-title">晚上好</text>
            <text class="welcome-subtitle" v-if="userStore.userInfo">
              {{ userStore.userInfo.nickname || userStore.userInfo.username }}
            </text>
          </view>
          <view class="wallet-badge" @click="goToWallet">
            <text class="badge-icon">💰</text>
            <text class="badge-text">{{ walletStore.wallet?.balance || 0 }}</text>
          </view>
        </view>
      </view>

      <!-- 快捷入口 -->
      <view class="quick-section">
        <view class="quick-card create-card" @click="goToCreate">
          <view class="card-icon">✨</view>
          <view class="card-content">
            <text class="card-title">开启白日梦</text>
            <text class="card-desc">开启白日梦 +10💰</text>
          </view>
          <view class="card-arrow">›</view>
        </view>
        <view class="quick-row">
          <view class="quick-item" @click="goToMyDreams">
            <text class="item-icon">🌙</text>
            <text class="item-label">我的梦境</text>
          </view>
          <view class="quick-item" @click="goToSquare">
            <text class="item-icon">🌌</text>
            <text class="item-label">梦境广场</text>
          </view>
          <view class="quick-item" @click="goToWallet">
            <text class="item-icon">💎</text>
            <text class="item-label">我的钱包</text>
          </view>
        </view>
      </view>

      <!-- 最近梦境 -->
      <view class="recent-section">
        <view class="section-header">
          <text class="section-title">最近白日梦</text>
          <text class="section-more" @click="goToMyDreams">查看更多 ›</text>
        </view>

        <view v-if="recentDreams.length === 0" class="empty-recent">
          <text class="empty-icon">💤</text>
          <text class="empty-text">还没有开启白日梦</text>
          <text class="empty-sub">点击上方按钮开始开启</text>
        </view>

        <view class="dream-list">
          <view
            v-for="dream in recentDreams"
            :key="dream.id"
            class="dream-item"
            @click="goToDetail(dream.id)"
          >
            <view v-if="dream.coverUrl" class="dream-cover">
              <image :src="dream.coverUrl" mode="aspectFill" />
            </view>
            <view class="dream-info">
              <text class="dream-title">{{ dream.title }}</text>
              <text class="dream-time">{{ formatDate(dream.startDate || dream.createdAt) }}</text>
            </view>
            <view class="dream-stats">
              <text v-if="dream.isPublic" class="public-tag">公开</text>
              <view class="stat">
                <text>👁️</text>
                <text>{{ dream.viewCount }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 数据概览 -->
      <view class="stats-section">
        <view class="section-title">数据概览</view>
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
import { useUserStore } from '@/stores/user';
import { useWalletStore } from '@/stores/wallet';
import { getMyDaydreams } from '@/api/daydream';
import type { DaydreamResponse } from '@/types';

const userStore = useUserStore();
const walletStore = useWalletStore();

const recentDreams = ref<DaydreamResponse[]>([]);
const dreamCount = ref(0);
const publicCount = ref(0);
const totalEarned = ref(0);

const loadWallet = async () => {
  try {
    await walletStore.fetchWallet();
    totalEarned.value = walletStore.wallet?.totalEarned || 0;
  } catch (e) {
    console.error(e);
  }
};

const loadMyDreams = async () => {
  try {
    const res = await getMyDaydreams({ page: 0, size: 5 });
    if (res.content) {
      recentDreams.value = res.content;
      dreamCount.value = res.totalElements || res.content.length;
      publicCount.value = res.content.filter(d => d.isPublic).length;
    }
  } catch (e) {
    console.error(e);
  }
};

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  return `${date.getMonth() + 1}月${date.getDate()}日`;
};

const goToCreate = () => {
  uni.navigateTo({ url: '/pages/dream/edit' });
};

const goToMyDreams = () => {
  uni.reLaunch({ url: '/pages/dream/list' });
};

const goToSquare = () => {
  uni.reLaunch({ url: '/pages/dream/square' });
};

const goToWallet = () => {
  uni.navigateTo({ url: '/pages/wallet/index' });
};

const goToDetail = (id: string) => {
  uni.navigateTo({ url: `/pages/dream/detail?id=${id}` });
};

onMounted(() => {
  if (!userStore.isLoggedIn()) {
    uni.reLaunch({ url: '/pages/login/index' });
    return;
  }
  loadWallet();
  loadMyDreams();
});
</script>

<style lang="scss" scoped>
.home-container {
  min-height: 100vh;
  background-color: #fbf9f1;
  position: relative;
  overflow: hidden;
  padding-bottom: 120rpx;
  box-sizing: border-box;
}

.bg-decoration {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  z-index: 0;

  .bg-circle-1 {
    position: absolute;
    top: -200rpx;
    right: -100rpx;
    width: 400rpx;
    height: 400rpx;
    border-radius: 50%;
    background: linear-gradient(135deg, rgba(255, 140, 66, 0.3) 0%, rgba(145, 247, 142, 0.2) 100%);
    filter: blur(60rpx);
  }

  .bg-circle-2 {
    position: absolute;
    bottom: -150rpx;
    left: -150rpx;
    width: 500rpx;
    height: 500rpx;
    border-radius: 50%;
    background: linear-gradient(135deg, rgba(145, 247, 142, 0.25) 0%, rgba(255, 140, 66, 0.2) 100%);
    filter: blur(80rpx);
  }
}

.scroll-content {
  height: 100vh;
  position: relative;
  z-index: 1;
  box-sizing: border-box;
}

.header-section {
  padding: 60rpx 32rpx 32rpx;

  .header-top {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .welcome-text {
      display: flex;
      flex-direction: column;
      gap: 8rpx;

      .welcome-title {
        font-size: 40rpx;
        font-weight: 800;
        color: #1b1c17;
      }

      .welcome-subtitle {
        font-size: 28rpx;
        color: #9b4500;
        font-weight: 600;
      }
    }

    .wallet-badge {
      display: flex;
      align-items: center;
      gap: 8rpx;
      padding: 16rpx 24rpx;
      background: #fff;
      border-radius: 40rpx;
      box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);

      .badge-icon {
        font-size: 28rpx;
      }

      .badge-text {
        font-size: 26rpx;
        font-weight: 700;
        color: #9b4500;
      }
    }
  }
}

.quick-section {
  padding: 0 32rpx 40rpx;

  .create-card {
    background: linear-gradient(135deg, #ff8c42 0%, #91f78e 100%);
    border-radius: 32rpx;
    padding: 32rpx;
    display: flex;
    align-items: center;
    gap: 24rpx;
    margin-bottom: 24rpx;

    .card-icon {
      font-size: 48rpx;
    }

    .card-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4rpx;

      .card-title {
        font-size: 32rpx;
        font-weight: 700;
        color: #fff;
      }

      .card-desc {
        font-size: 24rpx;
        color: rgba(255, 255, 255, 0.9);
      }
    }

    .card-arrow {
      font-size: 40rpx;
      color: rgba(255, 255, 255, 0.7);
    }
  }

  .quick-row {
    display: flex;
    gap: 16rpx;

    .quick-item {
      flex: 1;
      background: #fff;
      border-radius: 24rpx;
      padding: 32rpx 16rpx;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12rpx;

      .item-icon {
        font-size: 40rpx;
      }

      .item-label {
        font-size: 24rpx;
        color: #564338;
        font-weight: 500;
      }
    }
  }
}

.recent-section {
  padding: 0 32rpx 40rpx;

  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24rpx;

    .section-title {
      font-size: 32rpx;
      font-weight: 700;
      color: #1b1c17;
    }

    .section-more {
      font-size: 26rpx;
      color: #9b4500;
    }
  }

  .empty-recent {
    padding: 80rpx 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12rpx;
    background: #fff;
    border-radius: 32rpx;

    .empty-icon {
      font-size: 80rpx;
    }

    .empty-text {
      font-size: 28rpx;
      color: #564338;
    }

    .empty-sub {
      font-size: 24rpx;
      color: #9b8a7c;
    }
  }

  .dream-list {
    display: flex;
    flex-direction: column;
    gap: 16rpx;

    .dream-item {
      background: #fff;
      border-radius: 24rpx;
      padding: 24rpx;
      display: flex;
      align-items: center;
      gap: 20rpx;

      .dream-cover {
        width: 120rpx;
        height: 120rpx;
        border-radius: 16rpx;
        overflow: hidden;
        flex-shrink: 0;

        image {
          width: 100%;
          height: 100%;
        }
      }

      .dream-info {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 8rpx;
        overflow: hidden;

        .dream-title {
          font-size: 28rpx;
          font-weight: 600;
          color: #1b1c17;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .dream-time {
          font-size: 24rpx;
          color: #9b8a7c;
        }
      }

      .dream-stats {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 8rpx;

        .public-tag {
          padding: 4rpx 12rpx;
          background: rgba(145, 247, 142, 0.2);
          color: #2d8a2a;
          border-radius: 12rpx;
          font-size: 20rpx;
        }

        .stat {
          display: flex;
          align-items: center;
          gap: 4rpx;
          font-size: 22rpx;
          color: #9b8a7c;
        }
      }
    }
  }
}

.stats-section {
  padding: 0 32rpx;

  .section-title {
    font-size: 32rpx;
    font-weight: 700;
    color: #1b1c17;
    margin-bottom: 24rpx;
  }

  .stats-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16rpx;

    .stat-card {
      background: #fff;
      border-radius: 24rpx;
      padding: 32rpx 16rpx;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8rpx;

      .stat-value {
        font-size: 36rpx;
        font-weight: 800;
        color: #9b4500;
      }

      .stat-label {
        font-size: 22rpx;
        color: #9b8a7c;
      }
    }
  }
}

.bottom-padding {
  height: 160rpx;
}
</style>
