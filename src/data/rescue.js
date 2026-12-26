/**
 * 报错急诊速查表：新手跑 Antigravity / Codex 最常卡死的 12 个症状
 */
export const RESCUE = [
  {
    id: 'blank',
    tag: '界面',
    symptom: '页面打开一片空白（白屏）',
    keywords: '白屏 空白 打不开 页面没东西 blank white screen',
    cause: '通常是代码里有语法错，或某个文件/路径引用错了，浏览器一碰到就停摆。',
    prompt: '我的网页打开是一片空白。请不要急着改代码，先检查浏览器控制台报错和刚才改动的文件，用大白话告诉我白屏原因和准备怎么修，我确认后再动手。'
  },
  {
    id: 'cmd-not-found',
    tag: '环境',
    symptom: '提示 command not found（找不到 npm / node / git）',
    keywords: 'command not found npm node python git 不是内部或外部命令',
    cause: '电脑还没装对应工具，或者装完没重启终端/编辑器，系统认不到它。',
    prompt: '终端报错「command not found」。请用大白话告诉我缺的是什么工具，以及在我当前系统（Windows / Mac）上最简单、安全的安装方法，一步一步教我操作。'
  },
  {
    id: 'port-busy',
    tag: '环境',
    symptom: '提示端口被占用（EADDRINUSE / port already in use）',
    keywords: 'EADDRINUSE port already in use 端口占用 localhost',
    cause: '上一次开的服务还在后台占着这个门牌号，新服务进不去。',
    prompt: '启动本地预览时报错端口被占用（EADDRINUSE）。请直接帮我换一个空闲端口启动，或者告诉我怎么安全关掉占用的旧进程，不要乱删项目文件。'
  },
  {
    id: 'css-stale',
    tag: '界面',
    symptom: '明明改了颜色/字号，刷新还是老样子',
    keywords: '没变化 没生效 缓存 cache refresh 样式',
    cause: '浏览器记住了旧版本缓存，或者改错文件/预览的不是同一个文件夹。',
    prompt: '我让你改了界面样式，但刷新浏览器还是老样子。请先确认你改的是不是我当前正在打开的那个文件和目录，再帮我检查有没有缓存或样式被其他规则覆盖。'
  },
  {
    id: 'mobile-broken',
    tag: '界面',
    symptom: '电脑好看，手机打开字全挤爆 / 横向乱滑',
    keywords: '手机 适配 溢出 横向滚动 排版乱 375px responsive',
    cause: '写死了固定宽度（如 800px），小屏幕装不下就撑爆了。',
    prompt: '这个页面在手机宽度（375px）下排版乱了、出现横向滚动条。请排查哪些元素写死了宽度或没换行，只修响应式布局，不要改动电脑端外观和已有功能。'
  },
  {
    id: 'git-broke',
    tag: '存档',
    symptom: '改崩了 / Git 报错冲突，不敢乱按',
    keywords: 'git conflict merge 冲突 改坏 回滚 revert 撤销',
    cause: '多处改动撞车或当前版本改乱了，别慌，Git 能安全查状态和退回。',
    prompt: '项目现在改坏了（或出现了 Git 冲突）。先不要执行任何删除或强制覆盖操作！请用大白话告诉我目前哪些文件变了、最近一个正常存档是哪条，等我确认后再回退。'
  },
  {
    id: 'api-401',
    tag: '安全',
    symptom: '报 401 Unauthorized / Invalid API Key',
    keywords: '401 unauthorized invalid api key 密钥 鉴权 token expired',
    cause: '密钥填错、过期、没读到 .env 环境变量，或重启服务后才会加载新密钥。',
    prompt: '调用接口报错 401 / API Key 无效。请帮我检查代码里读取环境变量的名字和 .env 文件里的键名是否一致（不要把真实密钥打印出来），并提醒我是否需要重启本地服务。'
  },
  {
    id: 'cors',
    tag: '接口',
    symptom: '报错提到 CORS policy（跨域被拦截）',
    keywords: 'cors 跨域 blocked by access-control-allow-origin',
    cause: '浏览器保安不让你的网页直接偷摸请求另一个域名的接口，通常需要后端或代理中转。',
    prompt: '浏览器控制台报 CORS 跨域错误。请用大白话解释是哪两个地址之间被拦住了，并给我最简单、安全的解决办法（优先开发代理或无跨域方案），先别急着大改架构。'
  },
  {
    id: 'broken-img',
    tag: '界面',
    symptom: '本地能看到图片，一上线全变成裂图',
    keywords: '图片裂开 404 image broken 路径 path 静态资源',
    cause: '图片路径写成了绝对路径 `/img.png`、大小写不一致，或没放进 `public/` 文件夹。',
    prompt: '项目上线后图片加载不出来（裂图 / 404）。请检查图片文件是否在 public 静态目录、文件名大小写是否完全一致、引用路径是否兼容相对路径，并一次性列出问题。'
  },
  {
    id: 'npm-fail',
    tag: '环境',
    symptom: '装依赖时满屏红字（ERESOLVE / peer dep）',
    keywords: 'npm install error ERESOLVE peer dependency 网络超时 timeout',
    cause: '两个依赖版本打架，或者网络连不上包仓库。',
    prompt: '运行安装依赖时报错了（报错信息如下）。请先告诉我到底是版本冲突还是网络问题，优先给出不强行升级一大堆包的最稳解决命令，先别动业务代码。'
  },
  {
    id: 'ai-loop',
    tag: '协作',
    symptom: '阿 Gent 同一 Bug 连改 3 次还在鬼打墙',
    keywords: '死循环 鬼打墙 越改越乱 失忆 复读 3次',
    cause: '长对话被一堆失败尝试“污染”了，它越看越晕。',
    prompt: '（新开一个干净对话再贴这段）我们先停下来重新对齐：我的目标是【写一句话】；刚才连续失败的原因是【贴最后一次报错】；请只查这一处根本原因给我看方案，不要顺手重构其他文件。'
  },
  {
    id: 'deploy-404',
    tag: '上线',
    symptom: '部署上线后点子页面刷新出现 404',
    keywords: '404 deploy 部署 刷新 not found SPA 路由',
    cause: '托管平台把 `/day/3` 当成真文件夹去找，没找到就报 404。',
    prompt: '网站部署上线后首页正常，但刷新子页面或直链打开就 404。请检查路由方式是否可以改用 Hash 路由（#/），或帮我补上对应托管平台（Vercel/Netlify/Cloudflare Pages）的回退配置。'
  }
];
