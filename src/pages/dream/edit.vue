<template>
  <view class="daydream-edit-page">
    <view class="edit-scroll">
      <!-- 标题输入 -->
      <view class="form-section">
        <view class="section-title">白日梦标题</view>
        <view class="title-input-wrapper">
          <input
            class="title-input"
            v-model="form.title"
            type="text"
            placeholder="给你的白日梦起个名字..."
            placeholder-class="title-placeholder"
            maxlength="200"
            confirm-type="done"
          />
        </view>
      </view>

      <!-- 封面 -->
      <view class="form-section">
        <view class="section-title">封面图片</view>
        <view class="cover-section">
          <view v-if="form.coverUrl" class="cover-preview">
            <image :src="form.coverUrl" mode="aspectFill" />
            <view class="cover-delete" @click="deleteCover">
              <text class="delete-icon">×</text>
            </view>
          </view>
          <view v-else class="cover-upload" @click="uploadCover">
            <text class="upload-icon">📷</text>
            <text class="upload-text">添加封面</text>
          </view>
        </view>
      </view>

      <!-- 描述 -->
      <view class="form-section">
        <view class="section-title">白日梦描述</view>
        <textarea
          class="content-input"
          v-model="form.description"
          placeholder="描述一下你的白日梦..."
          maxlength="2000"
          auto-height
        />
      </view>

      <!-- 起始时间 -->
      <view class="form-section">
        <view class="section-title">起始时间</view>
        <picker mode="date" :value="form.startDate" :start="minDate" :end="endDate" @change="onStartDateChange">
          <view class="picker-input">
            {{ form.startDate || '选择起始日期' }}
          </view>
        </picker>
        <view class="date-hint">💡 选择你想回到的时间点（不能早于 {{ minDate }}）</view>
      </view>

      <!-- 用户身份选择 -->
      <view class="form-section">
        <view class="section-title">身份设定</view>
        <view class="identity-list">
          <view
            v-for="identity in identities"
            :key="identity.id"
            class="identity-item"
            :class="{ active: contextForm.identityId === identity.id }"
            @click="selectIdentity(identity.id)"
          >
            <view class="identity-header">
              <text class="identity-name">{{ identity.name }}</text>
              <text v-if="contextForm.identityId === identity.id" class="identity-check">✓</text>
            </view>
            <text v-if="identity.description" class="identity-desc">{{ identity.description }}</text>
            <text class="identity-age">适用年龄: {{ identity.minAge }}-{{ identity.maxAge }}岁</text>
          </view>
        </view>
      </view>

      <!-- 初始资金 -->
      <view class="form-section">
        <view class="section-title">初始资金</view>
        <view class="financial-input-group">
          <text class="currency-symbol">¥</text>
          <input
            class="financial-input"
            type="digit"
            v-model="financialAmountStr"
            placeholder="0.00"
          />
        </view>
        <view class="financial-hint">💡 设置你在梦境中的初始资金</view>
      </view>

      <!-- 学历水平 -->
      <view class="form-section">
        <view class="section-title">学历水平</view>
        <picker mode="selector" :range="educationLevels" range-key="name" @change="onEducationLevelChange">
          <view class="picker-input">
            {{ selectedEducationLevel?.name || '选择学历水平' }}
          </view>
        </picker>
      </view>

      <!-- 出生地信息 -->
      <view class="form-section">
        <view class="section-title">出生地</view>
        <view class="location-grid">
          <uni-data-picker
            :localdata="regionData"
            :placeholder="birthRegionText || '选择省/市/区'"
            popup-title="选择出生地"
            @change="onBirthRegionChange"
            :clear-icon="false"
          ></uni-data-picker>
          <input
            class="location-input"
            v-model="contextForm.birthAddress"
            placeholder="详细地址（选填）"
          />
        </view>
      </view>

      <!-- 梦境所在地 -->
      <view class="form-section">
        <view class="section-title">梦境所在地</view>
        <view class="location-grid">
          <uni-data-picker
            :localdata="regionData"
            :placeholder="dreamRegionText || '选择省/市/区'"
            popup-title="选择梦境所在地"
            @change="onDreamRegionChange"
            :clear-icon="false"
          ></uni-data-picker>
          <input
            class="location-input"
            v-model="contextForm.dreamAddress"
            placeholder="详细地址（选填）"
          />
        </view>
      </view>

      <!-- 社会关系配置 -->
      <view class="form-section">
        <view class="section-title">
          <text>社会关系</text>
          <text class="add-relation-btn" @click="showAddRelation = true">+ 添加</text>
        </view>
        <view class="relation-list" v-if="relationships.length > 0">
          <view class="relation-item" v-for="(rel, index) in relationships" :key="index">
            <view class="relation-header">
              <text class="relation-name">{{ rel.personName }}</text>
              <text class="relation-type">{{ getRelationTypeName(rel.relationshipTypeId) }}</text>
            </view>
            <view class="relation-footer">
              <text class="relation-intimacy">亲密度: {{ rel.intimacyLevel }}/5</text>
              <text class="delete-relation" @click="deleteRelation(index)">删除</text>
            </view>
          </view>
        </view>
        <view class="empty-hint" v-else>
          <text class="empty-text">还没有添加社会关系，点击上方"+ 添加"来添加重要的人</text>
        </view>
      </view>

      <!-- 隐私设置 -->
      <view class="form-section">
        <view class="section-title">隐私设置</view>
        <view class="privacy-list">
          <view
            class="privacy-item"
            :class="{ active: form.privacy === 0 }"
            @click="form.privacy = 0"
          >
            <text class="privacy-icon">🔒</text>
            <view class="privacy-info">
              <text class="privacy-title">私密</text>
              <text class="privacy-desc">只有你自己可见</text>
            </view>
            <text v-if="form.privacy === 0" class="privacy-check">✓</text>
          </view>
          <view
            class="privacy-item"
            :class="{ active: form.privacy === 1 }"
            @click="form.privacy = 1"
          >
            <text class="privacy-icon">🌐</text>
            <view class="privacy-info">
              <text class="privacy-title">公开</text>
              <text class="privacy-desc">所有人可见，获得更多奖励</text>
            </view>
            <text v-if="form.privacy === 1" class="privacy-check">✓</text>
          </view>
        </view>
      </view>

      <view class="bottom-padding"></view>
    </view>

    <!-- 添加社会关系弹窗 -->
    <view class="modal-mask" v-if="showAddRelation" @click="showAddRelation = false">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">添加社会关系</text>
          <text class="modal-close" @click="showAddRelation = false">×</text>
        </view>
        <view class="modal-body">
          <view class="form-item">
            <text class="form-label">人物姓名</text>
            <view class="form-input-wrapper">
              <input
                class="form-input"
                v-model="newRelation.personName"
                type="text"
                placeholder="请输入姓名"
                placeholder-class="form-placeholder"
                confirm-type="done"
              />
            </view>
          </view>
          <view class="form-item">
            <text class="form-label">关系类型</text>
            <picker mode="selector" :range="relationshipTypes" range-key="name" @change="onRelationTypeChange">
              <view class="picker-input">
                {{ selectedRelationType?.name || '请选择关系类型' }}
              </view>
            </picker>
          </view>
          <view class="form-item">
            <text class="form-label">亲密度</text>
            <view class="intimacy-selector">
              <view
                v-for="i in 5"
                :key="i"
                class="intimacy-item"
                :class="{ active: newRelation.intimacyLevel >= i }"
                @click="newRelation.intimacyLevel = i"
              >
                <text class="intimacy-star">★</text>
              </view>
            </view>
          </view>
          <view class="form-item">
            <text class="form-label">亲密度描述（选填）</text>
            <view class="form-input-wrapper">
              <input
                class="form-input"
                v-model="newRelation.intimacyDescription"
                type="text"
                placeholder="例如：从小一起长大"
                placeholder-class="form-placeholder"
                confirm-type="done"
              />
            </view>
          </view>
          <view class="form-item">
            <text class="form-label">备注（选填）</text>
            <view class="form-textarea-wrapper">
              <textarea
                class="form-textarea"
                v-model="newRelation.notes"
                placeholder="补充说明..."
                placeholder-class="form-placeholder"
                auto-height
              />
            </view>
          </view>
        </view>
        <view class="modal-footer">
          <button class="modal-btn cancel" @click="showAddRelation = false">取消</button>
          <button class="modal-btn confirm" @click="addRelation">确认添加</button>
        </view>
      </view>
    </view>

    <!-- 底部操作栏 -->
    <view class="bottom-bar">
      <view class="reward-tip" v-if="!daydreamId">
        <text class="reward-icon">💰</text>
        <text class="reward-text">开启白日梦可得 10 梦想币，公开额外 +20</text>
      </view>
      <button class="save-btn" :loading="saving" @click="handleSave">
        {{ daydreamId ? '更新白日梦' : '开启白日梦' }}
      </button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue';
