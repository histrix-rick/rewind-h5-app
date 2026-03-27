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
/* 全局样式 */
page {
  background-color: #fbf9f1;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}
</style>
