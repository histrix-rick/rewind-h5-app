<template>
  <view class="identity-settings-page">
    <header class="top-nav">
      <view class="nav-left">
        <button class="nav-button" @click="goBack">
          <text class="material-icon">arrow_back_ios</text>
        </button>
      </view>
      <view class="nav-center">
        <h1 class="nav-title">身份管理</h1>
      </view>
      <view class="nav-right">
        <button class="nav-button" @click="showAddModal">
          <text class="material-icon">add</text>
        </button>
      </view>
    </header>

    <main class="main-content">
      <view class="hint-text">管理你的自定义身份，这些身份将在创建梦境时可用</view>

      <section class="identity-section">
        <view class="section-header">
          <text class="section-title">系统身份</text>
        </view>
        <view class="identity-list">
          <view
            v-for="identity in systemIdentities"
            :key="identity.id"
            class="identity-item"
          >
            <view class="identity-left">
              <view class="identity-icon-wrapper">
                <text class="material-icon identity-icon">{{ identityIconMap[identity.name] || 'person' }}</text>
              </view>
              <view class="identity-info">
                <text class="identity-name">{{ identity.name }}</text>
                <text class="identity-age">{{ identity.minAge }} - {{ identity.maxAge }} 岁</text>
              </view>
            </view>
            <view class="system-badge">系统</view>
          </view>
        </view>
      </section>

      <section class="identity-section" v-if="customIdentities.length > 0">
        <view class="section-header">
          <text class="section-title">自定义身份</text>
        </view>
        <view class="identity-list">
          <view
            v-for="identity in customIdentities"
            :key="identity.id"
            class="identity-item"
          >
            <view class="identity-left">
              <view class="identity-icon-wrapper custom">
                <text class="material-icon identity-icon">{{ identity.icon }}</text>
              </view>
              <view class="identity-info">
                <text class="identity-name">{{ identity.name }}</text>
                <text class="identity-age">{{ identity.minAge }} - {{ identity.maxAge }} 岁</text>
              </view>
            </view>
            <view class="identity-actions">
              <button class="action-btn delete" @click="deleteIdentity(identity.id)">
                <text class="material-icon">delete</text>
              </button>
            </view>
          </view>
        </view>
      </section>

      <view v-if="customIdentities.length === 0" class="empty-state">
        <text class="material-icon empty-icon">badge</text>
        <text class="empty-text">还没有自定义身份</text>
        <text class="empty-hint">点击右上角 + 添加你的第一个身份</text>
      </view>
    </main>

    <!-- 添加身份弹窗 -->
    <view v-if="showModal" class="modal-mask" @click="closeModal">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">添加身份</text>
          <text class="modal-close" @click="closeModal">×</text>
        </view>
        <view class="modal-body">
          <view class="form-group">
            <text class="form-label">身份名称</text>
            <view class="input-well">
              <input
                class="form-input"
                v-model="newIdentity.name"
                type="text"
                placeholder="例如：创业者、艺术家"
                placeholder-class="form-placeholder"
                maxlength="20"
                confirm-type="done"
              />
            </view>
          </view>

          <view class="form-group">
            <text class="form-label">选择图标</text>
            <view class="icon-grid">
              <view
                v-for="icon in availableIcons"
                :key="icon"
                class="icon-option"
                :class="{ selected: newIdentity.icon === icon }"
                @click="selectIcon(icon)"
              >
                <text class="material-icon">{{ icon }}</text>
              </view>
            </view>
          </view>

          <view class="form-group">
            <text class="form-label">年龄范围</text>
            <view class="age-range">
              <view class="input-well age-input-wrapper">
                <input
                  class="form-input age-input-inner"
                  v-model="newIdentity.minAge"
                  type="number"
                  placeholder="最小"
                  min="0"
                  max="120"
                />
              </view>
              <text class="age-separator">-</text>
              <view class="input-well age-input-wrapper">
                <input
                  class="form-input age-input-inner"
                  v-model="newIdentity.maxAge"
                  type="number"
                  placeholder="最大"
                  min="0"
                  max="120"
                />
              </view>
              <text class="age-unit">岁</text>
            </view>
          </view>
        </view>
        <view class="modal-footer">
          <button class="modal-btn cancel" @click="closeModal">取消</button>
          <button class="modal-btn confirm" @click="saveIdentity" :disabled="!canSave">保存</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { getSystemIdentities, getUserIdentities, createUserIdentity, deleteUserIdentity, type CreateUserIdentityRequest } from '@/api/dreamMeta';
