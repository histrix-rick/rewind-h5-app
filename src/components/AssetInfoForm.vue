<template>
  <view class="asset-info-form" v-if="visible">
    <view class="mask" @click="handleCancel"></view>
    <view class="form-content">
      <!-- 标题 -->
      <view class="form-header">
        <text class="form-title">完善资产信息</text>
        <text class="form-subtitle">请补充房产位置信息，以便AI进行更精准的价格估算</text>
      </view>

      <!-- 表单内容 -->
      <view class="form-body">
        <!-- 资产类型（只读） -->
        <view class="form-item">
          <text class="label">资产类型</text>
          <view class="value-readonly">
            <text>{{ getAssetTypeName(suggestedAsset?.assetType) }}</text>
          </view>
        </view>

        <!-- 资产名称（可编辑） -->
        <view class="form-item">
          <text class="label">资产名称</text>
          <input
            class="input"
            v-model="form.assetName"
            placeholder="请输入资产名称"
          />
        </view>

        <!-- 省份选择 -->
        <view class="form-item">
          <text class="label required">省份</text>
          <picker mode="selector" :range="provinces" @change="onProvinceChange">
            <view class="picker">
              <text v-if="form.province">{{ form.province }}</text>
              <text v-else class="placeholder">请选择省份</text>
              <uni-icons type="bottom" size="14" color="#999"></uni-icons>
            </view>
          </picker>
        </view>

        <!-- 城市选择 -->
        <view class="form-item">
          <text class="label required">城市</text>
          <picker
            mode="selector"
            :range="cities"
            :disabled="!form.province"
            @change="onCityChange"
          >
            <view :class="['picker', !form.province ? 'disabled' : '']">
              <text v-if="form.city">{{ form.city }}</text>
              <text v-else class="placeholder">请先选择省份</text>
              <uni-icons type="bottom" size="14" color="#999"></uni-icons>
            </view>
          </picker>
        </view>

        <!-- 区县选择（可选） -->
        <view class="form-item">
          <text class="label">区县</text>
          <picker
            mode="selector"
            :range="districts"
            :disabled="!form.city"
            @change="onDistrictChange"
          >
            <view :class="['picker', !form.city ? 'disabled' : '']">
              <text v-if="form.district">{{ form.district }}</text>
              <text v-else class="placeholder">请先选择城市（可选）</text>
              <uni-icons type="bottom" size="14" color="#999"></uni-icons>
            </view>
          </picker>
        </view>

        <!-- 详细地址（可选） -->
        <view class="form-item">
          <text class="label">详细地址</text>
          <input
            class="input"
            v-model="form.address"
            placeholder="请输入详细地址（可选）"
          />
        </view>

        <!-- 年份选择 -->
        <view class="form-item">
          <text class="label required">年份</text>
          <picker mode="selector" :range="years" @change="onYearChange">
            <view class="picker">
              <text v-if="form.year">{{ form.year }}年</text>
              <text v-else class="placeholder">请选择年份</text>
              <uni-icons type="bottom" size="14" color="#999"></uni-icons>
            </view>
          </picker>
        </view>

        <!-- 价格估算结果 -->
        <view v-if="priceEstimate" class="estimate-result">
          <view class="estimate-header">
            <uni-icons type="info" size="16" color="#667eea"></uni-icons>
            <text class="estimate-title">AI 价格估算</text>
          </view>
          <view class="estimate-body">
            <view class="estimate-row">
              <text class="estimate-label">平均房价</text>
              <text class="estimate-value">{{ formatAmount(priceEstimate.averagePricePerSqm) }}/㎡</text>
            </view>
            <view class="estimate-row">
              <text class="estimate-label">预估面积</text>
              <text class="estimate-value">{{ priceEstimate.estimatedArea }}㎡</text>
            </view>
            <view class="estimate-row">
              <text class="estimate-label">预估套数</text>
              <text class="estimate-value">{{ priceEstimate.estimatedUnitCount }}套</text>
            </view>
            <view v-if="priceEstimate.locationDescription" class="estimate-row">
              <text class="estimate-label">位置</text>
              <text class="estimate-value">{{ priceEstimate.locationDescription }}</text>
            </view>
            <view class="estimate-source">
              <text>数据来源：{{ priceEstimate.dataSource }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 按钮 -->
      <view class="form-footer">
        <button
          class="btn btn-estimate"
          :disabled="!canEstimate || loading"
          @click="handleEstimate"
        >
          {{ loading ? '估算中...' : '估算价格' }}
        </button>
        <view class="btn-group">
          <button class="btn btn-cancel" @click="handleCancel">稍后完善</button>
          <button
            class="btn btn-confirm"
            :disabled="!priceEstimate || !form.assetName"
            @click="handleConfirm"
          >
            保存资产
          </button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import type { SuggestedAsset, PropertyPriceEstimateResponse } from '@/types';
import { estimatePropertyPrice } from '@/api/asset';

interface Props {
  visible: boolean;
  dreamId: string;
  nodeId: string;
  suggestedAsset?: SuggestedAsset;
  nodeDate?: string;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  confirm: [data: any];
  cancel: [];
  complete: [];
}>();

const loading = ref(false);
const priceEstimate = ref<PropertyPriceEstimateResponse | null>(null);

// 表单数据
const form = ref({
  assetName: '',
  province: '',
  city: '',
  district: '',
  address: '',
  year: ''
});

// 省份数据（简化版）
const provinces = ref([
  '北京市', '天津市', '河北省', '山西省', '内蒙古自治区',
  '辽宁省', '吉林省', '黑龙江省', '上海市', '江苏省',
  '浙江省', '安徽省', '福建省', '江西省', '山东省',
  '河南省', '湖北省', '湖南省', '广东省', '广西壮族自治区',
  '海南省', '重庆市', '四川省', '贵州省', '云南省',
  '西藏自治区', '陕西省', '甘肃省', '青海省', '宁夏回族自治区',
  '新疆维吾尔自治区'
]);

// 城市数据（简化版）
const cityData: Record<string, string[]> = {
  '北京市': ['北京市'],
  '上海市': ['上海市'],
  '广东省': ['广州市', '深圳市', '珠海市', '佛山市', '东莞市', '中山市'],
  '浙江省': ['杭州市', '宁波市', '温州市', '绍兴市', '嘉兴市'],
  '江苏省': ['南京市', '苏州市', '无锡市', '常州市', '南通市'],
  '四川省': ['成都市', '绵阳市', '德阳市', '乐山市', '宜宾市'],
  '湖北省': ['武汉市', '宜昌市', '襄阳市', '荆州市', '黄石市'],
  '湖南省': ['长沙市', '株洲市', '湘潭市', '衡阳市', '岳阳市'],
  '山东省': ['济南市', '青岛市', '烟台市', '潍坊市', '临沂市'],
  '河南省': ['郑州市', '洛阳市', '开封市', '新乡市', '安阳市'],
  '河北省': ['石家庄市', '唐山市', '保定市', '邯郸市', '秦皇岛市'],
  '福建省': ['福州市', '厦门市', '泉州市', '漳州市', '莆田市'],
  '陕西省': ['西安市', '咸阳市', '宝鸡市', '渭南市', '汉中市'],
  '重庆市': ['重庆市'],
  '天津市': ['天津市'],
  '辽宁省': ['沈阳市', '大连市', '鞍山市', '抚顺市', '本溪市'],
  '吉林省': ['长春市', '吉林市', '四平市', '通化市', '白山市'],
  '黑龙江省': ['哈尔滨市', '齐齐哈尔市', '牡丹江市', '佳木斯市', '大庆市'],
  '安徽省': ['合肥市', '芜湖市', '蚌埠市', '淮南市', '马鞍山市'],
  '江西省': ['南昌市', '景德镇市', '萍乡市', '九江市', '新余市'],
  '山西省': ['太原市', '大同市', '阳泉市', '长治市', '晋城市'],
  '甘肃省': ['兰州市', '嘉峪关市', '金昌市', '白银市', '天水市'],
  '贵州省': ['贵阳市', '六盘水市', '遵义市', '安顺市', '毕节市'],
  '云南省': ['昆明市', '曲靖市', '玉溪市', '保山市', '昭通市'],
  '海南省': ['海口市', '三亚市', '三沙市', '儋州市'],
  '青海省': ['西宁市', '海东市'],
  '广西壮族自治区': ['南宁市', '柳州市', '桂林市', '梧州市', '北海市'],
  '内蒙古自治区': ['呼和浩特市', '包头市', '乌海市', '赤峰市', '通辽市'],
  '西藏自治区': ['拉萨市', '日喀则市', '昌都市', '林芝市', '山南市'],
  '宁夏回族自治区': ['银川市', '石嘴山市', '吴忠市', '固原市', '中卫市'],
  '新疆维吾尔自治区': ['乌鲁木齐市', '克拉玛依市', '吐鲁番市', '哈密市', '昌吉市']
};

// 区县数据（简化版）
const districtData: Record<string, string[]> = {
  '北京市': ['东城区', '西城区', '朝阳区', '海淀区', '丰台区', '石景山区', '通州区', '顺义区', '房山区', '大兴区', '昌平区', '平谷区', '怀柔区', '密云区', '延庆区', '门头沟区'],
  '上海市': ['黄浦区', '徐汇区', '长宁区', '静安区', '普陀区', '虹口区', '杨浦区', '闵行区', '宝山区', '嘉定区', '浦东新区', '金山区', '松江区', '青浦区', '奉贤区', '崇明区'],
  '广州市': ['天河区', '越秀区', '海珠区', '荔湾区', '白云区', '番禺区', '黄埔区', '花都区', '南沙区', '从化区', '增城区'],
  '深圳市': ['福田区', '罗湖区', '南山区', '宝安区', '龙岗区', '盐田区', '龙华区', '坪山区', '光明区'],
  '杭州市': ['上城区', '下城区', '江干区', '拱墅区', '西湖区', '滨江区', '萧山区', '余杭区', '富阳区', '临安区', '桐庐县', '淳安县', '建德市'],
  '南京市': ['玄武区', '秦淮区', '建邺区', '鼓楼区', '浦口区', '栖霞区', '雨花台区', '江宁区', '六合区', '溧水区', '高淳区'],
  '成都市': ['锦江区', '青羊区', '金牛区', '武侯区', '成华区', '龙泉驿区', '青白江区', '新都区', '温江区', '双流区', '郫都区', '新津区', '金堂县', '大邑县', '蒲江县', '都江堰市', '彭州市', '邛崃市', '崇州市', '简阳市'],
  '武汉市': ['江岸区', '江汉区', '硚口区', '汉阳区', '武昌区', '青山区', '洪山区', '东西湖区', '汉南区', '蔡甸区', '江夏区', '黄陂区', '新洲区'],
  '长沙市': ['芙蓉区', '天心区', '岳麓区', '开福区', '雨花区', '望城区', '长沙县', '浏阳市', '宁乡市'],
  '重庆市': ['万州区', '涪陵区', '渝中区', '大渡口区', '江北区', '沙坪坝区', '九龙坡区', '南岸区', '北碚区', '綦江区', '大足区', '渝北区', '巴南区', '黔江区', '长寿区', '江津区', '合川区', '永川区', '南川区', '璧山区', '铜梁区', '潼南区', '荣昌区', '开州区', '梁平区', '武隆区']
};

// 年份列表
const years = ref<string[]>([]);

// 当前城市列表
const cities = computed(() => {
  if (!form.value.province) return [];
  return cityData[form.value.province] || [];
});

// 当前区县列表
const districts = computed(() => {
  if (!form.value.city) return [];
  return districtData[form.value.city] || [];
});

// 是否可以估算
const canEstimate = computed(() => {
  return form.value.province && form.value.city && form.value.year && props.suggestedAsset;
});

// 初始化年份列表
const initYears = () => {
  const currentYear = new Date().getFullYear();
  const result: string[] = [];
  for (let y = currentYear; y >= 1980; y--) {
    result.push(String(y));
  }
  years.value = result;
};

// 获取资产类型名称
const getAssetTypeName = (type?: string) => {
  const names: Record<string, string> = {
    REALTY: '房产',
    STOCK: '股票',
    CASH: '现金',
    VEHICLE: '车辆',
    GOLD: '黄金',
    BITCOIN: '比特币',
    OTHER: '其他'
  };
  return names[type || 'OTHER'] || type;
};

// 格式化金额
const formatAmount = (amount: number) => {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY'
  }).format(amount);
};

