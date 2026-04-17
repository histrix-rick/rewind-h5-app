<template>
  <view class="profile-settings-page">
    <header class="top-nav">
      <view class="nav-left">
        <button class="nav-button" @click="goBack">
          <text class="material-icon">arrow_back_ios</text>
        </button>
      </view>
      <view class="nav-center">
        <h1 class="nav-title">个人资料</h1>
      </view>
      <view class="nav-right"></view>
    </header>

    <main class="main-content">
      <section class="avatar-section">
        <view class="avatar-wrapper" @click="chooseAvatar">
          <image
            v-if="userStore.userInfo?.avatarUrl"
            class="avatar"
            :src="userStore.userInfo.avatarUrl"
            mode="aspectFill"
          />
          <view v-else class="avatar-placeholder">
            <text class="material-icon">person</text>
          </view>
          <view class="avatar-edit-icon">
            <text class="material-icon">camera_alt</text>
          </view>
        </view>
        <text class="avatar-hint">点击更换头像</text>
      </section>

      <section class="form-section">
        <view class="form-card">
          <view class="form-item">
            <text class="form-label">昵称</text>
            <input
              class="form-input"
              v-model="nickname"
              placeholder="请输入昵称"
              maxlength="20"
            />
          </view>
          <view class="divider"></view>
          <view class="form-item">
            <text class="form-label">用户名</text>
            <text class="form-value">{{ userStore.userInfo?.username || '-' }}</text>
          </view>
          <view class="divider" v-if="userStore.userInfo?.phone"></view>
          <view class="form-item" v-if="userStore.userInfo?.phone">
            <text class="form-label">手机号</text>
            <text class="form-value">{{ userStore.userInfo.phone }}</text>
          </view>
        </view>
      </section>

      <button class="save-button" @click="handleSave" :disabled="saving">
        {{ saving ? '保存中...' : '保存' }}
      </button>
    </main>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useUserStore } from '@/stores/user';
import { uploadFile } from '@/api/file';
import { updateAvatar, updateNickname } from '@/api/user';

const userStore = useUserStore();
const nickname = ref('');
const saving = ref(false);

onMounted(() => {
  nickname.value = userStore.userInfo?.nickname || '';
});

const goBack = () => {
  uni.navigateBack();
};

const chooseAvatar = () => {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    // #ifndef H5
    crop: {
      quality: 80
    },
    // #endif
    success: async (res) => {
      const tempFilePath = res.tempFilePaths[0];
      if (tempFilePath) {
        await handleAvatarUpload(tempFilePath);
      }
    }
  });
};

const handleAvatarUpload = async (filePath: string) => {
  try {
    uni.showLoading({ title: '上传中...' });
    const result = await uploadFile(filePath);
    if (result && result.fileUrl) {
      await updateAvatar(result.fileUrl);
      if (userStore.userInfo) {
        userStore.setUserInfo({
          ...userStore.userInfo,
          avatarUrl: result.fileUrl
        });
      }
      uni.showToast({ title: '头像更新成功', icon: 'success' });
    }
  } catch (e) {
    console.error('头像上传失败:', e);
    uni.showToast({ title: '头像上传失败', icon: 'none' });
  } finally {
    uni.hideLoading();
  }
};

const handleSave = async () => {
  if (!nickname.value.trim()) {
    uni.showToast({ title: '昵称不能为空', icon: 'none' });
    return;
  }

  try {
    saving.value = true;
    const user = await updateNickname(nickname.value.trim());
    if (user) {
      userStore.setUserInfo(user);
      uni.showToast({ title: '保存成功', icon: 'success' });
      setTimeout(() => {
        uni.navigateBack();
      }, 1000);
    }
  } catch (e) {
    console.error('保存失败:', e);
  } finally {
    saving.value = false;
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

.profile-settings-page {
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
  padding-top: 192rpx;
  padding-bottom: 160rpx;
  padding-left: 32rpx;
  padding-right: 32rpx;
  max-width: 750rpx;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 40rpx;
  width: 100%;
  box-sizing: border-box;
}

.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24rpx;
  padding: 40rpx 0;
}

.avatar-wrapper {
  position: relative;
}

.avatar {
  width: 200rpx;
  height: 200rpx;
  border-radius: 50%;
  object-fit: cover;
  border: 8rpx solid #ffffff;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.08);
}

.avatar-placeholder {
  width: 200rpx;
  height: 200rpx;
  border-radius: 50%;
  background: #E2E2E7;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 8rpx solid #ffffff;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.08);
}

.avatar-placeholder .material-icon {
  color: #717786;
  font-size: 80rpx;
}

.avatar-edit-icon {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 64rpx;
  height: 64rpx;
  border-radius: 50%;
  background: #007AFF;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 4rpx solid #ffffff;
}

.avatar-edit-icon .material-icon {
  color: #ffffff;
  font-size: 32rpx;
}

.avatar-hint {
  font-size: 28rpx;
  color: #717786;
}

.form-section {
  width: 100%;
}

.form-card {
  background: #ffffff;
  border-radius: 24rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);
}

.form-item {
  display: flex;
  align-items: center;
  padding: 32rpx 40rpx;
  background: #ffffff;
}

.form-label {
  font-weight: 500;
  font-size: 32rpx;
  color: #1a1c1f;
  width: 160rpx;
  flex-shrink: 0;
}

.form-input {
  flex: 1;
  font-size: 32rpx;
  color: #1a1c1f;
  text-align: right;
}

.form-value {
  flex: 1;
  font-size: 32rpx;
  color: #717786;
  text-align: right;
}

.divider {
  height: 1px;
  background: rgba(193, 198, 215, 0.3);
  margin-left: 40rpx;
}

.save-button {
  width: 100%;
  background: #007AFF;
  color: #ffffff;
  font-weight: 600;
  font-size: 32rpx;
  padding: 32rpx 0;
  border-radius: 9999px;
  border: none;
  margin-top: 40rpx;

  &:disabled {
    opacity: 0.6;
  }
}
</style>