import { createDaydream, updateDaydream, getDaydreamById, createDaydreamFull } from '@/api/daydream';
import { getActiveIdentities, getActiveEducationLevels, getActiveRelationshipTypes } from '@/api/dreamMeta';
import { uploadFile } from '@/api/file';
import { useUserStore } from '@/stores/user';
import { regionData } from '@/utils/regionData';
import type {
  CreateDaydreamRequest,
  UpdateDaydreamRequest,
  DaydreamResponse,
  UserIdentity,
  EducationLevel,
  RelationshipType,
  DreamContextRequest,
  DreamRelationshipRequest
} from '@/types';

const userStore = useUserStore();
const daydreamId = ref<string>('');
const saving = ref(false);

const identities = ref<UserIdentity[]>([]);
const educationLevels = ref<EducationLevel[]>([]);
const relationshipTypes = ref<RelationshipType[]>([]);

const form = reactive<CreateDaydreamRequest & UpdateDaydreamRequest>({
  title: '',
  description: '',
  coverUrl: '',
  startDate: '',
  privacy: 0
});

const contextForm = reactive<DreamContextRequest>({
  identityId: undefined,
  financialAmount: 0,
  educationLevelId: undefined,
  birthProvince: '',
  birthCity: '',
  birthDistrict: '',
  birthAddress: '',
  dreamProvince: '',
  dreamCity: '',
  dreamDistrict: '',
  dreamAddress: ''
});

