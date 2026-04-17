<template>
  <view class="daydream-edit-page">
    <!-- Top Navigation Bar -->
    <view class="top-nav-bar">
      <view class="nav-left" @click="goBack">
        <text class="material-icon">arrow_back_ios_new</text>
        <text class="nav-text">返回</text>
      </view>
      <view class="nav-center">
        <text class="nav-title">{{ daydreamId ? '编辑梦境' : '创建梦境' }}</text>
      </view>
      <view class="nav-right" @click="handleSaveDraft">
        <text class="nav-action">暂存</text>
      </view>
    </view>

    <!-- Main Content -->
    <scroll-view class="edit-scroll" scroll-y="true">
      <!-- 标题输入 -->
      <view class="form-section">
        <view class="section-title">白日梦标题</view>
        <view class="input-well">
          <input
            class="form-input"
            v-model="form.title"
            type="text"
            placeholder="给你的白日梦起个名字..."
            placeholder-class="form-placeholder"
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
            <view class="cover-delete" @click.stop="deleteCover">
              <text class="material-icon">close</text>
            </view>
          </view>
          <view v-else class="cover-upload" @click="uploadCover">
            <text class="material-icon">add_photo_alternate</text>
            <text class="upload-text">添加封面</text>
          </view>
        </view>
      </view>

      <!-- 描述 -->
      <view class="form-section">
        <view class="section-title">白日梦描述</view>
        <view class="input-well">
          <textarea
            class="form-textarea"
            v-model="form.description"
            placeholder="描述一下你的白日梦..."
            maxlength="2000"
            auto-height
          />
        </view>
      </view>

      <!-- 起始时间 -->
      <view class="form-section">
        <view class="section-title">起始时间</view>
        <picker mode="date" :value="form.startDate" :start="minDate" :end="endDate" @change="onStartDateChange">
          <view class="input-well picker-display">
            <text class="picker-text">{{ form.startDate || '选择起始日期' }}</text>
            <text class="material-icon picker-icon">calendar_today</text>
          </view>
        </picker>
        <view class="date-hint">💡 选择你想回到的时间点（不能早于 {{ minDate }}）</view>
      </view>

      <!-- 用户身份选择 -->
      <view class="form-section">
        <view class="section-title with-action">
          <text>身份设定</text>
          <text class="add-relation-btn" @click="goToIdentitySettings">+ 添加</text>
        </view>
        <view class="identity-grid">
          <view
            v-for="identity in identityList"
            :key="identity.id"
            class="identity-item"
            :class="{ active: contextForm.identityId === identity.id, custom: (identity as any).isCustom }"
            @click="selectIdentity(identity.id)"
          >
            <view class="identity-header">
              <view class="identity-icon-wrapper" :class="{ custom: (identity as any).isCustom, active: contextForm.identityId === identity.id }">
                <text class="material-icon identity-icon" :class="{ active: contextForm.identityId === identity.id }">{{ identity.icon || 'person' }}</text>
              </view>
              <text v-if="contextForm.identityId === identity.id" class="material-icon check-icon">check_circle</text>
            </view>
            <text class="identity-name">{{ identity.name }}</text>
            <text class="identity-age">{{ identity.minAge }} - {{ identity.maxAge }} 岁</text>
            <text v-if="(identity as any).isCustom" class="custom-badge">自定义</text>
          </view>
        </view>
      </view>

      <!-- 初始资金 -->
      <view class="form-section">
        <view class="section-title">初始资金</view>
        <view class="input-well financial-input-group">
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
      <view id="education-section" class="form-section">
        <view class="section-title">学历水平</view>
        <picker mode="selector" :range="educationLevels" range-key="name" @change="onEducationLevelChange">
          <view class="input-well picker-display">
            <text class="picker-text">{{ selectedEducationLevel?.name || '选择学历水平' }}</text>
            <text class="material-icon picker-icon">expand_more</text>
          </view>
        </picker>
      </view>

      <!-- 出生地信息 -->
      <view class="form-section">
        <view class="section-title">出生地</view>
        <view class="location-grid">
          <uni-data-picker
            class="region-picker"
            :localdata="regionData"
            :placeholder="birthRegionText || '选择省/市/区'"
            popup-title="选择出生地"
            @change="onBirthRegionChange"
            :clear-icon="false"
          ></uni-data-picker>
          <view class="input-well">
            <input
              class="form-input"
              v-model="contextForm.birthAddress"
              placeholder="详细地址（选填）"
            />
          </view>
        </view>
      </view>

      <!-- 梦境所在地 -->
      <view class="form-section">
        <view class="section-title">梦境所在地</view>
        <view class="location-grid">
          <uni-data-picker
            class="region-picker"
            :localdata="regionData"
            :placeholder="dreamRegionText || '选择省/市/区'"
            popup-title="选择梦境所在地"
            @change="onDreamRegionChange"
            :clear-icon="false"
          ></uni-data-picker>
          <view class="input-well">
            <input
              class="form-input"
              v-model="contextForm.dreamAddress"
              placeholder="详细地址（选填）"
            />
          </view>
        </view>
      </view>

      <!-- 社会关系配置 -->
      <view class="form-section">
        <view class="section-title with-action">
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
            <view class="privacy-icon-wrapper">
              <text class="material-icon">lock</text>
            </view>
            <view class="privacy-info">
              <text class="privacy-title">私密</text>
              <text class="privacy-desc">只有你自己可见</text>
            </view>
            <text v-if="form.privacy === 0" class="material-icon check-icon">check_circle</text>
          </view>
          <view
            class="privacy-item"
            :class="{ active: form.privacy === 1 }"
            @click="form.privacy = 1"
          >
            <view class="privacy-icon-wrapper">
              <text class="material-icon">public</text>
            </view>
            <view class="privacy-info">
              <text class="privacy-title">公开</text>
              <text class="privacy-desc">所有人可见，获得更多奖励</text>
            </view>
            <text v-if="form.privacy === 1" class="material-icon check-icon">check_circle</text>
          </view>
        </view>
      </view>

      <view class="bottom-padding"></view>
    </scroll-view>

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
            <view class="input-well">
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
              <view class="input-well picker-display">
                <text class="picker-text">{{ selectedRelationType?.name || '请选择关系类型' }}</text>
                <text class="material-icon picker-icon">expand_more</text>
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
                <text class="material-icon star-icon">{{ newRelation.intimacyLevel >= i ? 'star' : 'star_border' }}</text>
              </view>
            </view>
          </view>
          <view class="form-item">
            <text class="form-label">亲密度描述（选填）</text>
            <view class="input-well">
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
            <view class="input-well">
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
      <view class="reward-tip" v-if="!daydreamId || !isDreamActive">
        <text class="material-icon">savings</text>
        <text class="reward-text">开启白日梦可得 10 梦想币，公开额外 +20</text>
      </view>
      <button class="save-btn" :loading="saving" @click="handleSave">
        {{ daydreamId && isDreamActive ? '更新白日梦' : '开启白日梦' }}
      </button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { createDaydream, updateDaydream, getDaydreamById, getDaydreamDetailById, createDaydreamFull, saveDaydreamDraft, type SaveDraftRequest } from '@/api/daydream';
