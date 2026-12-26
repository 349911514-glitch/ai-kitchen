/**
 * 品牌与引流配置文件（发布前只需改这一处，无需碰业务代码）
 */
export const SITE = {
  brandName: 'AI 后厨',
  tagline: '7 天从洗碗工到主厨 · 零基础 AI 开发速成手册',
  posterFooter: 'ai-kitchen · 零基础也能做出你的第一个小工具',
  // 全套 9 张皮克斯绘本插画（已全部就绪）
  artReady: {
    hero: './art/hero.webp',
    day0: './art/day0.webp',
    day1: './art/day1.webp',
    day2: './art/day2.webp',
    day3: './art/day3.webp',
    day4: './art/day4.webp',
    day5: './art/day5.webp',
    day6: './art/day6.webp',
    day7: './art/day7.webp'
  },
  // 工具实操易变信息更新日期（方便读者知道是否新鲜）
  toolTipsUpdatedAt: '2026-12',
  // 匿名统计上报接口（留空则只保存在本地浏览器「本地数据看板」里；填 Plausible / Umami / 自建 Webhook 即可开启）
  analyticsEndpoint: '',
  // 引流钩子：填入真实网址后按钮自动显示；留空时界面不会露出“待填链接”等半成品提示
  leadHook: {
    enabled: true,
    badge: '主理人出品 · 延伸阅读',
    title: '做出了第一个小工具？来看看更多 AI 实用作品',
    desc: '这些工具也是用同样的 AI 协作思路一步步打磨出来的。欢迎把做好的午餐抽签器发给同事玩，有问题随时回来查「急诊室」。',
    ctaLabel: '体验主理人推荐工具',
    ctaUrl: '', // 填入你的主产品正式 URL 后按钮会自动出现
    products: [
      { icon: '📸', name: 'Snaplit 灵拍社', desc: 'AI 虚拟影棚与商拍工具', url: '' },
      { icon: '🎨', name: 'Visgo 设计台', desc: 'AI 电商视觉工作台', url: '' }
    ]
  }
};