const birthRegion = reactive({
  province: '',
  city: '',
  district: ''
});

const dreamRegion = reactive({
  province: '',
  city: '',
  district: ''
});

const financialAmountStr = ref('');

// 社会关系相关
const showAddRelation = ref(false);
const relationships = ref<DreamRelationshipRequest[]>([]);
const newRelation = reactive<DreamRelationshipRequest>({
  personName: '',
  relationshipTypeId: 0,
  intimacyLevel: 3,
  intimacyDescription: '',
  notes: ''
});

const selectedRelationType = computed(() => {
  return relationshipTypes.value.find(t => t.id === newRelation.relationshipTypeId);
});

// 日期选择范围 - 从用户出生日期开始
const minDate = computed(() => {
  return userStore.userInfo?.birthDate || '1990-01-01';
});
const endDate = new Date().toISOString().split('T')[0];

const selectedEducationLevel = computed(() => {
  return educationLevels.value.find(e => e.id === contextForm.educationLevelId);
});

const birthRegionText = computed(() => {
  if (birthRegion.province && birthRegion.city && birthRegion.district) {
    return `${birthRegion.province} / ${birthRegion.city} / ${birthRegion.district}`;
  } else if (birthRegion.province && birthRegion.city) {
    return `${birthRegion.province} / ${birthRegion.city}`;
  } else if (birthRegion.province) {
    return birthRegion.province;
  }
  return '';
});

const dreamRegionText = computed(() => {
  if (dreamRegion.province && dreamRegion.city && dreamRegion.district) {
    return `${dreamRegion.province} / ${dreamRegion.city} / ${dreamRegion.district}`;
  } else if (dreamRegion.province && dreamRegion.city) {
    return `${dreamRegion.province} / ${dreamRegion.city}`;
  } else if (dreamRegion.province) {
    return dreamRegion.province;
  }
  return '';
});

const onStartDateChange = (e: any) => {
  form.startDate = e.detail.value;
};

const selectIdentity = (id: number) => {
  contextForm.identityId = contextForm.identityId === id ? undefined : id;
};

const onEducationLevelChange = (e: any) => {
  const index = e.detail.value;
  contextForm.educationLevelId = educationLevels.value[index]?.id;
};

// 社会关系相关方法
const getRelationTypeName = (typeId: number) => {
  const type = relationshipTypes.value.find(t => t.id === typeId);
  return type?.name || '未知';
};