import type { UserIdentity, CustomIdentity } from '@/types';

// 系统身份图标映射
const identityIconMap: Record<string, string> = {
  '儿童': 'child_care',
  '小学生': 'school',
  '中学生': 'school',
  '高中生': 'school',
  '大学生': 'school',
  '成年人': 'person'
};

// 可用的图标列表
const availableIcons = [
  'person', 'face', 'face_3', 'face_5',
  'work', 'business_center', 'school', 'psychology',
  'palette', 'music_note', 'sports_soccer', 'fitness_center',
  'science', 'computer', 'restaurant', 'local_cafe',
  'flight', 'travel', 'favorite', 'star'
];

const systemIdentities = ref<UserIdentity[]>([]);
const customIdentities = ref<CustomIdentity[]>([]);
const showModal = ref(false);
const loading = ref(false);

const newIdentity = ref({
  name: '',
  icon: 'person',
  minAge: 0,
  maxAge: 100
});

const canSave = computed(() => {
  return newIdentity.value.name.trim().length > 0 &&
    newIdentity.value.minAge >= 0 &&
    newIdentity.value.maxAge > newIdentity.value.minAge &&
    newIdentity.value.maxAge <= 120;
});

const goBack = () => {
  uni.navigateBack();
};

const showAddModal = () => {
  newIdentity.value = {
    name: '',
    icon: 'person',
    minAge: 0,
    maxAge: 100
  };
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
};

const selectIcon = (icon: string) => {
  newIdentity.value.icon = icon;
};

const saveIdentity = async () => {
  if (!canSave.value || loading.value) return;

  loading.value = true;
  try {
    const request: CreateUserIdentityRequest = {
      name: newIdentity.value.name.trim(),
      icon: newIdentity.value.icon,
      minAge: newIdentity.value.minAge,
      maxAge: newIdentity.value.maxAge
    };

    const saved = await createUserIdentity(request);

    // 添加到列表
    const identity: CustomIdentity = {
      ...saved,
      id: saved.id,
      isCustom: true
    };
    customIdentities.value.push(identity);

    // 设置需要刷新的标志
    try {
      uni.setStorageSync('needRefreshIdentities', '1');
    } catch (e) {
      console.error(e);
    }

    closeModal();
    uni.showToast({ title: '添加成功', icon: 'success' });
  } catch (e) {
    console.error('Failed to create identity:', e);
    uni.showToast({ title: '添加失败', icon: 'error' });
  } finally {
    loading.value = false;
  }
};

const deleteIdentity = (id: number | string) => {
  uni.showModal({
    title: '确认删除',
    content: '确定要删除这个身份吗？',
    success: async (res) => {
      if (res.confirm) {
        try {
          await deleteUserIdentity(Number(id));
          customIdentities.value = customIdentities.value.filter(i => i.id !== id);
          // 设置需要刷新的标志
          try {
            uni.setStorageSync('needRefreshIdentities', '1');
          } catch (e) {
            console.error(e);
          }
          uni.showToast({ title: '删除成功', icon: 'success' });
        } catch (e) {
          console.error('Failed to delete identity:', e);
          uni.showToast({ title: '删除失败', icon: 'error' });
        }
      }
    }
  });
};

const loadIdentities = async () => {
  try {
    const [systemList, customList] = await Promise.all([
      getSystemIdentities(),
      getUserIdentities()
    ]);
    systemIdentities.value = systemList;
    customIdentities.value = customList.map(i => ({
      ...i,
      isCustom: true
    }));
  } catch (e) {
    console.error('Failed to load identities:', e);
  }
};

onMounted(() => {
  loadIdentities();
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
  vertical-align: middle;
}

.identity-settings-page {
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
  gap: 32rpx;
  width: 100%;
  box-sizing: border-box;
}

.hint-text {
  font-size: 28rpx;
  color: #64748B;
  line-height: 1.5;
}

.identity-section {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.section-header {
  padding: 0 8rpx;
}

.section-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #64748B;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.identity-list {
  background: #ffffff;
  border-radius: 24rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);
}

.identity-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32rpx;
  border-bottom: 1px solid rgba(193, 198, 215, 0.15);

  &:last-child {
    border-bottom: none;
  }
}

.identity-left {
  display: flex;
  align-items: center;
  gap: 24rpx;
  flex: 1;
}