// 选择省份
const onProvinceChange = (e: any) => {
  const index = e.detail.value;
  form.value.province = provinces.value[index];
  form.value.city = '';
  form.value.district = '';
  priceEstimate.value = null;
};

// 选择城市
const onCityChange = (e: any) => {
  const index = e.detail.value;
  form.value.city = cities.value[index];
  form.value.district = '';
  priceEstimate.value = null;
};

// 选择区县
const onDistrictChange = (e: any) => {
  const index = e.detail.value;
  form.value.district = districts.value[index];
  priceEstimate.value = null;
};

// 选择年份
const onYearChange = (e: any) => {
  const index = e.detail.value;
  form.value.year = years.value[index];
  priceEstimate.value = null;
};

// 估算价格
const handleEstimate = async () => {
  if (!canEstimate.value || !props.suggestedAsset) return;

  loading.value = true;
  try {
    const res = await estimatePropertyPrice({
      province: form.value.province,
      city: form.value.city,
      district: form.value.district || undefined,
      year: form.value.year,
      totalBudget: props.suggestedAsset.estimatedValue
    });

    if (res.code === 200) {
      priceEstimate.value = res.data;
      uni.showToast({
        title: '估算完成',
        icon: 'success'
      });
    }
  } catch (error) {
    uni.showToast({
      title: '估算失败',
      icon: 'none'
    });
  } finally {
    loading.value = false;
  }
};

