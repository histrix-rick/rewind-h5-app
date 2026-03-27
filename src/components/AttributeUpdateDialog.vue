<template>
  <view class="attribute-update-dialog" v-if="visible">
    <view class="mask" @click="handleCancel"></view>
    <view class="dialog-content">
      <!-- 标题 -->
      <view class="dialog-header">
        <text class="dialog-title">决策成功！</text>
      </view>

      <!-- 资金影响 -->
      <view v-if="financialImpact" class="section">
        <view class="section-title">
          <uni-icons type="wallet" size="18" color="#07c160"></uni-icons>
          <text>资金变动</text>
        </view>
        <view class="financial-impact">
          <view class="impact-item">
            <text class="label">变动金额</text>
            <text :class="['amount', financialImpact.amountChange >= 0 ? 'positive' : 'negative']">
              {{ financialImpact.amountChange >= 0 ? '+' : '' }}{{ formatAmount(financialImpact.amountChange) }}
            </text>
          </view>
          <view class="impact-item">
            <text class="label">最新余额</text>
            <text class="amount balance">{{ formatAmount(financialImpact.newBalance) }}</text>
          </view>
          <view v-if="financialImpact.description" class="impact-desc">
            {{ financialImpact.description }}
          </view>
        </view>
      </view>

      <!-- 属性变化 -->
      <view v-if="hasAttributeChanges" class="section">
        <view class="section-title">
          <uni-icons type="stats" size="18" color="#667eea"></uni-icons>
          <text>属性变化</text>
        </view>
        <view class="attribute-changes">
          <view
            v-for="(change, key) in attributeChanges"
            :key="key"
            class="attr-item"
          >
            <text class="attr-name">{{ getAttributeName(key) }}</text>
            <text :class="['attr-change', change >= 0 ? 'positive' : 'negative']">
              {{ change >= 0 ? '+' : '' }}{{ change }}
            </text>
          </view>
        </view>
      </view>

      <!-- 更新选项 -->
      <view class="section update-options">
        <view class="section-title">
          <uni-icons type="settings" size="18" color="#ff976a"></uni-icons>
          <text>是否更新以下信息？</text>
        </view>
        <view class="options-list">
          <view class="option-item" @click="toggleUpdateRelationship">
            <view :class="['checkbox', updateRelationship ? 'checked' : '']">
              <uni-icons v-if="updateRelationship" type="checkmarkempty" size="16" color="#fff"></uni-icons>
            </view>
            <text class="option-text">更新社会关系</text>
          </view>
          <view class="option-item" @click="toggleUpdateIdentity">
            <view :class="['checkbox', updateIdentity ? 'checked' : '']">
              <uni-icons v-if="updateIdentity" type="checkmarkempty" size="16" color="#fff"></uni-icons>
            </view>
            <text class="option-text">更新身份信息</text>
          </view>
        </view>
      </view>

      <!-- 按钮 -->
      <view class="dialog-footer">
        <button class="btn btn-cancel" @click="handleCancel">取消</button>
        <button class="btn btn-confirm" @click="handleConfirm">确认</button>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

interface FinancialImpact {
  amountChange: number;
  newBalance: number;
  description?: string;
}

interface AttributeChanges {
  [key: string]: number;
}

interface Props {
  visible: boolean;
  financialImpact?: FinancialImpact;
  attributeChanges?: AttributeChanges;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  confirm: [updateRelationship: boolean, updateIdentity: boolean];
  cancel: [];
}>();

const updateRelationship = ref(false);
const updateIdentity = ref(false);

const hasAttributeChanges = computed(() => {
  return props.attributeChanges && Object.keys(props.attributeChanges).length > 0;
});

const attributeChanges = computed(() => {
  return props.attributeChanges || {};
});

const formatAmount = (amount: number) => {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY'
  }).format(amount);
};

const getAttributeName = (key: string) => {
  const names: Record<string, string> = {
    financialPower: '财力',
    intelligence: '智力',
    physicalPower: '体力',
    charisma: '魅力',
    luck: '运气'
  };
  return names[key] || key;
};

const toggleUpdateRelationship = () => {
  updateRelationship.value = !updateRelationship.value;
};

const toggleUpdateIdentity = () => {
  updateIdentity.value = !updateIdentity.value;
};

const handleConfirm = () => {
  emit('confirm', updateRelationship.value, updateIdentity.value);
  reset();
};

const handleCancel = () => {
  emit('cancel');
  reset();
};

const reset = () => {
  updateRelationship.value = false;
  updateIdentity.value = false;
};
</script>

<style scoped lang="scss">
.attribute-update-dialog {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;

  .mask {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
  }

  .dialog-content {
    position: relative;
    background: #fff;
    border-radius: 16px;
    width: 100%;
    max-width: 340px;
    max-height: 80vh;
    overflow-y: auto;

    .dialog-header {
      padding: 20px 20px 0;
      text-align: center;

      .dialog-title {
        font-size: 18px;
        font-weight: 600;
        color: #333;
      }
    }

    .section {
      padding: 16px 20px;

      &:not(:last-child) {
        border-bottom: 1px solid #f0f0f0;
      }

      .section-title {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 14px;
        font-weight: 500;
        color: #333;
        margin-bottom: 12px;
      }

      .financial-impact {
        .impact-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 8px 0;

          .label {
            font-size: 14px;
            color: #666;
          }

          .amount {
            font-size: 16px;
            font-weight: 600;

            &.positive {
              color: #07c160;
            }

            &.negative {
              color: #fa5151;
            }

            &.balance {
              color: #333;
            }
          }
        }

        .impact-desc {
          font-size: 12px;
          color: #999;
          margin-top: 8px;
          padding-top: 8px;
          border-top: 1px dashed #f0f0f0;
        }
      }

      .attribute-changes {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;

        .attr-item {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          background: #f8f9fa;
          border-radius: 20px;

          .attr-name {
            font-size: 13px;
            color: #666;
          }

          .attr-change {
            font-size: 14px;
            font-weight: 600;

            &.positive {
              color: #07c160;
            }

            &.negative {
              color: #fa5151;
            }
          }
        }
      }

      .options-list {
        .option-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 0;
          cursor: pointer;

          .checkbox {
            width: 20px;
            height: 20px;
            border: 2px solid #ddd;
            border-radius: 4px;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.2s;

            &.checked {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              border-color: transparent;
            }
          }

          .option-text {
            font-size: 14px;
            color: #333;
          }
        }
      }
    }

    .dialog-footer {
      display: flex;
      gap: 12px;
      padding: 16px 20px 20px;

      .btn {
        flex: 1;
        height: 44px;
        border: none;
        border-radius: 22px;
        font-size: 15px;
        font-weight: 500;

        &.btn-cancel {
          background: #f5f5f5;
          color: #666;
        }

        &.btn-confirm {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: #fff;
        }
      }
    }
  }
}
</style>
