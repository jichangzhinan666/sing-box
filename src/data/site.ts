export const SITE = {
  name: 'sing-box 中文指南',
  /** 旧站名与栏目名，写进结构化数据，方便认出是同一个站 */
  alt: ['sing-box机场', 'sing-box 中文配置实验室'],
  sub: '独立学习站，非官方',
  spirit: '让每一条网络请求，都变得看得懂。',
  docs: 'https://sing-box.sagernet.org/zh-Hans/docs/',
  repo: 'https://github.com/SagerNet/sing-box',
  url: 'https://sing-box.blog',
  lang: 'zh-CN',
  email: 'wongkelvin1995@gmail.com',
  declaration: '本站是独立中文技术指南与服务资料网站，不代表 sing-box 官方项目；核心程序及官方客户端应通过其发行方获取，第三方服务由服务商独立运营。',
  affiliateNote: '部分链接可能产生佣金，自营与合作关系见各服务卡片。sing-box 本体与第三方订阅相互独立。',
} as const;

export const NAV = [
  { path: '/guide/start/', label: '开始使用' },
  { path: '/download/', label: '下载中心' },
  { path: '/config/', label: '配置实验室' },
  { path: '/guide/', label: '知识百科' },
  { path: '/updates/', label: '版本记录' },
  { path: '/providers/', label: '兼容机场' },
] as const;

export const AUTHOR = {
  name: '凯文',
  path: '/author/kevin/',
  bio: '网络爱好者，在本站担任作者与编辑，整理 sing-box 的版本变化、配置字段和订阅兼容资料。',
} as const;

/** 专题树：文章页左侧导航 */
export const TREES: Record<string, { title: string; paths: string[] }> = {
  windows: { title: 'Windows 指南', paths: ['/windows/', '/windows/gui/', '/windows/cli/', '/windows/tun/'] },
  platform: { title: '下载与安装', paths: ['/download/', '/clients/', '/windows/', '/platforms/macos/', '/platforms/linux/', '/platforms/android/', '/platforms/ios/'] },
  config: { title: '配置实验室', paths: ['/config/', '/config/structure/', '/config/inbounds/', '/config/outbounds/', '/config/route/', '/config/dns/', '/config/tun/', '/config/rule-set/', '/config/endpoints/', '/config/log/', '/config/experimental/', '/config/advanced/', '/protocols/', '/config/templates/', '/tools/config-check/'] },
  subscription: { title: '订阅与格式', paths: ['/subscription/', '/subscription/format-compare/', '/providers/', '/providers/speed-tests/'] },
  troubleshooting: { title: '故障排查', paths: ['/troubleshooting/', '/troubleshooting/invalid-config/', '/troubleshooting/start-failed/', '/troubleshooting/network/', '/troubleshooting/dns/'] },
  guide: { title: '知识百科', paths: ['/guide/', '/guide/start/', '/guide/compare/', '/guide/stable-or-beta/', '/download/', '/clients/', '/config/structure/', '/subscription/'] },
};
TREES.protocol = TREES.config!;

export const PLATFORM_LABEL: Record<string, string> = { windows: 'Windows', macos: 'macOS', linux: 'Linux', android: 'Android', ios: 'iOS', tvos: 'tvOS' };
export const VERIFY_LABEL: Record<string, string> = { 'source-checked': '已对照官方文档', 'core-checked': '核心已校验', 'hands-on': '实机操作过' };
/** 用北京时间显示日期 */
export const day = (d: Date | string) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai' }).format(typeof d === 'string' ? new Date(d) : d);