// 确认保存
const handleConfirm = () => {
  if (!priceEstimate.value || !form.value.assetName) return;

  const assetData = {
    assetType: props.suggestedAsset?.assetType || 'REALTY',
    assetName: form.value.assetName,
    assetValue: props.suggestedAsset?.estimatedValue || 0,
    quantity: 1,
    locationProvince: form.value.province,
    locationCity: form.value.city,
    locationDistrict: form.value.district || undefined,
    locationAddress: form.value.address || undefined,
    metadata: {
      priceEstimate: priceEstimate.value,
      year: form.value.year
    }
  };

  emit('confirm', assetData);
  reset();
};

// 取消
const handleCancel = () => {
  emit('cancel');
  reset();
};

// 重置
const reset = () => {
  form.value = {
    assetName: '',
    province: '',
    city: '',
    district: '',
    address: '',
    year: ''
  };
  priceEstimate.value = null;
  loading.value = false;
};

// 监听visible变化
watch(
  () => props.visible,
  (val) => {
    if (val) {
      initYears();
      if (props.suggestedAsset) {
        form.value.assetName = props.suggestedAsset.assetName;
      }
      if (props.nodeDate) {
        const year = props.nodeDate.substring(0, 4);
        if (years.value.includes(year)) {
          form.value.year = year;
        }
      }
    }
  }
);
</script>

