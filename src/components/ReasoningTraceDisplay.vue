<template>
  <view class="reasoning-trace-display">
    <!-- 标题栏 -->
    <view class="header" @click="toggleExpand">
      <view class="title">
        <uni-icons type="info" size="16" color="#666"></uni-icons>
        <text class="title-text">{{ hasRealReasoning ? 'AI 推理过程' : '判定步骤' }}</text>
      </view>
      <uni-icons
        :type="isExpanded ? 'top' : 'bottom'"
        size="16"
        color="#999"
      ></uni-icons>
    </view>

    <!-- 展开内容 -->
    <view v-if="isExpanded" class="content">
      <!-- AI真实推理过程 -->
      <view v-if="hasRealReasoning" class="real-reasoning">
        <view class="reasoning-text">{{ aiReasoningTrace }}</view>
      </view>

      <!-- 模板推理步骤 -->
      <view v-else class="template-steps">
        <view v-for="(step, index) in templateSteps" :key="index" class="step-item">
          <view class="step-dot">
            <text>{{ index + 1 }}</text>
          </view>
          <text class="step-text">{{ step }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

interface Props {
  aiReasoningTrace?: string;
  reasoningTrace?: string;
}

const props = defineProps<Props>();

const isExpanded = ref(false);

// 是否有AI真实推理过程
const hasRealReasoning = computed(() => {
  return props.aiReasoningTrace && props.aiReasoningTrace.trim().length > 0;
});

// 模板推理步骤
const templateSteps = computed(() => {
  if (!props.reasoningTrace) {
    return [];
  }
  return props.reasoningTrace.split('\n').filter(s => s.trim().length > 0);
});

const toggleExpand = () => {
  isExpanded.value = !isExpanded.value;
};
</script>

<style scoped lang="scss">
.reasoning-trace-display {
  background: #f8f9fa;
  border-radius: 8px;
  overflow: hidden;
  margin-top: 12px;

  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 16px;
    cursor: pointer;

    .title {
      display: flex;
      align-items: center;
      gap: 6px;

      .title-text {
        font-size: 14px;
        color: #666;
      }
    }
  }

  .content {
    padding: 0 16px 16px;
    border-top: 1px solid #eee;

    .real-reasoning {
      .reasoning-text {
        font-size: 13px;
        color: #333;
        line-height: 1.8;
        white-space: pre-wrap;
      }
    }

    .template-steps {
      .step-item {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        padding: 8px 0;

        &:not(:last-child) {
          border-bottom: 1px dashed #eee;
        }

        .step-dot {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: #fff;
          font-size: 11px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .step-text {
          flex: 1;
          font-size: 13px;
          color: #666;
          line-height: 1.6;
        }
      }
    }
  }
}
</style>