const onRelationTypeChange = (e: any) => {
  const index = e.detail.value;
  newRelation.relationshipTypeId = relationshipTypes.value[index]?.id || 0;
};

const addRelation = () => {
  if (!newRelation.personName.trim()) {
    uni.showToast({ title: '请输入人物姓名', icon: 'none' });
    return;
  }
  if (!newRelation.relationshipTypeId) {
    uni.showToast({ title: '请选择关系类型', icon: 'none' });
    return;
  }
  relationships.value.push({ ...newRelation });
  resetNewRelation();
  showAddRelation.value = false;
  uni.showToast({ title: '添加成功', icon: 'success' });
};

const deleteRelation = (index: number) => {
  uni.showModal({
    title: '确认删除',
    content: '确定要删除这个关系吗？',
    success: (res) => {
      if (res.confirm) {
        relationships.value.splice(index, 1);
      }
    }
  });
};

const resetNewRelation = () => {
  newRelation.personName = '';
  newRelation.relationshipTypeId = 0;
  newRelation.intimacyLevel = 3;
  newRelation.intimacyDescription = '';
  newRelation.notes = '';
};

const onBirthRegionChange = (e: any) => {
  const selected = e.detail.value;
  if (selected && selected.length >= 3) {
    birthRegion.province = selected[0]?.text || '';
    birthRegion.city = selected[1]?.text || '';
    birthRegion.district = selected[2]?.text || '';
    contextForm.birthProvince = selected[0]?.value || '';
    contextForm.birthCity = selected[1]?.value || '';
    contextForm.birthDistrict = selected[2]?.value || '';
  } else if (selected && selected.length === 2) {
    birthRegion.province = selected[0]?.text || '';
    birthRegion.city = selected[1]?.text || '';
    birthRegion.district = '';
    contextForm.birthProvince = selected[0]?.value || '';
    contextForm.birthCity = selected[1]?.value || '';
    contextForm.birthDistrict = '';
  } else if (selected && selected.length === 1) {
    birthRegion.province = selected[0]?.text || '';
    birthRegion.city = '';
    birthRegion.district = '';
    contextForm.birthProvince = selected[0]?.value || '';
    contextForm.birthCity = '';
    contextForm.birthDistrict = '';
  }
};

const onDreamRegionChange = (e: any) => {
  const selected = e.detail.value;
  if (selected && selected.length >= 3) {
    dreamRegion.province = selected[0]?.text || '';
    dreamRegion.city = selected[1]?.text || '';
    dreamRegion.district = selected[2]?.text || '';
    contextForm.dreamProvince = selected[0]?.value || '';
    contextForm.dreamCity = selected[1]?.value || '';
    contextForm.dreamDistrict = selected[2]?.value || '';
  } else if (selected && selected.length === 2) {
    dreamRegion.province = selected[0]?.text || '';
    dreamRegion.city = selected[1]?.text || '';
    dreamRegion.district = '';
    contextForm.dreamProvince = selected[0]?.value || '';
    contextForm.dreamCity = selected[1]?.value || '';
    contextForm.dreamDistrict = '';
  } else if (selected && selected.length === 1) {
    dreamRegion.province = selected[0]?.text || '';
    dreamRegion.city = '';
    dreamRegion.district = '';
    contextForm.dreamProvince = selected[0]?.value || '';
    contextForm.dreamCity = '';
    contextForm.dreamDistrict = '';
  }
};

const uploading = ref(false);

const uploadCover = () => {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: async (res) => {
      const tempFilePath = res.tempFilePaths[0];
      uploading.value = true;
      try {
        const result = await uploadFile(tempFilePath);
        form.coverUrl = result.fileUrl;
        uni.showToast({ title: '上传成功', icon: 'success' });
      } catch (e) {
        console.error('上传失败:', e);
      } finally {
        uploading.value = false;
      }
    }
  });
};

const deleteCover = () => {
  form.coverUrl = '';
};

