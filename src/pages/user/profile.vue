<template>
  <view class="user-profile-page">
    <!-- 顶部导航栏 -->
    <view class="nav-bar">
      <view class="nav-back" @click="goBack">
        <text class="back-icon">‹</text>
      </view>
      <view class="nav-title">用户详情</view>
      <view class="nav-action"></view>
    </view>

    <!-- 用户信息 -->
    <view class="user-info-section" v-if="userInfo">
      <view class="user-avatar">
        <image v-if="userInfo.avatarUrl" :src="userInfo.avatarUrl" mode="aspectFill" />
        <text v-else class="avatar-placeholder">{{ userInfo.nickname.charAt(0) }}</text>
      </view>
      <view class="user-details">
        <text class="user-nickname">{{ userInfo.nickname }}</text>
        <text class="user-username">@{{ userInfo.username }}</text>
        <view class="user-meta" v-if="userInfo.birthDate || userInfo.gender">
          <text v-if="userInfo.gender" class="meta-item">{{ userInfo.gender }}</text>
          <text v-if="userInfo.birthDate" class="meta-item">🎂 {{ userInfo.birthDate }}</text>
        </view>
      </view>
      <view class="follow-section" v-if="!isOwner">
        <button
          class="follow-btn"
          :class="{ 'following': userInfo.isFollowing }"
          @click="handleFollow"
          :disabled="following"
        >
          <text class="btn-icon">{{ userInfo.isFollowing ? '✓' : '+' }}</text>
          <text>{{ userInfo.isFollowing ? '已关注' : '关注' }}</text>
        </button>
      </view>
    </view>

    <!-- 统计信息 -->
    <view class="stats-section" v-if="userInfo">
      <view class="stat-item">
        <text class="stat-value">{{ userInfo.followerCount }}</text>
        <text class="stat-label">粉丝</text>
      </view>
      <view class="stat-divider"></view>
      <view class="stat-item">
        <text class="stat-value">{{ userInfo.followingCount }}</text>
        <text class="stat-label">关注</text>
      </view>
    </view>

    <!-- 梦境列表 -->
    <view class="dreams-section">
      <view class="section-header">
        <text class="section-title">TA的梦境</text>
      </view>

      <scroll-view class="dreams-scroll" scroll-y @scrolltolower="loadMore" refresher-enabled @refresherrefresh="onRefresh">
        <view class="dreams-inner">
          <view v-if="dreamList.length === 0 && !loading" class="empty-state">
            <text class="empty-icon">🌌</text>
            <text class="empty-text">暂无公开梦境</text>
          </view>

          <view class="dream-list">
            <view
              v-for="dream in dreamList"
              :key="dream.id"
              class="dream-card"
              @click="goToDetail(dream.id)"
            >
              <view v-if="dream.coverUrl" class="dream-cover">
                <image :src="dream.coverUrl" mode="aspectFill" />
              </view>
              <view class="dream-content">
                <view class="dream-title">{{ dream.title }}</view>
                <view class="dream-preview" v-if="dream.description">
                  {{ dream.description.length > 60 ? dream.description.substring(0, 60) + '...' : dream.description }}
                </view>
                <view class="dream-footer">
                  <view class="dream-date">
                    <text class="date-icon">📅</text>
                    <text>{{ formatDate(dream.createdAt) }}</text>
                  </view>
                  <view class="dream-stats">
                    <view class="stat-item">
                      <text class="stat-icon">👁️</text>
                      <text>{{ dream.viewCount }}</text>
                    </view>
                    <view class="stat-item">
                      <text class="stat-icon">❤️</text>
                      <text>{{ dream.likeCount }}</text>
                    </view>
                  </view>
                </view>
              </view>
            </view>
          </view>

          <view v-if="loading" class="loading-state">
            <text>加载中...</text>
          </view>

          <view class="bottom-padding"></view>
        </view>
      </scroll-view>
    </view>

    <!-- 自定义导航栏 -->
    <CustomTabBar />
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useUserStore } from '@/stores/user';
import CustomTabBar from '@/components/CustomTabBar.vue';
import { getUserDetail, getUserPublicDreams } from '@/api/user';
import { getFollowStatus, followUser, unfollowUser } from '@/api/social';
import type { UserDetailResponse, DaydreamResponse } from '@/types';

