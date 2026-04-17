<template>
  <view class="following-page">
    <header class="top-nav">
      <view class="nav-left">
        <button class="nav-button" @click="goBack">
          <text class="material-icon">arrow_back_ios</text>
        </button>
      </view>
      <view class="nav-center">
        <h1 class="nav-title">我的关注</h1>
      </view>
      <view class="nav-right"></view>
    </header>

    <main class="main-content">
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
            <text class="material-icon loading-icon">hourglass_empty</text>
            <text class="loading-text">加载中...</text>
          </view>
          <view v-else-if="followingList.length === 0" class="empty-state">
            <text class="material-icon empty-icon">visibility_off</text>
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
                <view v-else class="avatar-placeholder">
                  <text>{{ (user.nickname || user.username || 'U').charAt(0).toUpperCase() }}</text>
                </view>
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
            <text class="material-icon loading-icon">hourglass_empty</text>
            <text class="loading-text">加载中...</text>
          </view>
          <view v-else-if="followersList.length === 0" class="empty-state">
            <text class="material-icon empty-icon">group</text>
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
                <view v-else class="avatar-placeholder">
                  <text>{{ (user.nickname || user.username || 'U').charAt(0).toUpperCase() }}</text>
                </view>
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
    </main>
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
    if (data && data.length > 0) {
      followingIds.value = data.map((id: string) => id);
      followingList.value = data.map((userId: string) => ({
        userId,
        nickname: '用户' + userId.substring(0, 4),
        username: 'user_' + userId.substring(0, 4),
        isFollowing: true,
        isMutual: followerIds.value.includes(userId)
      }));

      try {
        const userData = await getUsersBatch(data);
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
    if (data && data.length > 0) {
      followerIds.value = data.map((id: string) => id);
      followersList.value = data.map((userId: string) => ({
        userId,
        nickname: '用户' + userId.substring(0, 4),
        username: 'user_' + userId.substring(0, 4),
        isFollowing: false,
        isMutual: followingIds.value.includes(userId)
      }));

      try {
        const userData = await getUsersBatch(data);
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
    const user = followersList.value.find(u => u.userId === userId);
    if (user) {
      user.isFollowing = true;
      user.isMutual = true;
    }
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

    followingList.value = followingList.value.filter(u => u.userId !== userId);
    followingIds.value = followingIds.value.filter(id => id !== userId);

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

.following-page {
  min-height: 100vh;
  background-color: #F2F2F7;
  padding-bottom: 80px;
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
  padding-top: 128rpx;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.tabs-nav {
  display: flex;
  background: #ffffff;
  padding: 8rpx;
  margin: 16rpx 32rpx;
  border-radius: 16rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);

  .tab-item {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20rpx 16rpx;
    border-radius: 12rpx;
    transition: all 0.2s ease;

    &.active {
      background: #007AFF;

      .tab-text {
        color: #ffffff;
        font-weight: 600;
      }
    }

    .tab-text {
      font-size: 28rpx;
      color: #717786;
      font-weight: 500;
    }
  }
}

.content-scroll {
  flex: 1;
  height: calc(100vh - 240rpx);
}

.tab-content {
  padding: 32rpx;
  padding-top: 0;
}

.loading-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 160rpx 32rpx;
  gap: 16rpx;

  .loading-icon,
  .empty-icon {
    font-size: 120rpx;
    color: #C1C6D7;
  }

  .loading-text,
  .empty-text {
    font-size: 28rpx;
    color: #717786;
    font-weight: 500;
  }

  .empty-subtext {
    font-size: 24rpx;
    color: #C1C6D7;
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
  padding: 28rpx 32rpx;
  background: #ffffff;
  border-radius: 24rpx;
  gap: 24rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);
  transition: background 0.2s;

  &:active {
    background: #F3F3F8;
  }

  .user-avatar {
    width: 96rpx;
    height: 96rpx;
    border-radius: 50%;
    overflow: hidden;
    flex-shrink: 0;
    background: linear-gradient(135deg, #0058bc 0%, #0070eb 100%);
    display: flex;
    align-items: center;
    justify-content: center;

    image {
      width: 100%;
      height: 100%;
    }

    .avatar-placeholder {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #ffffff;
      font-size: 40rpx;
      font-weight: 700;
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
      color: #1a1c1f;
    }

    .user-desc {
      font-size: 22rpx;
      color: #717786;
    }
  }

  .follow-btn {
    padding: 16rpx 32rpx;
    background: #007AFF;
    color: #ffffff;
    border: none;
    border-radius: 9999px;
    font-size: 26rpx;
    font-weight: 600;
    flex-shrink: 0;

    &::after {
      border: none;
    }

    &.following {
      background: #F2F2F7;
      color: #717786;
    }

    &.mutual {
      background: rgba(0, 122, 255, 0.1);
      color: #007AFF;
      border: 1px solid rgba(0, 122, 255, 0.3);
    }

    &.loading {
      opacity: 0.6;
    }

    &:disabled {
      opacity: 0.6;
    }
  }
}
</style>