import { getActiveIdentities, getActiveEducationLevels, getActiveRelationshipTypes } from '@/api/dreamMeta';
import { uploadFile } from '@/api/file';
import { useUserStore } from '@/stores/user';
import { regionData } from '@/utils/regionData';
import type {
  CreateDaydreamRequest,
  UpdateDaydreamRequest,
  DaydreamResponse,
  UserIdentity,
  CustomIdentity,
  EducationLevel,
  RelationshipType,
  DreamContextRequest,
  DreamRelationshipRequest
} from '@/types';

const userStore = useUserStore();
const daydreamId = ref<string>('');
const saving = ref(false);
const isDreamActive = ref(false);

const identities = ref<(UserIdentity | CustomIdentity)[]>([]);
const educationLevels = ref<EducationLevel[]>([]);
const relationshipTypes = ref<RelationshipType[]>([]);

// 计算属性：每次访问时检查是否需要刷新身份列表
const identityList = computed(() => {
  checkRefreshIdentities();
  return identities.value;
});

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

const selectIdentity = (id: any) => {
  // 检查是否需要刷新身份列表
  checkRefreshIdentities();
  contextForm.identityId = contextForm.identityId === id ? undefined : id;
};

const checkRefreshIdentities = () => {
  try {
    const needRefresh = uni.getStorageSync('needRefreshIdentities');
    if (needRefresh === '1') {
      // 清除标志
      uni.removeStorageSync('needRefreshIdentities');
      // 刷新身份列表
      loadMeta();
    }
  } catch (e) {
    console.error(e);
  }
};