const userStore = useUserStore();

const userId = ref<string>('');
const userInfo = ref<UserDetailResponse | null>(null);
const isOwner = computed(() => {
  return userStore.userInfo?.userId === userId.value;
});

const following = ref(false);

const dreamList = ref<DaydreamResponse[]>([]);
const loading = ref(false);
const page = ref(0);
const hasMore = ref(true);

const goBack = () => {
  uni.navigateBack();
};

const loadUserInfo = async () => {
  try {
    const res = await getUserDetail(userId.value);
    if (res) {
      userInfo.value = res;
    }
  } catch (e) {
    console.error('加载用户信息失败', e);
  }
};

const handleFollow = async () => {
  if (!userId.value || following.value || !userInfo.value) return;
  following.value = true;
  try {
    if (userInfo.value.isFollowing) {
      await unfollowUser(userId.value);
      uni.showToast({ title: '已取消关注', icon: 'success' });
      userInfo.value.isFollowing = false;
      userInfo.value.followerCount = Math.max(0, userInfo.value.followerCount - 1);
    } else {
      await followUser({ followingId: userId.value });
      uni.showToast({ title: '关注成功', icon: 'success' });
      userInfo.value.isFollowing = true;
      userInfo.value.followerCount += 1;
    }
  } catch (e) {
    console.error('关注操作失败', e);
    uni.showToast({ title: e instanceof Error ? e.message : '操作失败', icon: 'none' });
  } finally {
    following.value = false;
  }
};

const loadDreams = async (reset = false) => {
  if (reset) {
    page.value = 0;
    hasMore.value = true;
    dreamList.value = [];
  }

  if (!hasMore.value) return;

  loading.value = true;
  try {
    const res = await getUserPublicDreams(userId.value, {
      page: page.value,
      size: 20
    });
    if (res && res.content) {
      dreamList.value = [...dreamList.value, ...res.content];
      hasMore.value = res.content.length === 20;
      page.value++;
    }
  } catch (e) {
    console.error(e);
  } finally {
    loading.value = false;
  }
};

const onRefresh = () => {
  loadDreams(true);
};

const loadMore = () => {
  if (!loading.value && hasMore.value) {
    loadDreams();
  }
};

const goToDetail = (id: string) => {
  uni.navigateTo({ url: `/pages/dream/detail?id=${id}` });
};

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

onMounted(() => {
  const pages = getCurrentPages();
  const currentPage = pages[pages.length - 1];
  const options = currentPage.options as any;
  if (options.id) {
    userId.value = options.id;
    loadUserInfo();
    loadDreams(true);
  }
});
</script>

<style lang="scss" scoped>
.user-profile-page {
  min-height: 100vh;
  background: #fbf9f1;
  display: flex;
  flex-direction: column;
  padding-bottom: 120rpx;
  box-sizing: border-box;
}

/* 顶部导航栏 */
.nav-bar {
  position: sticky;
  top: 0;
  left: 0;
  right: 0;
  height: 88rpx;
  padding: 0 32rpx;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  z-index: 100;
  border-bottom: 1rpx solid #f0eee6;

  .nav-back {
    width: 60rpx;
    height: 60rpx;
    display: flex;
    align-items: center;
    justify-content: flex-start;

    .back-icon {
      font-size: 48rpx;
      font-weight: 300;
      color: #1b1c17;
      line-height: 1;
    }
  }

  .nav-title {
    font-size: 32rpx;
    font-weight: 600;
    color: #1b1c17;
  }

  .nav-action {
    width: 60rpx;
    height: 60rpx;
  }
}

