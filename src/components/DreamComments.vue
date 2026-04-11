<template>
  <view class="dream-comments">
    <view class="comments-header">
      <text class="comments-title">评论 ({{ totalCount }})</text>
    </view>

    <!-- 发表评论 -->
    <view class="comment-input-section">
      <textarea
        v-model="commentContent"
        class="comment-input"
        placeholder="写下你的评论..."
        maxlength="1000"
        auto-height
      />
      <button
        class="submit-comment-btn"
        :disabled="!commentContent.trim() || submitting"
        @click="submitComment"
      >
        {{ submitting ? '发送中...' : '发送' }}
      </button>
    </view>

    <!-- 评论列表 -->
    <view v-if="comments.length === 0" class="empty-comments">
      <text class="empty-icon">💬</text>
      <text class="empty-text">暂无评论</text>
    </view>

    <view v-else class="comments-list">
      <view
        v-for="comment in comments"
        :key="comment.id"
        class="comment-item"
      >
        <view class="comment-header">
          <view class="comment-avatar">
            <text class="avatar-text">{{ (comment.nickname || comment.username || 'U').charAt(0).toUpperCase() }}</text>
          </view>
          <view class="comment-info">
            <text class="comment-user">{{ comment.nickname || comment.username || '用户' }}</text>
            <text class="comment-time">{{ formatTime(comment.createdAt) }}</text>
          </view>
          <button
            v-if="comment.userId === currentUserId"
            class="delete-btn"
            @click="handleDeleteComment(comment.id)"
          >
            删除
          </button>
        </view>
        <view class="comment-content">{{ comment.content }}</view>
        <view class="comment-actions">
          <text class="action-item">❤️ {{ comment.likeCount }}</text>
          <text class="action-item">回复</text>
        </view>
      </view>
    </view>

    <view v-if="hasMore" class="load-more">
      <button class="load-more-btn" @click="loadMore" :disabled="loading">
        {{ loading ? '加载中...' : '加载更多' }}
      </button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useUserStore } from '@/stores/user';
import {
  getDreamComments,
  addDreamComment,
  deleteDreamComment
} from '@/api/interaction';
import type { DreamCommentResponse } from '@/types';

const props = defineProps<{
  dreamId: string;
  isOwner: boolean;
}>();

const userStore = useUserStore();
const currentUserId = computed(() => userStore.userInfo?.userId || '');

const comments = ref<DreamCommentResponse[]>([]);
const commentContent = ref('');
const submitting = ref(false);
const loading = ref(false);
const page = ref(0);
const hasMore = ref(true);
const PAGE_SIZE = 20;

const totalCount = computed(() => comments.length);

const formatTime = (time: string) => {
  const date = new Date(time);
  const now = new Date();
  const diff = now.getTime() - date.getTime();

  if (diff < 60000) {
    return '刚刚';
  }
  if (diff < 3600000) {
    return Math.floor(diff / 60000) + '分钟前';
  }
  if (diff < 86400000) {
    return Math.floor(diff / 3600000) + '小时前';
  }
  return date.toLocaleDateString();
};

const loadComments = async (isLoadMore = false) => {
  if (loading.value) return;

  loading.value = true;
  try {
    const res = await getDreamComments(props.dreamId, page.value, PAGE_SIZE);
    if (res.data) {
      if (isLoadMore) {
        comments.value = [...comments.value, ...res.data.content];
      } else {
        comments.value = res.data.content;
      }
      hasMore.value = page.value + 1 < res.data.totalPages;
    }
  } catch (e) {
    console.error('加载评论失败', e);
  } finally {
    loading.value = false;
  }
};

const loadMore = () => {
  page.value++;
  loadComments(true);
};

const submitComment = async () => {
  if (!commentContent.value.trim() || submitting.value) return;

  submitting.value = true;
  try {
    await addDreamComment(props.dreamId, {
      content: commentContent.value.trim()
    });
    commentContent.value = '';
    page.value = 0;
    await loadComments(false);
  } catch (e) {
    console.error('发表评论失败', e);
  } finally {
    submitting.value = false;
  }
};

const handleDeleteComment = async (commentId: string) => {
  try {
    await deleteDreamComment(commentId);
    page.value = 0;
    await loadComments(false);
  } catch (e) {
    console.error('删除评论失败', e);
  }
};

onMounted(() => {
  loadComments(false);
});
</script>

<style scoped lang="scss">
.dream-comments {
  padding: 20rpx;
}

.comments-header {
  margin-bottom: 20rpx;
}

.comments-title {
  font-size: 32rpx;
  font-weight: bold;
}

.comment-input-section {
  display: flex;
  gap: 20rpx;
  margin-bottom: 30rpx;
}

.comment-input {
  flex: 1;
  min-height: 100rpx;
  padding: 20rpx;
  border: 1rpx solid #e0e0e0;
  border-radius: 12rpx;
  font-size: 28rpx;
}

.submit-comment-btn {
  padding: 20rpx 30rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 12rpx;
  font-size: 28rpx;

  &:disabled {
    opacity: 0.5;
  }
}

.empty-comments {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 80rpx 0;
}

.empty-icon {
  font-size: 80rpx;
  margin-bottom: 20rpx;
}

.empty-text {
  font-size: 28rpx;
  color: #999;
}

.comments-list {
  display: flex;
  flex-direction: column;
  gap: 30rpx;
}

.comment-item {
  padding: 24rpx;
  background: #f9f9f9;
  border-radius: 16rpx;
}

.comment-header {
  display: flex;
  align-items: center;
  gap: 20rpx;
  margin-bottom: 16rpx;
}

.comment-avatar {
  width: 64rpx;
  height: 64rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-text {
  color: white;
  font-size: 28rpx;
  font-weight: bold;
}

.comment-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.comment-user {
  font-size: 28rpx;
  font-weight: 500;
}

.comment-time {
  font-size: 24rpx;
  color: #999;
}

.delete-btn {
  padding: 10rpx 20rpx;
  font-size: 24rpx;
  color: #ff4d4f;
  background: none;
  border: 1rpx solid #ff4d4f;
  border-radius: 8rpx;
}

.comment-content {
  font-size: 28rpx;
  line-height: 1.6;
  color: #333;
  margin-bottom: 16rpx;
}

.comment-actions {
  display: flex;
  gap: 30rpx;
}

.action-item {
  font-size: 24rpx;
  color: #999;
}

.load-more {
  margin-top: 30rpx;
  text-align: center;
}

.load-more-btn {
  padding: 20rpx 60rpx;
  background: #f0f0f0;
  color: #666;
  border: none;
  border-radius: 40rpx;
  font-size: 28rpx;

  &:disabled {
    opacity: 0.5;
  }
}
</style>