const goToIdentitySettings = () => {
  // 设置需要刷新的标志
  try {
    uni.setStorageSync('needRefreshIdentities', '1');
  } catch (e) {
    console.error(e);
  }
  uni.navigateTo({ url: '/pages/settings/identity' });
};

// 保存表单数据到本地存储
const saveFormDataToStorage = () => {
  try {
    const data = {
      form: { ...form },
      contextForm: { ...contextForm },
      birthRegion: { ...birthRegion },
      dreamRegion: { ...dreamRegion },
      financialAmountStr: financialAmountStr.value,
      relationships: relationships.value.map((r: any) => ({ ...r }))
    };
    uni.setStorageSync('editDreamFormData', data);
  } catch (e) {
    console.error('Failed to save form data:', e);
  }
};

// 从本地存储恢复表单数据
const restoreFormDataFromStorage = () => {
  try {
    const data = uni.getStorageSync('editDreamFormData');
    if (data) {
      // 从知识问答返回时，梦境还是草稿状态，未激活
      isDreamActive.value = false;
      if (data.form) {
        Object.assign(form, data.form);
      }
      if (data.contextForm) {
        Object.assign(contextForm, data.contextForm);
      }
      if (data.birthRegion) {
        Object.assign(birthRegion, data.birthRegion);
      }
      if (data.dreamRegion) {
        Object.assign(dreamRegion, data.dreamRegion);
      }
      if (data.financialAmountStr !== undefined) {
        financialAmountStr.value = data.financialAmountStr;
      }
      if (data.relationships && Array.isArray(data.relationships)) {
        relationships.value = data.relationships;
      }
      // 清除已使用的数据
      uni.removeStorageSync('editDreamFormData');

      // 延迟滚动到学历水平部分
      setTimeout(() => {
        uni.createSelectorQuery()
          .select('#education-section')
          .boundingClientRect((rect) => {
            if (rect) {
              uni.pageScrollTo({
                scrollTop: rect.top - 150,
                duration: 300
              });
            }
          })
          .exec();
      }, 300);
    }
  } catch (e) {
    console.error('Failed to restore form data:', e);
  }
};

const onEducationLevelChange = (e: any) => {
  const index = e.detail.value;
  const selectedLevel = educationLevels.value[index];
  if (!selectedLevel) return;

  uni.showModal({
    title: '知识验证挑战',
    content: `根据你选择的${selectedLevel.name}，需要完成相应的知识测验才能开启白日梦，是否现在开始？`,
    confirmText: '开始挑战',
    cancelText: '取消',
    success: (res) => {
      if (res.confirm) {
        contextForm.educationLevelId = selectedLevel.id;
        // 保存表单数据到本地存储
        saveFormDataToStorage();
        // 如果已经暂存了梦境，直接跳转到知识测验
        if (daydreamId.value) {
          uni.redirectTo({
            url: `/pages/dream/knowledge-challenge?dreamId=${daydreamId.value}&levelId=${selectedLevel.id}`
          });
        }
      }
    }
  });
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

const uploadCover = () => {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: async (res) => {
      const tempFilePath = res.tempFilePaths[0];
      try {
        const result = await uploadFile(tempFilePath);
        form.coverUrl = result.fileUrl;
        uni.showToast({ title: '上传成功', icon: 'success' });
      } catch (e) {
        console.error('上传失败:', e);
      }
    }
  });
};

