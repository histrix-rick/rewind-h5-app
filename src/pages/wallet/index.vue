<template>
  <view class="wallet-page">
    <header class="top-nav">
      <view class="nav-left">
        <button class="nav-button" @click="goBack">
          <text class="material-icon">arrow_back_ios</text>
        </button>
      </view>
      <view class="nav-center">
        <h1 class="nav-title">我的钱包</h1>
      </view>
      <view class="nav-right"></view>
    </header>

    <main class="main-content">
      <!-- 钱包余额卡片 -->
      <section class="balance-section">
        <view class="balance-card">
          <view class="balance-header">
            <text class="material-icon balance-icon">wallet</text>
            <text class="balance-label">梦想币余额</text>
          </view>
          <text class="balance-value">{{ wallet?.balance || 0 }}</text>
          <view class="stats-row">
            <view class="stat-item">
              <text class="stat-label">累计收入</text>
              <text class="stat-value income">+{{ wallet?.totalEarned || 0 }}</text>
            </view>
            <view class="stat-divider"></view>
            <view class="stat-item">
              <text class="stat-label">累计支出</text>
              <text class="stat-value expense">-{{ wallet?.totalSpent || 0 }}</text>
            </view>
          </view>
        </view>
      </section>

      <!-- 交易记录 -->
      <section class="transactions-section">
        <view class="section-header">
          <text class="section-title">交易记录</text>
        </view>

        <view v-if="transactionList.length === 0 && !loading" class="empty-state">
          <text class="material-icon empty-icon">receipt_long</text>
          <text class="empty-text">暂无交易记录</text>
        </view>

        <view class="tx-list">
          <view v-for="tx in transactionList" :key="tx.id" class="tx-item">
            <view class="tx-icon-wrapper">
              <text class="material-icon tx-icon">{{ getTxIcon(tx.transactionType) }}</text>
            </view>
            <view class="tx-info">
              <view class="tx-title">{{ getTxLabel(tx.transactionType) }}</view>
              <view class="tx-desc">{{ tx.description || '-' }}</view>
              <view class="tx-time">{{ formatTime(tx.createdAt) }}</view>
            </view>
            <view class="tx-right">
              <text class="tx-amount" :class="{ income: isIncome(tx.transactionType) }">
                {{ isIncome(tx.transactionType) ? '+' : '-' }}{{ tx.amount }}
              </text>
            </view>
          </view>
        </view>

        <view v-if="loading" class="loading-state">
          <text>加载中...</text>
        </view>
      </section>
    </main>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useWalletStore } from '@/stores/wallet';
import { getTransactions } from '@/api/wallet';
import type { WalletTransaction, TransactionType } from '@/types';

const walletStore = useWalletStore();

const transactionList = ref<WalletTransaction[]>([]);
const loading = ref(false);
const page = ref(0);
const hasMore = ref(true);

const wallet = computed(() => walletStore.wallet);

const goBack = () => {
  uni.navigateBack();
};

const getTxIcon = (type: TransactionType) => {
  const map: Record<TransactionType, string> = {
    [TransactionType.REWARD]: 'redeem',
    [TransactionType.SHARE]: 'share',
    [TransactionType.CONSUME]: 'shopping_cart',
    [TransactionType.TRANSFER_IN]: 'move_down',
    [TransactionType.TRANSFER_OUT]: 'move_up',
    [TransactionType.ADMIN_GRANT]: 'admin_panel_settings',
    [TransactionType.ADMIN_DEDUCT]: 'remove_circle'
  };
  return map[type] || 'payments';
};

const getTxLabel = (type: TransactionType) => {
  const map: Record<TransactionType, string> = {
    [TransactionType.REWARD]: '打赏奖励',
    [TransactionType.SHARE]: '分享收益',
    [TransactionType.CONSUME]: '消费',
    [TransactionType.TRANSFER_IN]: '转入',
    [TransactionType.TRANSFER_OUT]: '转出',
    [TransactionType.ADMIN_GRANT]: '管理员发放',
    [TransactionType.ADMIN_DEDUCT]: '管理员扣除'
  };
  return map[type] || '未知';
};

const isIncome = (type: TransactionType) => {
  return [
    TransactionType.REWARD,
    TransactionType.SHARE,
    TransactionType.TRANSFER_IN,
    TransactionType.ADMIN_GRANT
  ].includes(type);
};

const formatTime = (timeStr: string) => {
  const date = new Date(timeStr);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
};

const loadWallet = async () => {
  try {
    await walletStore.fetchWallet();
  } catch (e) {
    console.error(e);
  }
};

