<template>
  <view class="following-page">
    <!-- 顶部导航栏 -->
    <view class="nav-bar">
      <view class="nav-back" @click="goBack">
        <text class="back-icon">‹</text>
      </view>
      <view class="nav-title">我的关注</view>
      <view class="nav-action"></view>
    </view>

    <!-- 标签页 -->
    <view class="tabs-nav">
      <view
        v-for="tab in tabs"
        :key="tab.key"
        :class="['tab-item', { active: activeTab === tab.key }]"
        @click="activeTab = tab.key"
      >
        <text class="tab-text">{{ tab.label }}</text>
      </view>
    </view>

    <!-- 内容区域 -->
    <scroll-view class="content-scroll" scroll-y>
      <!-- 关注列表 -->
      <view class="tab-content" v-if="activeTab === 'following'">
        <view v-if="loading" class="loading-state">
          <text class="loading-icon">⏳</text>
          <text class="loading-text">加载中...</text>
        </view>
        <view v-else-if="followingList.length === 0" class="empty-state">
          <text class="empty-icon">👀</text>
          <text class="empty-text">还没有关注任何人</text>
          <text class="empty-subtext">去梦境广场发现有趣的人吧</text>
        </view>
        <view v-else class="user-list">
          <view
            v-for="user in followingList"
            :key="user.userId"
            class="user-item"
            @click="goToUserProfile(user.userId)"
          >
            <view class="user-avatar">
              <image v-if="user.avatarUrl" :src="user.avatarUrl" mode="aspectFill" />
              <text v-else class="avatar-text">{{ (user.nickname || user.username || 'U').charAt(0).toUpperCase() }}</text>
            </view>
            <view class="user-info">
              <text class="user-name">{{ user.nickname || user.username }}</text>
              <text class="user-desc">ID: {{ user.userId?.substring(0, 8) }}...</text>
            </view>
            <button
              class="follow-btn"
              :class="{ following: user.isFollowing, mutual: user.isMutual }"
              @click.stop="handleUnfollow(user.userId)"
            >
              {{ user.isMutual ? '互相关注' : '已关注' }}
            </button>
          </view>
        </view>
      </view>

      <!-- 粉丝列表 -->
      <view class="tab-content" v-if="activeTab === 'followers'">
        <view v-if="loading" class="loading-state">
          <text class="loading-icon">⏳</text>
          <text class="loading-text">加载中...</text>
        </view>
        <view v-else-if="followersList.length === 0" class="empty-state">
          <text class="empty-icon">🤝</text>
          <text class="empty-text">还没有粉丝</text>
          <text class="empty-subtext">分享你的梦境给更多人看吧</text>
        </view>
        <view v-else class="user-list">
          <view
            v-for="user in followersList"
            :key="user.userId"
            class="user-item"
            @click="goToUserProfile(user.userId)"
          >
            <view class="user-avatar">
              <image v-if="user.avatarUrl" :src="user.avatarUrl" mode="aspectFill" />
              <text v-else class="avatar-text">{{ (user.nickname || user.username || 'U').charAt(0).toUpperCase() }}</text>
            </view>
            <view class="user-info">
              <text class="user-name">{{ user.nickname || user.username }}</text>
              <text class="user-desc">ID: {{ user.userId?.substring(0, 8) }}...</text>
            </view>
            <button
              v-if="!user.isFollowing"
              class="follow-btn"
              :class="{ loading: followingIds.includes(user.userId) }"
              :disabled="followingIds.includes(user.userId)"
              @click.stop="handleFollow(user.userId)"
            >
              {{ followingIds.includes(user.userId) ? '关注中...' : '回关' }}
            </button>
            <button
              v-else
              class="follow-btn"
              :class="{ following: user.isFollowing, mutual: user.isMutual }"
              @click.stop="handleUnfollow(user.userId)"
            >
              {{ user.isMutual ? '互相关注' : '已关注' }}
            </button>
          </view>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { getMyFollowing, getMyFollowers, followUser, unfollowUser, getFollowStatus, getUsersBatch } from '@/api/social';

const activeTab = ref<'following' | 'followers'>('following');
const tabs = [
  { key: 'following' as const, label: '我的关注' },
  { key: 'followers' as const, label: '我的粉丝' }
];

const loading = ref(false);
const followingList = ref<any[]>([]);
const followersList = ref<any[]>([]);
const followingIds = ref<string[]>([]);
const followerIds = ref<string[]>([]);

