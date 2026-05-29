# PixLite — 图片压缩与改尺寸

> 面向普通人的轻量图片工具：压缩、改尺寸、常用预设。**默认本地处理，图片不上传服务器。**

English: PixLite is a privacy-first image compressor and resizer built with Vue 3 and Bun. No login required.

## 在线演示

- 前端（GitHub Pages）：`https://8392.github.io/pixlite/`
- 后端 API（Render，可选）：配置 `VITE_API_URL` 后启用「服务端处理」

## v1 范围

| 功能 | 说明 |
|------|------|
| 图片压缩 | 质量滑块，JPEG / WebP / PNG |
| 改尺寸 | 证件照、小红书封面、朋友圈等预设 |
| 本地模式 | 默认，浏览器 Canvas 处理，零上传 |
| 服务端模式 | Bun + Sharp，适合大图 |
| 无登录 | v1 不做账号 |
| 无分享链接 | v2 再考虑 |

## 技术栈

- **前端**：Vue 3 + Vite + TypeScript
- **后端**：Bun + Sharp
- **CI/CD**：GitHub Actions → Pages + Render（可选）

## 本地开发

需要 [Bun](https://bun.sh) >= 1.0。

```bash
git clone https://github.com/8392/pixlite.git
cd pixlite
bun install

# 同时启动前端 + API
bun run dev

# 或分别启动
bun run dev:web   # http://localhost:5173
bun run dev:api   # http://localhost:3001
```

开发时前端通过 Vite 代理访问 `/api`，无需配置环境变量。

## API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/health` | 健康检查 |
| GET | `/api/presets` | 尺寸预设列表 |
| POST | `/api/compress` | 压缩（multipart: `file`, `quality`, `format`） |
| POST | `/api/resize` | 改尺寸（multipart: `file`, `width`, `height`, `quality`） |
| POST | `/api/info` | 读取图片元信息 |

## 部署

### 1. GitHub Pages（前端）

1. 仓库 Settings → Pages → Source 选 **GitHub Actions**
2. 推送 `main` 分支，`.github/workflows/deploy.yml` 自动构建部署
3. `base` 路径自动设为 `/仓库名/`

### 2. Render（后端，可选）

1. 连接 GitHub 仓库，使用根目录 [render.yaml](./render.yaml)
2. 部署完成后复制 API 地址
3. 在 GitHub 仓库 Secrets 添加：
   - `VITE_API_URL` = `https://your-api.onrender.com`
   - `RENDER_DEPLOY_HOOK` = Render 部署 Webhook（可选，用于联动部署）

### 3. Docker 本地运行 API

```bash
docker build -f apps/api/Dockerfile -t pixlite-api .
docker run -p 3001:3001 pixlite-api
```

## 项目结构

```
pixlite/
├── apps/
│   ├── web/          # Vue 3 前端
│   └── api/          # Bun API
├── .github/workflows/
│   ├── ci.yml        # PR / push 测试与构建
│   └── deploy.yml    # Pages + Render 部署
├── render.yaml
├── LICENSE           # MIT
└── README.md
```

## 隐私说明

- **本地模式**：图片仅在浏览器内处理，不会发送到任何服务器。
- **服务端模式**：用户主动切换后才会上传图片到 API；请勿在生产环境记录或持久化用户文件。

## License

MIT
