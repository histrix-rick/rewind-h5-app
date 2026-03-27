<template>
  <view class="wallet-page">
    <!-- 头部卡片 -->
    <view class="wallet-header">
      <view class="header-bg"></view>
      <view class="header-content">
        <view class="wallet-title">我的钱包</view>
        <view class="balance-section">
          <text class="balance-label">梦想币</text>
          <text class="balance-value">{{ wallet?.balance || 0 }}</text>
        </view>
        <view class="stats-row">
          <view class="stat-item">
            <text class="stat-label">累计收入</text>
            <text class="stat-value">{{ wallet?.totalEarned || 0 }}</text>
          </view>
          <view class="stat-divider"></view>
          <view class="stat-item">
            <text class="stat-label">累计支出</text>
            <text class="stat-value">{{ wallet?.totalSpent || 0 }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 交易记录 -->
    <view class="transactions-section">
      <view class="section-header">
        <text class="section-title">交易记录</text>
      </view>

      <scroll-view class="tx-scroll" scroll-y @scrolltolower="loadMore">
        <view v-if="transactionList.length === 0 && !loading" class="empty-state">
          <text class="empty-icon">📝</text>
          <text class="empty-text">暂无交易记录</text>
        </view>

        <view class="tx-list">
          <view v-for="tx in transactionList" :key="tx.id" class="tx-item">
            <view class="tx-left">
              <view class="tx-icon">{{ getTxIcon(tx.transactionType) }}</view>
              <view class="tx-info">
                <view class="tx-title">{{ getTxLabel(tx.transactionType) }}</view>
                <view class="tx-desc">{{ tx.description || '-' }}</view>
                <view class="tx-time">{{ formatTime(tx.createdAt) }}</view>
              </view>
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
      </scroll-view>
    </view>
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

const getTxIcon = (type: TransactionType) => {
  const map: Record<TransactionType, string> = {
    [TransactionType.REWARD]: '🎁',
    [TransactionType.SHARE]: '🎉',
    [TransactionType.CONSUME]: '🛒',
    [TransactionType.TRANSFER_IN]: '📥',
    [TransactionType.TRANSFER_OUT]: '📤',
    [TransactionType.ADMIN_GRANT]: '👑',
    [TransactionType.ADMIN_DEDUCT]: '⚠️'
  };
  return map[type] || '💰';
};

const getTxLabel = (type: TransactionType) => {
  const map: Record<TransactionType, string> = {
    [TransactionType.REWARD]: '奖励',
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
.wallet-page {
  min-height: 100vh;
  background: #fbf9f1;
  display: flex;
  flex-direction: column;
}

.wallet-header {
  position: relative;
  padding: 40rpx 32rpx 60rpx;
  overflow: hidden;

  .header-bg {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(135deg, #ff8c42 0%, #91f78e 100%);
  }

  .header-content {
    position: relative;
    z-index: 1;

    .wallet-title {
      font-size: 32rpx;
      font-weight: 600;
      color: #fff;
      margin-bottom: 40rpx;
    }

    .balance-section {
      display: flex;
      flex-direction: column;
      gap: 12rpx;
      margin-bottom: 40rpx;

      .balance-label {
        font-size: 28rpx;
        color: rgba(255, 255, 255, 0.9);
      }

      .balance-value {
        font-size: 80rpx;
        font-weight: 800;
        color: #fff;
        line-height: 1;
      }
    }

    .stats-row {
      display: flex;
      align-items: center;
      background: rgba(255, 255, 255, 0.2);
      border-radius: 24rpx;
      padding: 28rpx 0;

      .stat-item {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8rpx;

        .stat-label {
          font-size: 24rpx;
          color: rgba(255, 255, 255, 0.9);
        }

        .stat-value {
          font-size: 32rpx;
          font-weight: 700;
          color: #fff;
        }
      }

      .stat-divider {
        width: 1rpx;
        height: 48rpx;
        background: rgba(255, 255, 255, 0.3);
      }
    }
  }
}

.transactions-section {
  flex: 1;
  background: #fbf9f1;
  border-radius: 40rpx 40rpx 0 0;
  margin-top: -32rpx;
  padding: 32rpx;
  display: flex;
  flex-direction: column;

  .section-header {
    margin-bottom: 24rpx;

    .section-title {
      font-size: 32rpx;
      font-weight: 700;
      color: #1b1c17;
    }
  }
}

.tx-scroll {
  flex: 1;
}

.empty-state {
  padding: 120rpx 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;

  .empty-icon {
    font-size: 100rpx;
  }

  .empty-text {
    font-size: 28rpx;
    color: #9b8a7c;
  }
}

.tx-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  padding-bottom: 40rpx;
}

.tx-item {
  background: #fff;
  border-radius: 24rpx;
  padding: 28rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;

  .tx-left {
    display: flex;
    align-items: center;
    gap: 20rpx;
    flex: 1;

    .tx-icon {
      width: 80rpx;
      height: 80rpx;
      background: #f0eee6;
      border-radius: 20rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 40rpx;
      flex-shrink: 0;
    }

    .tx-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4rpx;
      overflow: hidden;

      .tx-title {
        font-size: 28rpx;
        font-weight: 600;
        color: #1b1c17;
      }

      .tx-desc {
        font-size: 24rpx;
        color: #9b8a7c;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .tx-time {
        font-size: 22rpx;
        color: #c4bbb0;
      }
    }
  }

  .tx-right {
    .tx-amount {
      font-size: 32rpx;
      font-weight: 700;
      color: #f56c6c;

      &.income {
        color: #67c23a;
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
</style>