const goBack = () => {
  uni.navigateBack();
};

const goToUserProfile = (userId: string) => {
  uni.navigateTo({ url: `/pages/user/profile?id=${userId}` });
};

const loadFollowing = async () => {
  loading.value = true;
  try {
    const data = await getMyFollowing();
    console.log('关注ID列表:', data);
    if (data && data.length > 0) {
      followingIds.value = data.map((id: string) => id);
      // 先直接显示占位数据
      followingList.value = data.map((userId: string) => ({
        userId,
        nickname: '用户' + userId.substring(0, 4),
        username: 'user_' + userId.substring(0, 4),
        isFollowing: true,
        isMutual: followerIds.value.includes(userId)
      }));

      // 再异步获取用户详情
      try {
        const userData = await getUsersBatch(data);
        console.log('批量用户详情:', userData);
        if (userData) {
          const userMap = new Map<string, any>();
          userData.forEach((user: any) => {
            userMap.set(user.id, user);
          });
          followingList.value = followingList.value.map(item => {
            const user = userMap.get(item.userId);
            if (user) {
              return {
                ...item,
                nickname: user.nickname || item.nickname,
                username: user.username || item.username,
                avatarUrl: user.avatarUrl
              };
            }
            return item;
          });
        }
      } catch (e) {
        console.error('获取用户详情失败', e);
      }
    } else {
      followingList.value = [];
      followingIds.value = [];
    }
  } catch (e) {
    console.error('加载关注列表失败', e);
    uni.showToast({ title: '加载失败', icon: 'none' });
  } finally {
    loading.value = false;
  }
};

const loadFollowers = async () => {
  loading.value = true;
  try {
    const data = await getMyFollowers();
    console.log('粉丝ID列表:', data);
    if (data && data.length > 0) {
      followerIds.value = data.map((id: string) => id);
      // 先直接显示，不调用批量API
      followersList.value = data.map((userId: string) => ({
        userId,
        nickname: '用户' + userId.substring(0, 4),
        username: 'user_' + userId.substring(0, 4),
        isFollowing: false,
        isMutual: followingIds.value.includes(userId)
      }));

      // 再异步获取用户详情
      try {
        const userData = await getUsersBatch(data);
        console.log('批量用户详情:', userData);
        if (userData) {
          const userMap = new Map<string, any>();
          userData.forEach((user: any) => {
            userMap.set(user.id, user);
          });
          followersList.value = followersList.value.map(item => {
            const user = userMap.get(item.userId);
            if (user) {
              return {
                ...item,
                nickname: user.nickname || item.nickname,
                username: user.username || item.username,
                avatarUrl: user.avatarUrl
              };
            }
            return item;
          });
        }
      } catch (e) {
        console.error('获取用户详情失败', e);
      }

      // 异步获取关注状态
      for (const item of followersList.value) {
        try {
          const statusRes = await getFollowStatus(item.userId);
          item.isFollowing = statusRes?.isFollowing || false;
          item.isMutual = item.isFollowing && followingIds.value.includes(item.userId);
        } catch (e) {
          console.error('获取关注状态失败', e);
        }
      }
    } else {
      followersList.value = [];
    }
  } catch (e) {
    console.error('加载粉丝列表失败', e);
    uni.showToast({ title: '加载失败', icon: 'none' });
  } finally {
    loading.value = false;
  }
};

const handleFollow = async (userId: string) => {
  if (followingIds.value.includes(userId)) return;

  followingIds.value.push(userId);
  try {
    await followUser({ followingId: userId });
    uni.showToast({ title: '关注成功', icon: 'success' });
    // 更新粉丝列表中的关注状态
    const user = followersList.value.find(u => u.userId === userId);
    if (user) {
      user.isFollowing = true;
      user.isMutual = true;
    }
    // 同时也添加到followingIds，用于互相关注判断
    if (!followingIds.value.includes(userId)) {
      followingIds.value.push(userId);
    }
  } catch (e) {
    console.error('关注失败', e);
    uni.showToast({ title: '关注失败', icon: 'none' });
    followingIds.value = followingIds.value.filter(id => id !== userId);
  }
};