<style scoped lang="scss">
.asset-info-form {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 999;
  display: flex;
  align-items: flex-end;

  .mask {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
  }

  .form-content {
    position: relative;
    background: #fff;
    border-radius: 20px 20px 0 0;
    width: 100%;
    max-height: 85vh;
    overflow-y: auto;

    .form-header {
      padding: 20px 20px 0;
      text-align: center;

      .form-title {
        font-size: 18px;
        font-weight: 600;
        color: #333;
        display: block;
      }

      .form-subtitle {
        font-size: 13px;
        color: #999;
        display: block;
        margin-top: 6px;
      }
    }

    .form-body {
      padding: 20px;

      .form-item {
        margin-bottom: 16px;

        .label {
          display: block;
          font-size: 14px;
          color: #333;
          margin-bottom: 8px;

          &.required::before {
            content: '*';
            color: #fa5151;
            margin-right: 4px;
          }
        }

        .value-readonly {
          background: #f5f5f5;
          border-radius: 8px;
          padding: 12px 16px;
          font-size: 14px;
          color: #666;
        }

        .input {
          width: 100%;
          height: 44px;
          background: #f8f9fa;
          border-radius: 8px;
          padding: 0 16px;
          font-size: 14px;
          color: #333;
        }

        .picker {
          display: flex;
          justify-content: space-between;
          align-items: center;
          height: 44px;
          background: #f8f9fa;
          border-radius: 8px;
          padding: 0 16px;

          &.disabled {
            opacity: 0.5;
          }

          text {
            font-size: 14px;
            color: #333;

            &.placeholder {
              color: #999;
            }
          }
        }
      }

      .estimate-result {
        margin-top: 20px;
        padding: 16px;
        background: linear-gradient(135deg, #667eea10 0%, #764ba210 100%);
        border-radius: 12px;
        border: 1px solid #667eea20;

        .estimate-header {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 12px;

          .estimate-title {
            font-size: 14px;
            font-weight: 500;
            color: #333;
          }
        }

        .estimate-body {
          .estimate-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 6px 0;

            .estimate-label {
              font-size: 13px;
              color: #666;
            }

            .estimate-value {
              font-size: 14px;
              font-weight: 500;
              color: #667eea;
            }
          }

          .estimate-source {
            margin-top: 12px;
            padding-top: 12px;
            border-top: 1px dashed #667eea20;
            font-size: 12px;
            color: #999;
          }
        }
      }
    }

    .form-footer {
      padding: 16px 20px 30px;
      background: #fff;
      border-top: 1px solid #f0f0f0;

      .btn-estimate {
        width: 100%;
        height: 44px;
        border: none;
        border-radius: 22px;
        font-size: 15px;
        font-weight: 500;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: #fff;
        margin-bottom: 12px;

        &:disabled {
          opacity: 0.5;
        }
      }

      .btn-group {
        display: flex;
        gap: 12px;

        .btn {
          flex: 1;
          height: 44px;
          border: none;
          border-radius: 22px;
          font-size: 15px;
          font-weight: 500;

          &.btn-cancel {
            background: #f5f5f5;
            color: #666;
          }

          &.btn-confirm {
            background: #07c160;
            color: #fff;

            &:disabled {
              opacity: 0.5;
            }
          }
        }
      }
    }
  }
}
</style>
