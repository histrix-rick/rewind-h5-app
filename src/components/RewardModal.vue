<template>
  <view class="reward-modal-mask" v-if="visible" @click="handleClose">
    <view class="reward-modal-content" @click.stop>
      <view class="reward-header">
        <text class="reward-title">打赏梦境</text>
        <text class="reward-close" @click="handleClose">×</text>
      </view>

      <view class="reward-body">
        <!-- 金额选择 -->
        <view class="amount-section">
          <text class="section-label">选择打赏金额</text>
          <view class="amount-grid">
            <view
              v-for="amount in presetAmounts"
              :key="amount"
              class="amount-item"
              :class="{ active: selectedAmount === amount }"
              @click="selectedAmount = amount"
            >
              <text class="amount-text">{{ amount }}</text>
              <text class="amount-unit">梦想币</text>
            </view>
          </view>
          <view class="custom-amount">
            <text class="custom-label">自定义</text>
            <view class="custom-input-wrapper">
              <input
                class="custom-input"
                type="number"
                v-model="customAmountStr"
                placeholder="输入金额"
                @input="onCustomAmountInput"
              />
              <text class="custom-unit">梦想币</text>
            </view>
          </view>
        </view>

        <!-- 留言 -->
        <view class="message-section">
          <text class="section-label">留言（选填）</text>
          <view class="message-input-wrapper">
            <textarea
              class="message-input"
              v-model="message"
              placeholder="说点什么..."
              maxlength="200"
              auto-height
              :maxlength="200"
            />
            <text class="message-counter">{{ message.length }}/200</text>
          </view>
        </view>

        <!-- 钱包余额 -->
        <view class="balance-section">
          <text class="balance-label">我的钱包</text>
          <text class="balance-value">{{ walletBalance }} 梦想币</text>
        </view>
      </view>

      <view class="reward-footer">
        <button class="cancel-btn" @click="handleClose">取消</button>
        <button
          class="confirm-btn"
          :class="{ 'insufficient': walletBalance < getFinalAmount() }"
          :disabled="rewarding || !isAmountValid"
          @click="handleConfirm"
        >
          {{ rewarding ? '打赏中...' : `打赏 ${getFinalAmount()} 梦想币` }}
        </button>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useWalletStore } from '@/stores/wallet';

interface Props {
  visible: boolean;
  dreamId: string;
  dreamTitle: string;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'confirm', amount: number, message?: string): void;
}>();

const walletStore = useWalletStore();

const presetAmounts = [10, 50, 100, 500, 1000];
const selectedAmount = ref<number | null>(10);
const customAmountStr = ref('');
const customAmount = ref<number | null>(null);
const message = ref('');
const rewarding = ref(false);

const walletBalance = computed(() => walletStore.wallet?.balance || 0);

const isAmountValid = computed(() => {
  const amount = getFinalAmount();
  return amount > 0 && amount <= 100000;
});

const getFinalAmount = () => {
  if (customAmount.value && customAmount.value > 0) {
    return customAmount.value;
  }
  return selectedAmount.value || 0;
};

const onCustomAmountInput = () => {
  const val = parseInt(customAmountStr.value);
  if (!isNaN(val) && val > 0) {
    customAmount.value = val;
    selectedAmount.value = null;
  } else {
    customAmount.value = null;
  }
};

const handleClose = () => {
  emit('close');
};

const handleConfirm = async () => {
  const amount = getFinalAmount();
  console.log('打赏确认：amount=', amount, 'wallet=', walletStore.wallet);

  if (amount <= 0) {
    uni.showToast({ title: '请选择打赏金额', icon: 'none' });
    return;
  }

  if (!walletStore.wallet || walletStore.wallet.balance < amount) {
    console.log('余额不足：wallet.balance=', walletStore.wallet?.balance, '需要：', amount);
    // 先关闭弹框，再显示提示
    emit('close');
    setTimeout(() => {
      uni.showModal({
        title: '余额不足',
        content: `当前余额：${walletStore.wallet?.balance || 0} 梦想币\n所需金额：${amount} 梦想币`,
        showCancel: false,
        confirmText: '知道了'
      });
    }, 100);
    return;
  }

  rewarding.value = true;
  try {
    emit('confirm', amount, message.value.trim() || undefined);
  } finally {
    rewarding.value = false;
  }
};

