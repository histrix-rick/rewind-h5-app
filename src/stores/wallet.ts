// ==========================================
// 钱包状态管理
// ==========================================

import { defineStore } from 'pinia';
import { ref } from 'vue';
import { getWallet } from '@/api/wallet';
import type { Wallet } from '@/types';

export const useWalletStore = defineStore('wallet', () => {
  const wallet = ref<Wallet | null>(null);
  const loading = ref(false);

  // 获取钱包信息
  const fetchWallet = async () => {
    loading.value = true;
    try {
      const data = await getWallet();
      wallet.value = data;
      return data;
    } catch (e) {
      console.error('获取钱包失败:', e);
      throw e;
    } finally {
      loading.value = false;
    }
  };

  // 更新余额（本地更新）
  const updateBalance = (newBalance: number) => {
    if (wallet.value) {
      wallet.value.balance = newBalance;
    }
  };

  return {
    wallet,
    loading,
    fetchWallet,
    updateBalance
  };
});
