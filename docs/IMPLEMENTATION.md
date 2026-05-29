# 实施说明（Implementation Plan）

本文档记录 PixLite v1 的架构与 API 决策，对应 brainstorm 计划中的 **方向 A**。

## 方向选择

- **选定**：A — 图片压缩 / 尺寸工具（PixLite）
- **未选**：B 账单分摊、C 封面裁剪（留作 v2+ 方向）

## v1 约束

| 约束 | 决策 |
|------|------|
| 登录 | 无 |
| 默认处理 | 本地（Canvas），不上传 |
| 分享链接 | v1 不做 |
| 移动端 | 响应式布局，触控可用 |
| 完成时间 | 上传 → 调参 → 下载，5 分钟内 |

## Monorepo 结构

```
apps/web   → Vue 3 + Vite
apps/api   → Bun.serve + Sharp
```

## API 列表

见 [README.md](./README.md#api-接口)。

## CI/CD

- **ci.yml**：`bun install` → API 单测 → Web 类型检查 → Web 构建
- **deploy.yml**：main 推送 → 构建 Web → GitHub Pages；可选 Render Webhook 部署 API

## 后续 v2 候选

- PWA 离线支持
- 英文界面
- 批量处理 / ZIP 下载
- 分享链接（B 方向账单分摊可另开仓库）
