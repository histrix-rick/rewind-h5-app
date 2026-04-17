<template>
  <view class="ai-chat-page">
    <header class="top-nav">
      <view class="nav-left">
        <button class="nav-button" @click="goBack">
          <text class="material-icon">arrow_back_ios</text>
        </button>
      </view>
      <view class="nav-center">
        <h1 class="nav-title">AI智能客服</h1>
      </view>
      <view class="nav-right"></view>
    </header>

    <main class="main-content">
      <view class="chat-messages" ref="chatMessagesRef">
        <view class="message assistant">
          <view class="message-avatar">
            <text class="material-icon">smart_toy</text>
          </view>
          <view class="message-content">
            <text class="message-text">您好！我是AI智能客服小梦，有什么可以帮助您的吗？</text>
          </view>
        </view>
        <view v-for="(msg, index) in chatMessageList" :key="index" :class="['message', msg.role]">
          <view v-if="msg.role === 'assistant'" class="message-avatar">
            <text class="material-icon">smart_toy</text>
          </view>
          <view class="message-content">
            <text class="message-text">{{ msg.content }}</text>
          </view>
          <view v-if="msg.role === 'user'" class="message-avatar user">
            <text class="material-icon">person</text>
          </view>
        </view>
      </view>
      <view class="chat-input-area">
        <input
          class="chat-input"
          v-model="chatInput"
          placeholder="请输入您的问题..."
          @confirm="sendChatMessage"
        />
        <button class="send-btn" @click="sendChatMessage" :disabled="sendingChat">
          <text class="material-icon">send</text>
        </button>
      </view>
    </main>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { sendAIChatMessage } from '@/api/customerService';
import type { ChatMessage } from '@/api/customerService';

const chatMessageList = ref<ChatMessage[]>([]);
const chatInput = ref('');
const sendingChat = ref(false);

const goBack = () => {
  uni.navigateBack();
};

const sendChatMessage = async () => {
  if (!chatInput.value.trim() || sendingChat.value) return;

  const message = chatInput.value.trim();
  chatInput.value = '';

  chatMessageList.value.push({
    role: 'user',
    content: message
  });

  sendingChat.value = true;

  try {
    const response = await sendAIChatMessage({ message });
    if (response?.answer) {
      chatMessageList.value.push({
        role: 'assistant',
        content: response.answer
      });
    }
  } catch (error) {
    console.error('发送消息失败:', error);
    uni.showToast({
      title: '发送失败，请稍后重试',
      icon: 'none'
    });
    chatMessageList.value.push({
      role: 'assistant',
      content: '抱歉，服务暂时不可用，请稍后重试或提交工单联系人工客服。'
    });
  } finally {
    sendingChat.value = false;
  }
};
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

.ai-chat-page {
  min-height: 100vh;
  background-color: #F2F2F7;
  display: flex;
  flex-direction: column;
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
  flex: 1;
  padding-top: 128rpx;
  padding-bottom: 32rpx;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.chat-messages {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  overflow-y: auto;
  padding: 32rpx;
}

.message {
  display: flex;
  gap: 16rpx;
  align-items: flex-start;

  &.user {
    flex-direction: row-reverse;
  }
}

.message-avatar {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  &.user {
    background: #007AFF;
  }

  .material-icon {
    color: #ffffff;
    font-size: 40rpx;
  }
}

.message-content {
  flex: 1;
  background: #ffffff;
  border-radius: 24rpx;
  padding: 24rpx 32rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);

  .message.user & {
    background: #007AFF;
  }
}

.message-text {
  font-size: 28rpx;
  color: #1a1c1f;
  line-height: 1.6;

  .message.user & {
    color: #ffffff;
  }
}

.chat-input-area {
  display: flex;
  gap: 16rpx;
  padding: 24rpx 32rpx;
  border-top: 1px solid rgba(193, 198, 215, 0.2);
  background: #ffffff;
}

.chat-input {
  flex: 1;
  background: #F2F2F7;
  border-radius: 9999px;
  padding: 20rpx 32rpx;
  font-size: 28rpx;
}

.send-btn {
  width: 88rpx;
  height: 88rpx;
  border-radius: 50%;
  background: #007AFF;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  padding: 0;

  &:disabled {
    background: #C1C6D7;
  }

  .material-icon {
    color: #ffffff;
    font-size: 36rpx;
  }
}
</style>