const handleUnfollow = async (userId: string) => {
  try {
    await unfollowUser(userId);
    uni.showToast({ title: '已取消关注', icon: 'success' });

    // 从关注列表中移除
    followingList.value = followingList.value.filter(u => u.userId !== userId);
    followingIds.value = followingIds.value.filter(id => id !== userId);

    // 更新粉丝列表中的关注状态
    const user = followersList.value.find(u => u.userId === userId);
    if (user) {
      user.isFollowing = false;
      user.isMutual = false;
    }
  } catch (e) {
    console.error('取消关注失败', e);
    uni.showToast({ title: '操作失败', icon: 'none' });
  }
};

watch(activeTab, (newTab) => {
  if (newTab === 'following') {
    loadFollowing();
  } else {
    loadFollowers();
  }
});

onMounted(async () => {
  // 先加载关注列表获取followingIds，用于互相关注判断
  try {
    const followingData = await getMyFollowing();
    if (followingData && followingData.length > 0) {
      followingIds.value = followingData.map((id: string) => id);
    }
  } catch (e) {
    console.error('预加载关注列表失败', e);
  }

  if (activeTab.value === 'following') {
    loadFollowing();
  } else {
    loadFollowers();
  }
});
</script>

<style lang="scss" scoped>
.following-page {
  min-height: 100vh;
  background: #fbf9f1;
  display: flex;
  flex-direction: column;
}

.nav-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16rpx 32rpx;
  padding-top: calc(16rpx + env(safe-area-inset-top));
  background: #fff;

  .nav-back,
  .nav-action {
    width: 60rpx;
    height: 60rpx;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .nav-title {
    font-size: 32rpx;
    font-weight: 700;
    color: #1b1c17;
  }

  .back-icon {
    font-size: 48rpx;
    color: #1b1c17;
    line-height: 1;
  }
}

.tabs-nav {
  display: flex;
  background: #fff;
  border-bottom: 1rpx solid #f0eee6;

  .tab-item {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24rpx 16rpx;
    position: relative;
    transition: all 0.3s ease;

    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 0;
      height: 4rpx;
      background: linear-gradient(90deg, #ff8c42 0%, #91f78e 100%);
      border-radius: 2rpx 2rpx 0 0;
      transition: width 0.3s ease;
    }

    &.active {
      &::after {
        width: 60rpx;
      }

      .tab-text {
        color: #1b1c17;
        font-weight: 700;
      }
    }

    .tab-text {
      font-size: 28rpx;
      color: #9b8a7c;
    }
  }
}

.content-scroll {
  flex: 1;
}

.tab-content {
  padding: 32rpx;
}

.loading-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 120rpx 32rpx;
  gap: 16rpx;

  .loading-icon,
  .empty-icon {
    font-size: 80rpx;
  }

  .loading-text,
  .empty-text {
    font-size: 28rpx;
    color: #564338;
    font-weight: 600;
  }

  .empty-subtext {
    font-size: 24rpx;
    color: #9b8a7c;
  }
}

.user-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.user-item {
  display: flex;
  align-items: center;
  padding: 24rpx;
  background: #fff;
  border-radius: 24rpx;
  gap: 20rpx;

  .user-avatar {
    width: 96rpx;
    height: 96rpx;
    border-radius: 50%;
    background: linear-gradient(135deg, #ff8c42 0%, #91f78e 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    flex-shrink: 0;

    image {
      width: 100%;
      height: 100%;
    }

    .avatar-text {
      font-size: 36rpx;
      font-weight: 700;
      color: #fff;
    }
  }

  .user-info {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 8rpx;

    .user-name {
      font-size: 30rpx;
      font-weight: 600;
      color: #1b1c17;
    }

    .user-desc {
      font-size: 22rpx;
      color: #9b8a7c;
    }
  }

  .follow-btn {
    padding: 12rpx 28rpx;
    background: linear-gradient(135deg, #ff8c42 0%, #91f78e 100%);
    color: #fff;
    border: none;
    border-radius: 32rpx;
    font-size: 24rpx;
    font-weight: 600;
    flex-shrink: 0;

    &::after {
      border: none;
    }

    &.following {
      background: #f0eee6;
      color: #564338;
    }

    &.mutual {
      background: linear-gradient(135deg, rgba(255, 140, 66, 0.1) 0%, rgba(145, 247, 142, 0.1) 100%);
      color: #2d8a2a;
      border: 1rpx solid #91f78e;
    }

    &.loading {
      opacity: 0.5;
    }

    &:disabled {
      opacity: 0.5;
    }
  }
}
</style>
