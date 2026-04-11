# rewind-h5-app

白日梦想家 - App端

## 技术栈

- @dcloudio/uni-app: 3.0.0-4080420251103001
- vue: ^3.4.21
- pinia: ^2.1.7
- pinia-plugin-persistedstate: ^3.2.1
- vue-i18n: ^9.1.9
- vite: 5.2.8
- sass: ^1.98.0
- typescript: ^4.9.4

## 项目结构

```
rewind-h5-app/
  src/
    api/           # API接口
    components/    # 组件
    pages/         # 页面
    stores/        # Pinia状态管理
    types/         # TypeScript类型定义
    utils/         # 工具函数
  index.html
  package.json
  tsconfig.json
  vite.config.ts
  README.md
```

## 快速开始

```bash
# 安装依赖
npm install

# 启动 H5 开发
npm run dev:h5

# 启动微信小程序
npm run dev:mp-weixin

# 构建 H5
npm run build:h5

# 类型检查
npm run type-check
```

## 功能特性

- [x] 用户注册/登录
- [x] 实名认证
- [x] 开启白日梦（含完整上下文配置）
- [x] 梦境上下文配置（身份、学历、出生地、社会关系）
- [x] 知识验证挑战（支持所有学历水平）
- [x] 梦境列表（支持左滑删除/结束）
- [x] 梦境详情（完整信息展示）
- [x] 用户属性系统（财力、智力、体力、魅力、运气）
- [x] 图片上传（支持配置化存储）
- [x] 时间轴功能（只展示成功决策，按时间倒序）
- [x] AI现实判官（已接入豆包）
- [x] 用户关注/粉丝系统
- [x] 梦境打赏功能
- [x] 钱包系统（余额查询、交易记录）
- [x] 通知消息系统（点赞通知、评论通知、打赏通知、关注通知）
- [ ] 更多功能开发中...

---
**最后更新**: 2026-04-11
