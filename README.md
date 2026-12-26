# AI 后厨 · 零基础 AI 开发速成手册（生产工程版）

可维护、零外链 CDN 依赖、可直接部署上线的引流产品工程。

## 快速命令
```bash
npm install        # 安装依赖
npm run validate   # 校验 8 话课程 / 8 步主线 / 16 张翻车图鉴 / 12 条急诊数据
npm run dev        # 本地开发预览
npm run build      # 校验 + 构建 dist/ 静态成品
```

## 上线前只需改 1 个文件：`src/config/site.js`
- `leadHook.ctaUrl` / `leadHook.products[].url`：填入 **Snaplit 灵拍社** / **Visgo 设计台** 或其他主产品的正式网址。未填时界面会自动隐藏外链按钮，不会露出开发占位提示。
- `analyticsEndpoint`：填入你的匿名统计接口（Plausible / Umami / 自建 Webhook）；留空时默认只保存在本机「段位弹窗 → 本机交互计数」。
- `artReady`：已内置 `hero` 及 `day0`–`day7` **全套 9 张** 统一皮克斯绘本风 WebP 插画（位于 `public/art/`）。

## 免费部署上线
项目使用 `base: './'` + **Hash 路由（`#/`）**，构建出的 `dist/` 文件夹可直接拖到 **Cloudflare Pages / Netlify / Vercel / GitHub Pages** 零配置上线，刷新任意子页面都不会 404。
