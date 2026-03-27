// ==========================================
// 资产管理相关API
// ==========================================

import { get, post, put, del, patch } from '@/utils/request';
import type {
  DreamAsset,
  DreamAssetRequest,
  CashFlowRecord,
  PropertyPriceEstimateRequest,
  PropertyPriceEstimateResponse,
  CompleteAssetInfoRequest
} from '@/types';

// ==========================================
// 梦境资产 API
// ==========================================

// 获取梦境的所有活跃资产
export const getActiveAssetsByDream = (dreamId: string) => {
  return get<DreamAsset[]>(`/api/dream-assets/dream/${dreamId}/active`);
};

// 获取梦境的所有资产（包括非活跃）
export const getAllAssetsByDream = (dreamId: string) => {
  return get<DreamAsset[]>(`/api/dream-assets/dream/${dreamId}/all`);
};

// 获取梦境指定节点的资产
export const getAssetsByDreamAndNode = (dreamId: string, nodeId: string) => {
  return get<DreamAsset[]>(`/api/dream-assets/dream/${dreamId}/node/${nodeId}`);
};

// 获取资产详情
export const getAssetById = (id: string) => {
  return get<DreamAsset>(`/api/dream-assets/${id}`);
};

// 添加资产
export const addAsset = (dreamId: string, nodeId: string, data: DreamAssetRequest) => {
  return post<DreamAsset>(`/api/dream-assets/dream/${dreamId}/node/${nodeId}`, data);
};

// 更新资产
export const updateAsset = (id: string, data: DreamAssetRequest) => {
  return put<DreamAsset>(`/api/dream-assets/${id}`, data);
};

// 标记资产为非活跃
export const deactivateAsset = (id: string) => {
  return patch<void>(`/api/dream-assets/${id}/deactivate`);
};

// 删除资产
export const deleteAsset = (id: string) => {
  return del<void>(`/api/dream-assets/${id}`);
};

// ==========================================
// 房价估算与资产完善 API
// ==========================================

// 估算房价
export const estimatePropertyPrice = (data: PropertyPriceEstimateRequest) => {
  return post<PropertyPriceEstimateResponse>('/api/property-estimate/estimate', data);
};

// 完善资产信息
export const completeAssetInfo = (nodeId: string, data: CompleteAssetInfoRequest) => {
  return post<void>(`/api/property-estimate/complete/${nodeId}`, data);
};

// 检查资产信息是否已完善
export const checkAssetInfoCompleted = (nodeId: string) => {
  return get<boolean>(`/api/property-estimate/check/${nodeId}`);
};

// 快速创建房产资产（带价格估算）
export const createRealtyAssetWithEstimate = (
  dreamId: string,
  nodeId: string,
  data: PropertyPriceEstimateRequest
) => {
  return post<DreamAsset>(`/api/property-estimate/create-realty/${dreamId}/${nodeId}`, data);
};