const loadTransactions = async (reset = false) => {
  if (reset) {
    page.value = 0;
    hasMore.value = true;
    transactionList.value = [];
  }

  if (!hasMore.value) return;

  loading.value = true;
  try {
    const res = await getTransactions({
      page: page.value,
      size: 20
    });
    if (res.content) {
      transactionList.value = [...transactionList.value, ...res.content];
      hasMore.value = res.content.length === 20;
      page.value++;
    }
  } catch (e) {
    console.error(e);
  } finally {
    loading.value = false;
  }
};

const loadMore = () => {
  if (!loading.value && hasMore.value) {
    loadTransactions();
  }
};

onMounted(() => {
  loadWallet();
  loadTransactions(true);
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

.wallet-page {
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
  padding-top: 192rpx;
  padding-bottom: 160rpx;
  padding-left: 32rpx;
  padding-right: 32rpx;
  max-width: 750rpx;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 40rpx;
  width: 100%;
  box-sizing: border-box;
}

.balance-section {
  .balance-card {
    background: linear-gradient(135deg, #0058bc 0%, #0070eb 100%);
    border-radius: 32rpx;
    padding: 48rpx 40rpx;
    box-shadow: 0 8rpx 32rpx rgba(0, 88, 188, 0.3);
    overflow: hidden;
    position: relative;

    &::before {
      content: '';
      position: absolute;
      top: -80rpx;
      right: -80rpx;
      width: 240rpx;
      height: 240rpx;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 50%;
    }

    &::after {
      content: '';
      position: absolute;
      bottom: -120rpx;
      left: -100rpx;
      width: 320rpx;
      height: 320rpx;
      background: rgba(255, 255, 255, 0.08);
      border-radius: 50%;
    }
  }

  .balance-header {
    display: flex;
    align-items: center;
    gap: 12rpx;
    margin-bottom: 16rpx;
    position: relative;
    z-index: 1;
  }

  .balance-icon {
    color: rgba(255, 255, 255, 0.8);
    font-size: 40rpx;
  }

  .balance-label {
    font-size: 28rpx;
    color: rgba(255, 255, 255, 0.8);
    font-weight: 500;
  }

  .balance-value {
    font-size: 96rpx;
    font-weight: 800;
    color: #ffffff;
    line-height: 1;
    margin-bottom: 40rpx;
    position: relative;
    z-index: 1;
  }

  .stats-row {
    display: flex;
    align-items: center;
    background: rgba(255, 255, 255, 0.15);
    border-radius: 24rpx;
    padding: 28rpx 0;
    position: relative;
    z-index: 1;

    .stat-item {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8rpx;

      .stat-label {
        font-size: 24rpx;
        color: rgba(255, 255, 255, 0.8);
      }

      .stat-value {
        font-size: 32rpx;
        font-weight: 700;
        color: #ffffff;

        &.income {
          color: #91f78e;
        }

        &.expense {
          color: #ffb595;
        }
      }
    }

    .stat-divider {
      width: 1rpx;
      height: 48rpx;
      background: rgba(255, 255, 255, 0.3);
    }
  }
}

.section-header {
  margin-bottom: 24rpx;

  .section-title {
    font-size: 32rpx;
    font-weight: 600;
    color: #1a1c1f;
  }
}

.empty-state {
  padding: 120rpx 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;

  .empty-icon {
    font-size: 120rpx;
    color: #C1C6D7;
  }

  .empty-text {
    font-size: 28rpx;
    color: #717786;
  }
}

.tx-list {
  background: #ffffff;
  border-radius: 24rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);
}

.tx-item {
  display: flex;
  align-items: center;
  padding: 32rpx 40rpx;
  gap: 24rpx;
  position: relative;

  &:not(:last-child)::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 112rpx;
    right: 40rpx;
    height: 1px;
    background: rgba(193, 198, 215, 0.2);
  }

  &:active {
    background: #F3F3F8;
  }
}

.tx-icon-wrapper {
  width: 80rpx;
  height: 80rpx;
  border-radius: 20rpx;
  background: #F2F2F7;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  .tx-icon {
    color: #007AFF;
    font-size: 40rpx;
  }
}

.tx-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4rpx;
  overflow: hidden;

  .tx-title {
    font-size: 30rpx;
    font-weight: 600;
    color: #1a1c1f;
  }

  .tx-desc {
    font-size: 24rpx;
    color: #717786;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .tx-time {
    font-size: 22rpx;
    color: #C1C6D7;
  }
}

.tx-right {
  flex-shrink: 0;

  .tx-amount {
    font-size: 32rpx;
    font-weight: 700;
    color: #ff3b30;

    &.income {
      color: #34c759;
    }
  }
}

.loading-state {
  padding: 40rpx 0;
  text-align: center;
  color: #717786;
  font-size: 28rpx;
}
</style>