const handleSave = async () => {
  if (!form.title.trim()) {
    uni.showToast({ title: '请输入白日梦标题', icon: 'none' });
    return;
  }
  if (!form.startDate) {
    uni.showToast({ title: '请选择起始时间', icon: 'none' });
    return;
  }
  if (!contextForm.educationLevelId) {
    uni.showToast({ title: '请选择学历水平', icon: 'none' });
    return;
  }

  // 校验日期不能早于出生日期
  if (userStore.userInfo?.birthDate) {
    const selectedDate = new Date(form.startDate);
    const birthDate = new Date(userStore.userInfo.birthDate);
    if (selectedDate < birthDate) {
      uni.showToast({
        title: `起始日期不能早于出生日期（${userStore.userInfo.birthDate}）`,
        icon: 'none'
      });
      return;
    }
  }

  // 处理资金金额
  const amount = parseFloat(financialAmountStr.value) || 0;
  contextForm.financialAmount = amount;

  saving.value = true;
  try {
    if (daydreamId.value) {
      await updateDaydream(daydreamId.value, form);
      uni.showToast({ title: '更新成功', icon: 'success' });
      setTimeout(() => {
        uni.navigateBack();
      }, 1500);
    } else {
      // 完整创建梦境（包含上下文和关系）
      const fullRequest = {
        title: form.title,
        description: form.description,
        coverUrl: form.coverUrl,
        startDate: form.startDate,
        privacy: form.privacy,
        context: {
          identityId: contextForm.identityId,
          financialAmount: contextForm.financialAmount,
          educationLevelId: contextForm.educationLevelId,
          birthProvince: contextForm.birthProvince,
          birthCity: contextForm.birthCity,
          birthDistrict: contextForm.birthDistrict,
          birthAddress: contextForm.birthAddress,
          dreamProvince: contextForm.dreamProvince,
          dreamCity: contextForm.dreamCity,
          dreamDistrict: contextForm.dreamDistrict,
          dreamAddress: contextForm.dreamAddress
        },
        relationships: relationships.value.length > 0 ? relationships.value : undefined
      };

      const result = await createDaydreamFull(fullRequest);
      const dreamId = result.id || result.data?.id;
      uni.showToast({ title: '开启成功，请完成知识验证', icon: 'success' });
      setTimeout(() => {
        uni.redirectTo({
          url: `/pages/dream/knowledge-challenge?dreamId=${dreamId}&levelId=${contextForm.educationLevelId}`
        });
      }, 1500);
    }
  } catch (e) {
    console.error(e);
  } finally {
    saving.value = false;
  }
};

const loadDaydream = async (id: string) => {
  try {
    const daydream = await getDaydreamById(id);
    form.title = daydream.title || '';
    form.description = daydream.description || '';
    form.coverUrl = daydream.coverUrl || '';
    form.privacy = daydream.privacy;
  } catch (e) {
    console.error(e);
  }
};

const loadMeta = async () => {
  try {
    console.log('Loading meta data...');
    const [identityList, educationList, relationTypeList] = await Promise.all([
      getActiveIdentities(),
      getActiveEducationLevels(),
      getActiveRelationshipTypes()
    ]);
    console.log('Identities loaded:', identityList);
    console.log('Education levels loaded:', educationList);
    console.log('Relationship types loaded:', relationTypeList);
    identities.value = identityList;
    educationLevels.value = educationList;
    relationshipTypes.value = relationTypeList;
  } catch (e) {
    console.error('Failed to load meta data:', e);
  }
};

onMounted(() => {
  loadMeta();

  const pages = getCurrentPages();
  const currentPage = pages[pages.length - 1];
  const options = currentPage.options as any;
  if (options.id) {
    daydreamId.value = options.id;
    loadDaydream(options.id);
  }
});
</script>

<style lang="scss" scoped>
.daydream-edit-page {
  min-height: 100vh;
  background: #fbf9f1;
  display: flex;
  flex-direction: column;
  width: 100%;
  overflow-x: hidden;
  box-sizing: border-box;
}

.edit-scroll {
  flex: 1;
  padding: 32rpx;
  width: 100%;
  box-sizing: border-box;
  overflow-y: auto;
}

.form-section {
  margin-bottom: 48rpx;

  .section-title {
    font-size: 32rpx;
    font-weight: 700;
    color: #1b1c17;
    margin-bottom: 24rpx;
  }
}

.title-input-wrapper {
  width: 100%;
  background: #fff;
  border-radius: 24rpx;
  box-sizing: border-box;
  overflow: hidden;
}

.title-input {
  width: 100%;
  padding: 24rpx;
  font-size: 32rpx;
  color: #1b1c17;
  line-height: 1.5;
  min-height: 80rpx;
}

