<script setup lang="ts">
import { onLaunch } from "@dcloudio/uni-app";
import { useUserStore } from '@/stores/user';

onLaunch(() => {
  console.log("App Launch");
  // 初始化用户状态
  const userStore = useUserStore();
  userStore.init();
});
</script>
<style>
/* 全局样式 - Digital Curator + Soft Minimalism */
page {
  background-color: #f9f9fe;
  font-family: -apple-system, BlinkMacSystemFont, 'Inter', 'SF Pro Display', 'Segoe UI', Roboto, sans-serif;
}

/* Material Icons 全局样式 */
.material-icons {
  font-family: 'Material Symbols Outlined';
  font-weight: normal;
  font-style: normal;
  font-size: 24px;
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
</style>