watch(() => props.visible, (val) => {
  if (val) {
    // 从store获取钱包数据，如果没有则加载
    if (!walletStore.wallet) {
      walletStore.fetchWallet();
    }
    selectedAmount.value = 10;
    customAmountStr.value = '';
    customAmount.value = null;
    message.value = '';
  }
});
</script>

<style lang="scss" scoped>
.reward-modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 32rpx;
  box-sizing: border-box;
}

.reward-modal-content {
  width: 100%;
  max-width: 600rpx;
  background: #fff;
  border-radius: 32rpx;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  max-height: 80vh;
}

.reward-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 32rpx;
  border-bottom: 1rpx solid #f0eee6;
  flex-shrink: 0;

  .reward-title {
    font-size: 32rpx;
    font-weight: 700;
    color: #1b1c17;
  }

  .reward-close {
    font-size: 48rpx;
    color: #9b8a7c;
    line-height: 1;
  }
}

.reward-body {
  padding: 32rpx;
  flex: 1;
  overflow-y: auto;
}

.amount-section {
  margin-bottom: 32rpx;

  .section-label {
    display: block;
    font-size: 28rpx;
    font-weight: 600;
    color: #1b1c17;
    margin-bottom: 16rpx;
  }

  .amount-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16rpx;
    margin-bottom: 24rpx;

    .amount-item {
      padding: 24rpx 16rpx;
      background: #fbf9f1;
      border-radius: 16rpx;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4rpx;
      border: 2rpx solid transparent;
      transition: all 0.2s;

      &.active {
        background: linear-gradient(135deg, rgba(255, 140, 66, 0.1) 0%, rgba(145, 247, 142, 0.1) 100%);
        border-color: #ff8c42;
      }

      .amount-text {
        font-size: 32rpx;
        font-weight: 700;
        color: #1b1c17;
      }

      .amount-unit {
        font-size: 20rpx;
        color: #9b8a7c;
      }
    }
  }

  .custom-amount {
    display: flex;
    align-items: center;
    gap: 16rpx;

    .custom-label {
      font-size: 24rpx;
      color: #564338;
      flex-shrink: 0;
    }

    .custom-input-wrapper {
      flex: 1;
      display: flex;
      align-items: center;
      padding: 16rpx 20rpx;
      background: #fbf9f1;
      border-radius: 16rpx;

      .custom-input {
        flex: 1;
        font-size: 28rpx;
        color: #1b1c17;
      }

      .custom-unit {
        font-size: 24rpx;
        color: #9b8a7c;
        flex-shrink: 0;
      }
    }
  }
}

.message-section {
  margin-bottom: 32rpx;

  .section-label {
    display: block;
    font-size: 28rpx;
    font-weight: 600;
    color: #1b1c17;
    margin-bottom: 12rpx;
  }

  .message-input-wrapper {
    position: relative;
    padding: 20rpx;
    background: #fbf9f1;
    border-radius: 16rpx;

    .message-input {
      width: 100%;
      min-height: 120rpx;
      font-size: 28rpx;
      color: #1b1c17;
      line-height: 1.6;
      box-sizing: border-box;
    }

    .message-counter {
      position: absolute;
      right: 20rpx;
      bottom: 12rpx;
      font-size: 22rpx;
      color: #9b8a7c;
    }
  }
}

.balance-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 24rpx;
  background: linear-gradient(135deg, rgba(145, 247, 142, 0.15) 0%, rgba(255, 140, 66, 0.1) 100%);
  border-radius: 16rpx;

  .balance-label {
    font-size: 24rpx;
    color: #2d8a2a;
  }

  .balance-value {
    font-size: 32rpx;
    font-weight: 700;
    color: #9b4500;
  }
}

.reward-footer {
  display: flex;
  gap: 16rpx;
  padding: 24rpx 32rpx;
  border-top: 1rpx solid #f0eee6;
  flex-shrink: 0;

  .cancel-btn,
  .confirm-btn {
    flex: 1;
    padding: 28rpx 0;
    border-radius: 32rpx;
    font-size: 28rpx;
    font-weight: 600;
    border: none;

    &::after {
      border: none;
    }
  }

  .cancel-btn {
    background: #f0eee6;
    color: #564338;
  }

  .confirm-btn {
    background: linear-gradient(135deg, #ff8c42 0%, #91f78e 100%);
    color: #fff;

    &:disabled {
      opacity: 0.5;
    }

    &.insufficient {
      background: #f0eee6;
      color: #9b8a7c;
    }
  }
}
</style>