.identity-icon-wrapper {
  width: 88rpx;
  height: 88rpx;
  border-radius: 50%;
  background: #E2E8F0;
  display: flex;
  align-items: center;
  justify-content: center;

  &.custom {
    background: #0058bc;
  }

  .identity-icon {
    font-size: 44rpx;
    color: #475569;
  }

  &.custom .identity-icon {
    color: #ffffff;
  }
}

.identity-info {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.identity-name {
  font-size: 32rpx;
  font-weight: 600;
  color: #1a1c1f;
}

.identity-age {
  font-size: 26rpx;
  color: #64748B;
}

.system-badge {
  font-size: 22rpx;
  font-weight: 600;
  color: #64748B;
  background: #F1F5F9;
  padding: 8rpx 16rpx;
  border-radius: 9999px;
}

.identity-actions {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.action-btn {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  transition: transform 0.2s;

  &.delete {
    background: #FEE2E2;
    color: #DC2626;
  }

  &:active {
    transform: scale(0.9);
  }

  .material-icon {
    font-size: 40rpx;
  }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 120rpx 32rpx;
  gap: 16rpx;
}

.empty-icon {
  font-size: 120rpx;
  color: #CBD5E1;
  margin-bottom: 16rpx;
}

.empty-text {
  font-size: 32rpx;
  font-weight: 600;
  color: #64748B;
}

.empty-hint {
  font-size: 26rpx;
  color: #94A3B8;
}

// Modal
.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
  padding: 32rpx;
}

.modal-content {
  width: 100%;
  max-width: 600rpx;
  background: #ffffff;
  border-radius: 64rpx;
  overflow: hidden;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 32rpx;
  border-bottom: 2rpx solid #f3f3f8;

  .modal-title {
    font-size: 32rpx;
    font-weight: 600;
    color: #1a1c1f;
  }

  .modal-close {
    font-size: 48rpx;
    color: #717786;
    line-height: 1;
  }
}

.modal-body {
  padding: 32rpx;
  max-height: 70vh;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 32rpx;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.form-label {
  font-size: 28rpx;
  font-weight: 600;
  color: #374151;
}

.input-well {
  width: 100%;
  background: rgba(226, 226, 231, 0.4);
  border: 2rpx solid rgba(193, 198, 215, 0.2);
  border-radius: 64rpx;
  box-sizing: border-box;
  overflow: hidden;
  transition: all 0.2s ease;

  &:focus-within {
    background: #ffffff;
    border-color: #0058bc;
    box-shadow: 0 0 0 4rpx rgba(0, 88, 188, 0.1);
  }
}

.form-input {
  width: 100%;
  padding: 32rpx 40rpx;
  font-size: 32rpx;
  color: #1a1c1f;
  line-height: 1.5;
  min-height: 96rpx;
  box-sizing: border-box;
  background: transparent;
  border: none;
}

.form-placeholder {
  color: #717786;
}

.icon-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16rpx;
}

.icon-option {
  aspect-ratio: 1;
  border-radius: 20rpx;
  background: #F8FAFC;
  border: 3rpx solid transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;

  .material-icon {
    font-size: 48rpx;
    color: #475569;
  }

  &.selected {
    background: #EFF6FF;
    border-color: #0058bc;

    .material-icon {
      color: #0058bc;
    }
  }

  &:active {
    transform: scale(0.95);
  }
}

.age-range {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.age-input-wrapper {
  flex: 1;
}

.age-input-inner {
  text-align: center;
}

.age-separator {
  font-size: 32rpx;
  font-weight: 600;
  color: #64748B;
}

.age-unit {
  font-size: 28rpx;
  color: #64748B;
  width: 48rpx;
}

.modal-footer {
  display: flex;
  gap: 16rpx;
  padding: 24rpx 32rpx;
  border-top: 2rpx solid #f3f3f8;

  .modal-btn {
    flex: 1;
    padding: 24rpx;
    border-radius: 48rpx;
    font-size: 28rpx;
    border: none;
    font-weight: 600;
    transition: opacity 0.2s;

    &.cancel {
      background: #e2e2e7;
      color: #1a1c1f;
    }

    &.confirm {
      background: linear-gradient(135deg, #0058bc 0%, #0070eb 100%);
      color: #fff;

      &:disabled {
        background: #93C5FD;
        opacity: 0.5;
      }
    }

    &::after {
      border: none;
    }

    &:active:not(:disabled) {
      opacity: 0.8;
    }
  }
}
</style>
