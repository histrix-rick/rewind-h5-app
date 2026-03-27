// ==========================================
// 钱包相关API
// ==========================================

import { get } from '@/utils/request';
import type { Wallet, WalletTransaction, PageResponse } from '@/types';

// 获取我的钱包
export const getWallet = () => {
  return get<Wallet>('/api/wallet');
};

// 获取交易记录
export const getTransactions = (params?: { type?: number; page?: number; size?: number }) => {
  return get<PageResponse<WalletTransaction>>('/api/wallet/transactions', params);
};