.title-placeholder {
  color: #9b8a7c;
}

.cover-section {
  .cover-preview {
    width: 200rpx;
    height: 200rpx;
    border-radius: 24rpx;
    overflow: hidden;
    position: relative;

    image {
      width: 100%;
      height: 100%;
    }

    .cover-delete {
      position: absolute;
      top: 8rpx;
      right: 8rpx;
      width: 48rpx;
      height: 48rpx;
      background: rgba(0, 0, 0, 0.5);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;

      .delete-icon {
        color: #fff;
        font-size: 36rpx;
        line-height: 1;
      }
    }
  }

  .cover-upload {
    width: 200rpx;
    height: 200rpx;
    border: 2rpx dashed #d4cfc2;
    border-radius: 24rpx;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12rpx;

    .upload-icon {
      font-size: 48rpx;
    }

    .upload-text {
      font-size: 26rpx;
      color: #9b8a7c;
    }
  }
}

.content-input {
  width: 100%;
  min-height: 200rpx;
  padding: 24rpx;
  background: #fff;
  border-radius: 24rpx;
  font-size: 28rpx;
  line-height: 1.8;
  color: #1b1c17;
  box-sizing: border-box;
}

.picker-input {
  padding: 24rpx;
  background: #fff;
  border-radius: 24rpx;
  font-size: 28rpx;
  color: #1b1c17;
}

.date-hint {
  margin-top: 12rpx;
  font-size: 24rpx;
  color: #9b4500;
  padding-left: 8rpx;
}

.identity-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;

  .identity-item {
    padding: 24rpx;
    background: #fff;
    border-radius: 24rpx;
    border: 2rpx solid transparent;

    &.active {
      border-color: #9b4500;
      background: rgba(155, 69, 0, 0.05);
    }

    .identity-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 8rpx;

      .identity-name {
        font-size: 30rpx;
        font-weight: 600;
        color: #1b1c17;
      }

      .identity-check {
        font-size: 32rpx;
        color: #9b4500;
        font-weight: bold;
      }
    }

    .identity-desc {
      font-size: 26rpx;
      color: #6b6b6b;
      display: block;
      margin-bottom: 4rpx;
    }

    .identity-age {
      font-size: 24rpx;
      color: #9b8a7c;
    }
  }
}

.financial-input-group {
  display: flex;
  align-items: center;
  padding: 24rpx;
  background: #fff;
  border-radius: 24rpx;
  gap: 16rpx;

  .currency-symbol {
    font-size: 36rpx;
    font-weight: 600;
    color: #1b1c17;
  }

  .financial-input {
    flex: 1;
    font-size: 32rpx;
    color: #1b1c17;
  }
}

.financial-hint {
  margin-top: 12rpx;
  font-size: 24rpx;
  color: #9b4500;
  padding-left: 8rpx;
}

.location-grid {
  display: flex;
  flex-direction: column;
  gap: 16rpx;

  uni-data-picker {
    width: 100%;
  }

  .location-input {
    padding: 24rpx;
    background: #fff;
    border-radius: 24rpx;
    font-size: 28rpx;
    color: #1b1c17;
  }
}

.privacy-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;

  .privacy-item {
    padding: 28rpx;
    background: #fff;
    border-radius: 24rpx;
    display: flex;
    align-items: center;
    gap: 20rpx;
    border: 2rpx solid transparent;

    &.active {
      border-color: #9b4500;
      background: rgba(155, 69, 0, 0.05);
    }

    .privacy-icon {
      font-size: 40rpx;
    }

    .privacy-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4rpx;

      .privacy-title {
        font-size: 28rpx;
        font-weight: 600;
        color: #1b1c17;
      }

      .privacy-desc {
        font-size: 24rpx;
        color: #9b8a7c;
      }
    }

    .privacy-check {
      font-size: 36rpx;
      color: #9b4500;
      font-weight: bold;
    }
  }
}

// 社会关系样式
.section-title {
  display: flex;
  justify-content: space-between;
  align-items: center;

  .add-relation-btn {
    font-size: 28rpx;
    color: #9b4500;
    font-weight: 600;
  }
}

