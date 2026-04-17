<template>
  <view class="image-cropper-mask" v-if="visible" @click="handleMaskClick">
    <view class="image-cropper-container" @click.stop>
      <view class="cropper-header">
        <text class="cancel-btn" @click="handleCancel">取消</text>
        <text class="cropper-title">裁剪图片</text>
        <text class="confirm-btn" @click="handleConfirm">确定</text>
      </view>
      <view class="cropper-content">
        <canvas
          class="cropper-canvas"
          canvas-id="imageCropper"
          id="imageCropper"
          @touchstart="onTouchStart"
          @touchmove="onTouchMove"
          @touchend="onTouchEnd"
        ></canvas>
        <view class="crop-box">
          <view class="crop-frame"></view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue';

interface Props {
  visible: boolean;
  src: string;
}

interface Emits {
  (e: 'confirm', imgUrl: string): void;
  (e: 'cancel'): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const canvasContext = ref<any>(null);
const image = ref<HTMLImageElement | null>(null);
const scale = ref(1);
const translateX = ref(0);
const translateY = ref(0);
const lastTouch = ref({ x: 0, y: 0, distance: 0 });
const isDragging = ref(false);

const initCanvas = async () => {
  if (!props.visible || !props.src) return;

  await nextTick();

  // #ifdef H5
  const canvas = document.getElementById('imageCropper') as HTMLCanvasElement;
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // 设置canvas大小
  const container = canvas.parentElement;
  if (container) {
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
  }

  canvasContext.value = ctx;

  // 加载图片
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    image.value = img;
    resetImage();
    drawImage();
  };
  img.src = props.src;
  // #endif
};

const resetImage = () => {
  if (!image.value) return;

  const canvas = document.getElementById('imageCropper') as HTMLCanvasElement;
  if (!canvas) return;

  const imgWidth = image.value.width;
  const imgHeight = image.value.height;
  const canvasWidth = canvas.width;
  const canvasHeight = canvas.height;

  // 计算缩放比例，让图片填满裁剪框
  const cropSize = Math.min(canvasWidth, canvasHeight) * 0.8;
  const scaleX = cropSize / imgWidth;
  const scaleY = cropSize / imgHeight;
  scale.value = Math.max(scaleX, scaleY);

  // 居中显示
  translateX.value = (canvasWidth - imgWidth * scale.value) / 2;
  translateY.value = (canvasHeight - imgHeight * scale.value) / 2;
};

const drawImage = () => {
  if (!canvasContext.value || !image.value) return;

  const canvas = document.getElementById('imageCropper') as HTMLCanvasElement;
  if (!canvas) return;

  const ctx = canvasContext.value;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // 绘制图片
  ctx.save();
  ctx.translate(translateX.value, translateY.value);
  ctx.scale(scale.value, scale.value);
  ctx.drawImage(image.value, 0, 0);
  ctx.restore();
};

const getTouchDistance = (touch1: Touch, touch2: Touch) => {
  const dx = touch1.clientX - touch2.clientX;
  const dy = touch1.clientY - touch2.clientY;
  return Math.sqrt(dx * dx + dy * dy);
};

const onTouchStart = (e: TouchEvent) => {
  if (e.touches.length === 1) {
    isDragging.value = true;
    lastTouch.value.x = e.touches[0].clientX;
    lastTouch.value.y = e.touches[0].clientY;
  } else if (e.touches.length === 2) {
    isDragging.value = true;
    lastTouch.value.distance = getTouchDistance(e.touches[0], e.touches[1]);
  }
};

const onTouchMove = (e: TouchEvent) => {
  e.preventDefault();
  if (!isDragging.value) return;

  if (e.touches.length === 1) {
    const dx = e.touches[0].clientX - lastTouch.value.x;
    const dy = e.touches[0].clientY - lastTouch.value.y;
    translateX.value += dx;
    translateY.value += dy;
    lastTouch.value.x = e.touches[0].clientX;
    lastTouch.value.y = e.touches[0].clientY;
    drawImage();
  } else if (e.touches.length === 2) {
    const newDistance = getTouchDistance(e.touches[0], e.touches[1]);
    const scaleFactor = newDistance / lastTouch.value.distance;
    scale.value *= scaleFactor;
    scale.value = Math.max(0.5, Math.min(scale.value, 5));
    lastTouch.value.distance = newDistance;
    drawImage();
  }
};

const onTouchEnd = () => {
  isDragging.value = false;
};

const handleMaskClick = () => {
  // 点击遮罩层不关闭，让用户明确点击取消或确定
};

const handleCancel = () => {
  emit('cancel');
};

const handleConfirm = () => {
  // #ifdef H5
  const canvas = document.getElementById('imageCropper') as HTMLCanvasElement;
  if (!canvas || !image.value) {
    emit('cancel');
    return;
  }

  // 创建一个新的canvas用于裁剪
  const cropCanvas = document.createElement('canvas');
  const cropSize = 400; // 裁剪后图片大小
  cropCanvas.width = cropSize;
  cropCanvas.height = cropSize;
  const cropCtx = cropCanvas.getContext('2d');
  if (!cropCtx) {
    emit('cancel');
    return;
  }

  // 计算裁剪区域（中心正方形）
  const canvasWidth = canvas.width;
  const canvasHeight = canvas.height;
  const cropBoxSize = Math.min(canvasWidth, canvasHeight) * 0.8;
  const cropX = (canvasWidth - cropBoxSize) / 2;
  const cropY = (canvasHeight - cropBoxSize) / 2;

  // 从原canvas裁剪
  cropCtx.drawImage(
    canvas,
    cropX, cropY, cropBoxSize, cropBoxSize,
    0, 0, cropSize, cropSize
  );

  // 转换为base64
  const result = cropCanvas.toDataURL('image/jpeg', 0.9);
  emit('confirm', result);
  // #endif

  // #ifndef H5
  emit('cancel');
  // #endif
};

watch(() => props.visible, (val) => {
  if (val) {
    initCanvas();
  }
});
</script>

<style lang="scss" scoped>
.image-cropper-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.9);
  z-index: 9999;
  display: flex;
  flex-direction: column;
}

.image-cropper-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
}

.cropper-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32rpx;
  background: #000;
}

.cancel-btn,
.confirm-btn {
  color: #007AFF;
  font-size: 32rpx;
  padding: 16rpx;
}

.cropper-title {
  color: #fff;
  font-size: 32rpx;
  font-weight: 600;
}

.cropper-content {
  flex: 1;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.cropper-canvas {
  width: 100%;
  height: 100%;
}

.crop-box {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 80%;
  aspect-ratio: 1;
  pointer-events: none;
}

.crop-frame {
  width: 100%;
  height: 100%;
  border: 4rpx solid #fff;
  box-shadow: 0 0 0 9999rpx rgba(0, 0, 0, 0.7);
  border-radius: 16rpx;
}
</style>