/* 用户信息 */
.user-info-section {
  padding: 48rpx 32rpx;
  background: #fff;
  display: flex;
  align-items: center;
  gap: 24rpx;

  .user-avatar {
    width: 120rpx;
    height: 120rpx;
    border-radius: 50%;
    background: #e8e0d5;
    overflow: hidden;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;

    image {
      width: 100%;
      height: 100%;
    }

    .avatar-placeholder {
      font-size: 48rpx;
      color: #564338;
      font-weight: 600;
    }
  }

  .user-details {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 8rpx;

    .user-nickname {
      font-size: 36rpx;
      font-weight: 700;
      color: #1b1c17;
    }

    .user-username {
      font-size: 24rpx;
      color: #9b8a7c;
    }

    .user-meta {
      display: flex;
      gap: 16rpx;
      margin-top: 8rpx;

      .meta-item {
        font-size: 22rpx;
        color: #9b8a7c;
        background: #f7f5ed;
        padding: 6rpx 16rpx;
        border-radius: 16rpx;
      }
    }
  }

  .follow-section {
    flex-shrink: 0;

    .follow-btn {
      padding: 16rpx 32rpx;
      background: #f0eee6;
      color: #564338;
      border-radius: 32rpx;
      font-size: 26rpx;
      font-weight: 600;
      border: none;
      display: flex;
      align-items: center;
      gap: 8rpx;
      transition: all 0.2s;

      &::after {
        border: none;
      }

      &:disabled {
        opacity: 0.5;
      }

      &.following {
        background: linear-gradient(135deg, rgba(145, 247, 142, 0.2) 0%, rgba(255, 140, 66, 0.1) 100%);
        color: #2d8a2a;
        border: 2rpx solid #91f78e;
      }

      .btn-icon {
        font-size: 20rpx;
      }
    }
  }
}

/* 统计信息 */
.stats-section {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 32rpx;
  background: #fff;
  margin-top: 16rpx;

  .stat-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8rpx;
    flex: 1;

    .stat-value {
      font-size: 36rpx;
      font-weight: 700;
      color: #1b1c17;
    }

    .stat-label {
      font-size: 24rpx;
      color: #9b8a7c;
    }
  }

  .stat-divider {
    width: 1rpx;
    height: 60rpx;
    background: #f0eee6;
  }
}

/* 梦境列表 */
.dreams-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-top: 16rpx;
  background: #fbf9f1;
  width: 100%;
  box-sizing: border-box;

  .section-header {
    padding: 32rpx;
    background: #fff;
    width: 100%;
    box-sizing: border-box;

    .section-title {
      font-size: 32rpx;
      font-weight: 700;
      color: #1b1c17;
    }
  }

  .dreams-scroll {
    flex: 1;
    height: calc(100vh - 500rpx);
    width: 100%;
    box-sizing: border-box;
  }

  .dreams-inner {
    padding: 0 32rpx;
    width: 100%;
    box-sizing: border-box;
  }

  .empty-state {
    padding: 160rpx 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16rpx;

    .empty-icon {
      font-size: 160rpx;
    }

    .empty-text {
      font-size: 28rpx;
      color: #9b8a7c;
    }
  }

  .dream-list {
    display: flex;
    flex-direction: column;
    gap: 24rpx;
    padding: 32rpx 0;
    width: 100%;
    box-sizing: border-box;
  }

  .dream-card {
    background: #fff;
    border-radius: 32rpx;
    overflow: hidden;
    box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.06);
    width: 100%;
    box-sizing: border-box;
    padding: 0 32rpx;

    .dream-cover {
      width: 100%;
      height: 300rpx;
      margin: 0 -32rpx;

      image {
        width: 100%;
        height: 100%;
      }
    }

    .dream-content {
      padding: 32rpx 0;
      display: flex;
      flex-direction: column;
      gap: 12rpx;

      .dream-title {
        font-size: 30rpx;
        font-weight: 700;
        color: #1b1c17;
        line-height: 1.4;
      }

      .dream-preview {
        font-size: 24rpx;
        color: #564338;
        line-height: 1.6;
      }

      .dream-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 4rpx;

        .dream-date {
          display: flex;
          align-items: center;
          gap: 8rpx;
          font-size: 22rpx;
          color: #9b8a7c;

          .date-icon {
            font-size: 24rpx;
          }
        }

        .dream-stats {
          display: flex;
          gap: 20rpx;

          .stat-item {
            display: flex;
            align-items: center;
            gap: 6rpx;
            font-size: 22rpx;
            color: #9b8a7c;

            .stat-icon {
              font-size: 24rpx;
            }
          }
        }
      }
    }
  }

  .loading-state {
    padding: 40rpx 0;
    text-align: center;
    color: #9b8a7c;
    font-size: 28rpx;
  }

  .bottom-padding {
    height: 160rpx;
  }
}
</style>