.relation-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;

  .relation-item {
    padding: 24rpx;
    background: #fff;
    border-radius: 24rpx;

    .relation-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12rpx;

      .relation-name {
        font-size: 30rpx;
        font-weight: 600;
        color: #1b1c17;
      }

      .relation-type {
        font-size: 24rpx;
        color: #9b8a7c;
        background: rgba(155, 138, 124, 0.1);
        padding: 4rpx 12rpx;
        border-radius: 8rpx;
      }
    }

    .relation-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .relation-intimacy {
        font-size: 24rpx;
        color: #9b8a7c;
      }

      .delete-relation {
        font-size: 24rpx;
        color: #dd524d;
      }
    }
  }
}

.empty-hint {
  padding: 48rpx 24rpx;
  text-align: center;

  .empty-text {
    font-size: 26rpx;
    color: #9b8a7c;
  }
}

// 弹窗样式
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
  background: #fff;
  border-radius: 24rpx;
  overflow: hidden;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 32rpx;
  border-bottom: 1rpx solid #f0eee6;

  .modal-title {
    font-size: 32rpx;
    font-weight: 600;
    color: #1b1c17;
  }

  .modal-close {
    font-size: 48rpx;
    color: #9b8a7c;
    line-height: 1;
  }
}

.modal-body {
  padding: 32rpx;
  max-height: 70vh;
  overflow-y: auto;
}

.modal-footer {
  display: flex;
  gap: 16rpx;
  padding: 24rpx 32rpx;
  border-top: 1rpx solid #f0eee6;

  .modal-btn {
    flex: 1;
    padding: 24rpx;
    border-radius: 16rpx;
    font-size: 28rpx;
    border: none;

    &.cancel {
      background: #f5f5f5;
      color: #666;
    }

    &.confirm {
      background: linear-gradient(135deg, #ff8c42 0%, #91f78e 100%);
      color: #fff;
    }

    &::after {
      border: none;
    }
  }
}

.form-item {
  margin-bottom: 32rpx;

  .form-label {
    display: block;
    font-size: 28rpx;
    color: #1b1c17;
    margin-bottom: 12rpx;
    font-weight: 500;
  }

  .form-input-wrapper {
    width: 100%;
    background: #fbf9f1;
    border-radius: 16rpx;
    box-sizing: border-box;
    overflow: hidden;
  }

  .form-textarea-wrapper {
    width: 100%;
    background: #fbf9f1;
    border-radius: 16rpx;
    box-sizing: border-box;
    overflow: hidden;
  }

  .form-input {
    width: 100%;
    padding: 24rpx;
    font-size: 28rpx;
    color: #1b1c17;
    line-height: 1.5;
    min-height: 80rpx;
    box-sizing: border-box;
  }

  .form-textarea {
    width: 100%;
    min-height: 150rpx;
    padding: 24rpx;
    font-size: 28rpx;
    color: #1b1c17;
    line-height: 1.8;
    box-sizing: border-box;
  }

  .form-placeholder {
    color: #9b8a7c;
  }
}

.intimacy-selector {
  display: flex;
  gap: 16rpx;

  .intimacy-item {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20rpx 0;
    background: #fbf9f1;
    border-radius: 16rpx;

    &.active {
      background: rgba(155, 69, 0, 0.1);
    }

    .intimacy-star {
      font-size: 40rpx;
      color: #d4cfc2;

      .active & {
        color: #ffc107;
      }
    }
  }
}

.bottom-padding {
  height: 160rpx;
}

.bottom-bar {
  position: sticky;
  bottom: 0;
  left: 0;
  right: 0;
  background: #fbf9f1;
  padding: 24rpx 32rpx 40rpx;
  border-top: 1rpx solid #f0eee6;

  .reward-tip {
    display: flex;
    align-items: center;
    gap: 8rpx;
    margin-bottom: 16rpx;
    padding: 16rpx 24rpx;
    background: rgba(145, 247, 142, 0.2);
    border-radius: 16rpx;

    .reward-icon {
      font-size: 28rpx;
    }

    .reward-text {
      font-size: 24rpx;
      color: #2d8a2a;
    }
  }

  .save-btn {
    width: 100%;
    background: linear-gradient(135deg, #ff8c42 0%, #91f78e 100%);
    color: #fff;
    border: none;
    border-radius: 40rpx;
    padding: 28rpx 0;
    font-size: 32rpx;
    font-weight: 600;

    &::after {
      border: none;
    }
  }
}
</style>