const deleteCover = () => {
  form.coverUrl = '';
};

const goBack = () => {
  uni.navigateBack();
};

// 暂存功能
const handleSaveDraft = async () => {
  if (!form.title.trim()) {
    uni.showToast({ title: '请输入白日梦标题', icon: 'none' });
    return;
  }

  saving.value = true;
  try {
    // 处理资金金额
    const amount = parseFloat(financialAmountStr.value) || 0;
    const contextToSave: DreamContextRequest = {
      ...contextForm,
      financialAmount: amount
    };

    const draftRequest: SaveDraftRequest = {
      id: daydreamId.value || undefined,
      title: form.title,
      description: form.description || undefined,
      coverUrl: form.coverUrl || undefined,
      startDate: form.startDate || undefined,
      privacy: form.privacy,
      context: contextToSave,
      relationships: relationships.value.length > 0 ? relationships.value : undefined
    };

    const result = await saveDaydreamDraft(draftRequest);
    const savedId = result.id || result.data?.id;
    if (savedId && !daydreamId.value) {
      daydreamId.value = savedId;
    }
    uni.showToast({
      title: '暂存成功',
      icon: 'success',
      duration: 1500
    });
  } catch (e: any) {
    console.error(e);
    uni.showToast({
      title: e.message || '暂存失败，请重试',
      icon: 'none'
    });
  } finally {
    saving.value = false;
  }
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
    if (daydreamId.value && isDreamActive.value) {
      // 已激活的梦境，只更新基本信息
      await updateDaydream(daydreamId.value, form);
      uni.showToast({ title: '更新成功', icon: 'success' });
      setTimeout(() => {
        uni.navigateBack();
      }, 1500);
    } else {
      // 草稿梦境或新梦境，完整创建/开启梦境
      const fullRequest = {
        id: daydreamId.value || undefined,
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
      uni.showToast({ title: '开启成功', icon: 'success' });
      setTimeout(() => {
        uni.navigateBack();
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
    const detail = await getDaydreamDetailById(id);
    const daydream = detail.daydream || detail;

    // 加载梦境状态
    isDreamActive.value = daydream.isActive || false;

    // 加载基本信息
    form.title = daydream.title || '';
    form.description = daydream.description || '';
    form.coverUrl = daydream.coverUrl || '';
    form.privacy = daydream.privacy;
    form.startDate = daydream.startDate || '';

    // 加载上下文信息（如果有）
    if (detail.context) {
      contextForm.identityId = detail.context.identityId;
      contextForm.financialAmount = detail.context.financialAmount || 0;
      financialAmountStr.value = detail.context.financialAmount?.toString() || '';
      contextForm.educationLevelId = detail.context.educationLevelId;
      contextForm.birthProvince = detail.context.birthProvince || '';
      contextForm.birthCity = detail.context.birthCity || '';
      contextForm.birthDistrict = detail.context.birthDistrict || '';
      contextForm.birthAddress = detail.context.birthAddress || '';
      contextForm.dreamProvince = detail.context.dreamProvince || '';
      contextForm.dreamCity = detail.context.dreamCity || '';
      contextForm.dreamDistrict = detail.context.dreamDistrict || '';
      contextForm.dreamAddress = detail.context.dreamAddress || '';

      // 设置省市区显示文本
      birthRegion.province = detail.context.birthProvince || '';
      birthRegion.city = detail.context.birthCity || '';
      birthRegion.district = detail.context.birthDistrict || '';
      dreamRegion.province = detail.context.dreamProvince || '';
      dreamRegion.city = detail.context.dreamCity || '';
      dreamRegion.district = detail.context.dreamDistrict || '';
    }

    // 加载社会关系（如果有）
    if (detail.relationships && Array.isArray(detail.relationships)) {
      relationships.value = detail.relationships;
    }
  } catch (e) {
    console.error(e);
  }
};

// 身份图标映射
const identityIconMap: Record<string, string> = {
  '儿童': 'child_care',
  '小学生': 'school',
  '中学生': 'school',
  '高中生': 'school',
  '大学生': 'school',
  '成年人': 'person'
};

const loadMeta = async () => {
  try {
    const [identityList, educationList, relationTypeList] = await Promise.all([
      getActiveIdentities(),
      getActiveEducationLevels(),
      getActiveRelationshipTypes()
    ]);
    // 为每个身份添加图标和 isCustom 标记
    identities.value = identityList.map((identity: any) => ({
      ...identity,
      icon: identity.icon || identityIconMap[identity.name] || 'person',
      isCustom: !!identity.userId
    }));
    educationLevels.value = educationList;
    relationshipTypes.value = relationTypeList;
  } catch (e) {
    console.error('Failed to load meta data:', e);
  }
};

onMounted(() => {
  // 先检查是否需要刷新
  checkRefreshIdentities();
  loadMeta();

  const pages = getCurrentPages();
  const currentPage = pages[pages.length - 1];
  const options = currentPage.options as any;

  // 先尝试从本地存储恢复表单数据（从知识问答返回时）
  const hasSavedData = !!uni.getStorageSync('editDreamFormData');

  if (options.id) {
    daydreamId.value = options.id;
    if (hasSavedData) {
      // 如果有保存的数据，先恢复，不加载服务器数据
      restoreFormDataFromStorage();
    } else {
      // 没有保存的数据，从服务器加载
      loadDaydream(options.id);
    }
  } else {
    // 如果没有梦境id，尝试从本地存储恢复表单数据
    restoreFormDataFromStorage();
  }
});

onShow(() => {
  // 每次页面显示时检查是否需要刷新身份列表
  checkRefreshIdentities();
});
</script>

<style lang="scss" scoped>
.daydream-edit-page {
  min-height: 100vh;
  background: #f9f9fe;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  overflow-x: hidden;
  box-sizing: border-box;
}

.material-icon {
  font-family: 'Material Symbols Outlined';
  font-weight: normal;
  font-style: normal;
  font-size: 40rpx;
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

// Top Navigation Bar
.top-nav-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  height: 128rpx;
  padding: 0 48rpx;
  padding-top: var(--status-bar-height, 0rpx);
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(40rpx);
  -webkit-backdrop-filter: blur(40rpx);
  box-shadow: 0 2rpx 0 rgba(0, 0, 0, 0.05);
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-sizing: border-box;
}

.nav-left, .nav-right {
  display: flex;
  align-items: center;
  gap: 8rpx;
  min-width: 120rpx;
  transition: transform 0.2s;

  &:active {
    transform: scale(0.95);
  }
}

.nav-left {
  justify-content: flex-start;
}

.nav-right {
  justify-content: flex-end;
}

.nav-text {
  font-size: 32rpx;
  font-weight: 500;
  color: #0058bc;
}

.nav-center {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
}

.nav-title {
  font-size: 36rpx;
  font-weight: 600;
  color: #1a1c1f;
  letter-spacing: -0.02em;
}

.nav-action {
  font-size: 32rpx;
  font-weight: 700;
  color: #0058bc;
}

// Edit Scroll
.edit-scroll {
  flex: 1;
  margin-top: 128rpx;
  padding: 48rpx;
  width: 100%;
  box-sizing: border-box;
  max-width: 900rpx;
  margin-left: auto;
  margin-right: auto;
  overflow-y: auto;
}

// Form Sections
.form-section {
  margin-bottom: 48rpx;
}

.section-title {
  font-size: 24rpx;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: #414755;
  margin-bottom: 16rpx;
  margin-left: 8rpx;
}

.section-title.with-action {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.add-relation-btn {
  font-size: 28rpx;
  color: #0058bc;
  font-weight: 600;
}


// Input Well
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

.picker-display {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32rpx 40rpx;
}

.picker-text {
  font-size: 28rpx;
  color: #1a1c1f;
}

.picker-icon {
  color: #717786;
  font-size: 36rpx;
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

.form-textarea {
  width: 100%;
  min-height: 200rpx;
  padding: 32rpx 40rpx;
  font-size: 28rpx;
  color: #1a1c1f;
  line-height: 1.6;
  box-sizing: border-box;
  background: transparent;
  border: none;
}

.form-placeholder {
  color: #717786;
}

// Cover Section
.cover-section {
  width: 100%;
  box-sizing: border-box;

  .cover-preview {
    width: 100%;
    aspect-ratio: 16/10;
    border-radius: 64rpx;
    overflow: hidden;
    position: relative;
    box-sizing: border-box;

    image {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .cover-delete {
      position: absolute;
      top: 16rpx;
      right: 16rpx;
      width: 64rpx;
      height: 64rpx;
      background: rgba(0, 0, 0, 0.5);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;

      .material-icon {
        color: #fff;
        font-size: 32rpx;
      }
    }
  }

  .cover-upload {
    width: 100%;
    aspect-ratio: 16/10;
    border: 3rpx dashed #c1c6d7;
    border-radius: 64rpx;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 16rpx;
    box-sizing: border-box;

    .material-icon {
      font-size: 80rpx;
      color: #717786;
    }

    .upload-text {
      font-size: 28rpx;
      color: #717786;
    }
  }
}

// Date Hint
.date-hint {
  margin-top: 16rpx;
  font-size: 24rpx;
  color: #0058bc;
  padding-left: 8rpx;
}

// Identity Grid
.identity-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24rpx;
  width: 100%;

  .identity-item {
    padding: 32rpx;
    background: #f3f3f8;
    border-radius: 32rpx;
    border: 4rpx solid transparent;
    transition: all 0.2s ease;
    display: flex;
    flex-direction: column;
    gap: 8rpx;
    min-height: 200rpx;
    box-sizing: border-box;

    &.active {
      border-color: #0058bc;
      background: rgba(0, 88, 188, 0.05);
    }


    .identity-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 8rpx;

      .identity-icon-wrapper {
        width: 80rpx;
        height: 80rpx;
        border-radius: 50%;
        background: #e5e7eb;
        display: flex;
        align-items: center;
        justify-content: center;

        &.active {
          background: #0058bc;
        }

        &.custom.active {
          background: #0058bc;
        }

        .identity-icon {
          font-size: 44rpx;
          color: #717786;

          &.active {
            color: #ffffff;
            font-variation-settings: 'FILL' 1;
          }
        }
      }
    }

    .identity-name {
      font-size: 28rpx;
      font-weight: 700;
      color: #1a1c1f;
      line-height: 1.3;
    }

    .identity-age {
      font-size: 24rpx;
      color: #414755;
      line-height: 1.3;
    }

    .check-icon {
      color: #0058bc;
      font-size: 36rpx;
      font-variation-settings: 'FILL' 1;
    }

    .custom-badge {
      font-size: 20rpx;
      font-weight: 600;
      color: #0058bc;
      background: rgba(0, 88, 188, 0.1);
      padding: 4rpx 12rpx;
      border-radius: 9999px;
      align-self: flex-start;
      margin-top: 4rpx;
    }
  }
}

// Financial Input
.financial-input-group {
  display: flex;
  align-items: center;
  padding: 32rpx 40rpx;
  gap: 16rpx;

  .currency-symbol {
    font-size: 36rpx;
    font-weight: 600;
    color: #1a1c1f;
  }

  .financial-input {
    flex: 1;
    font-size: 32rpx;
    color: #1a1c1f;
    background: transparent;
    border: none;
  }
}

.financial-hint {
  margin-top: 16rpx;
  font-size: 24rpx;
  color: #0058bc;
  padding-left: 8rpx;
}

// Location Grid
.location-grid {
  display: flex;
  flex-direction: column;
  gap: 20rpx;

  .region-picker {
    width: 100%;
  }
}

// Privacy List
.privacy-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;

  .privacy-item {
    padding: 32rpx;
    background: #ffffff;
    border-radius: 64rpx;
    display: flex;
    align-items: center;
    gap: 24rpx;
    border: 3rpx solid transparent;
    transition: all 0.2s;

    &.active {
      border-color: #0058bc;
      background: rgba(0, 88, 188, 0.05);
    }

    .privacy-icon-wrapper {
      width: 64rpx;
      height: 64rpx;
      background: rgba(0, 88, 188, 0.1);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;

      .material-icon {
        color: #0058bc;
        font-size: 36rpx;
      }
    }

    .privacy-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4rpx;

      .privacy-title {
        font-size: 28rpx;
        font-weight: 600;
        color: #1a1c1f;
      }

      .privacy-desc {
        font-size: 24rpx;
        color: #717786;
      }
    }

    .check-icon {
      color: #0058bc;
      font-size: 40rpx;
    }
  }
}

// Relation List
.relation-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;

  .relation-item {
    padding: 32rpx;
    background: #ffffff;
    border-radius: 64rpx;

    .relation-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16rpx;

      .relation-name {
        font-size: 30rpx;
        font-weight: 600;
        color: #1a1c1f;
      }

      .relation-type {
        font-size: 24rpx;
        color: #717786;
        background: rgba(113, 119, 134, 0.1);
        padding: 8rpx 16rpx;
        border-radius: 32rpx;
      }
    }

    .relation-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .relation-intimacy {
        font-size: 24rpx;
        color: #717786;
      }

      .delete-relation {
        font-size: 24rpx;
        color: #ba1a1a;
      }
    }
  }
}

.empty-hint {
  padding: 64rpx 32rpx;
  text-align: center;

  .empty-text {
    font-size: 26rpx;
    color: #717786;
  }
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

    &.cancel {
      background: #e2e2e7;
      color: #1a1c1f;
    }

    &.confirm {
      background: linear-gradient(135deg, #0058bc 0%, #0070eb 100%);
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
    color: #1a1c1f;
    margin-bottom: 12rpx;
    font-weight: 500;
  }
}

// Intimacy Selector
.intimacy-selector {
  display: flex;
  gap: 16rpx;

  .intimacy-item {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20rpx 0;
    background: rgba(226, 226, 231, 0.4);
    border-radius: 32rpx;
    transition: all 0.2s;

    &.active {
      background: rgba(0, 88, 188, 0.1);
    }

    .star-icon {
      font-size: 40rpx;
      color: #717786;

      .active & {
        color: #0058bc;
        font-variation-settings: 'FILL' 1;
      }
    }
  }
}

// Bottom Bar
.bottom-bar {
  position: sticky;
  bottom: 0;
  left: 0;
  right: 0;
  background: #f9f9fe;
  padding: 24rpx 48rpx 48rpx;
  border-top: 2rpx solid #f3f3f8;

  .reward-tip {
    display: flex;
    align-items: center;
    gap: 12rpx;
    margin-bottom: 16rpx;
    padding: 20rpx 32rpx;
    background: rgba(0, 88, 188, 0.1);
    border-radius: 32rpx;

    .material-icon {
      font-size: 32rpx;
      color: #0058bc;
    }

    .reward-text {
      font-size: 24rpx;
      color: #0058bc;
    }
  }

  .save-btn {
    width: 100%;
    background: linear-gradient(135deg, #0058bc 0%, #0070eb 100%);
    color: #fff;
    border: none;
    border-radius: 64rpx;
    padding: 28rpx 0;
    font-size: 32rpx;
    font-weight: 600;
    box-shadow: 0 12rpx 48rpx rgba(0, 88, 188, 0.25);
    transition: all 0.2s;

    &:active {
      transform: scale(0.95);
    }

    &::after {
      border: none;
    }
  }
}

// Bottom Padding
.bottom-padding {
  height: 192rpx;
}
</style>
