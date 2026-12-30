/** 官方发行索引。文件名与 SHA-256 来自 GitHub Releases 的 v1.14.12 资产列表，2026-12-29 核对。 */
export interface Download {
  platform: string;
  kind: '图形客户端' | '命令行核心';
  name: string;
  arch: string;
  channel: '稳定版' | '预发布版';
  source: string;
  sourceUrl: string;
  file: string | null;
  sha256?: string;
  note: string;
}

const REL = 'https://github.com/SagerNet/sing-box/releases/tag/v1.14.12';
const PRE = 'https://github.com/SagerNet/sing-box/releases/tag/v1.15.0-beta.7';
const gh = { source: 'GitHub Releases', sourceUrl: REL, channel: '稳定版' } as const;

export const DOWNLOADS: Download[] = [
  { ...gh, platform: 'Windows', kind: '图形客户端', name: 'sing-box for Desktop', arch: 'x64', file: 'SFW-1.14.12-x64.exe', sha256: '815a82d61e2bbf190203854c95036c508c36d7223bed5d0d44172096d5973620', note: '大多数电脑选这个。在线文档要求 Windows 10 2004 或更高版本。' },
  { ...gh, platform: 'Windows', kind: '图形客户端', name: 'sing-box for Desktop', arch: 'arm64', file: 'SFW-1.14.12-arm64.exe', sha256: 'c80ec9e92f0602a3d63f0575a38a81c87653aa3a8362029648c3a9eb59b3460a', note: '骁龙等 ARM 处理器的 Windows 设备。' },
  { ...gh, platform: 'Windows', kind: '命令行核心', name: 'sing-box', arch: 'amd64', file: 'sing-box-1.14.12-windows-amd64.zip', sha256: '9ac21f14aa2b5e7c9f93109959403fcdbce16932af774e134c34f0ee0da89a47', note: '没有界面，在终端里使用。' },
  { ...gh, platform: 'Windows', kind: '命令行核心', name: 'sing-box', arch: 'arm64', file: 'sing-box-1.14.12-windows-arm64.zip', sha256: '06d435793cb06700ce52d8bcc09afbe8107265fc7e7ff733d612bc20720273ee', note: 'ARM 设备使用。' },
  { ...gh, platform: 'Windows', kind: '命令行核心', name: 'sing-box（32 位与旧系统）', arch: '386 / Windows 7', file: 'sing-box-1.14.12-windows-386.zip', note: '另有文件名带 legacy-windows-7 的包。图形客户端从 1.14.10 起不再提供 32 位版本。' },
  { platform: 'Windows', kind: '图形客户端', name: '新原生 Windows 客户端', arch: 'x64 / arm64', channel: '预发布版', source: 'GitHub Releases', sourceUrl: PRE, file: null, note: '1.15.0-beta.2 起提供，源码在 sing-box-for-windows。预发布版可能不稳定，不建议当主力。' },
  { ...gh, platform: 'macOS', kind: '图形客户端', name: 'SFM 独立版', arch: 'Apple 芯片 / Intel', file: 'SFM-1.14.12-Universal.pkg', note: '也有 Apple、Intel 单独的包。需要 macOS 13 或更高版本。Mac App Store 不再提供。' },
  { platform: 'macOS', kind: '图形客户端', name: 'SFM（Homebrew）', arch: 'Apple 芯片 / Intel', channel: '稳定版', source: 'Homebrew', sourceUrl: 'https://formulae.brew.sh/cask/sfm', file: null, note: '习惯用 Homebrew 管理软件时选它。' },
  { ...gh, platform: 'macOS', kind: '命令行核心', name: 'sing-box', arch: 'arm64 / amd64', file: 'sing-box-1.14.12-darwin-arm64.tar.gz', note: 'Intel 机型选文件名含 darwin-amd64 的包。' },
  { ...gh, platform: 'Linux', kind: '图形客户端', name: 'sing-box for Desktop（sfl）', arch: 'amd64 / arm64', file: 'SFL-1.14.12-amd64.deb', note: '另有 rpm 与 pkg.tar.zst。1.14.5 起包名为 sfl，旧用户先卸载一次旧包。' },
  { ...gh, platform: 'Linux', kind: '命令行核心', name: 'sing-box', arch: '多种架构', file: 'sing-box-1.14.12-linux-amd64.tar.gz', note: '服务器和路由器常用。也有 deb、rpm、apk 与 OpenWrt 包。' },
  { platform: 'Android', kind: '图形客户端', name: 'SFA', arch: '通用', channel: '稳定版', source: 'Google Play', sourceUrl: 'https://play.google.com/store/apps/details?id=io.nekohasekai.sfa', file: null, note: '能打开 Google Play 时首选，更新由商店负责。' },
  { platform: 'Android', kind: '图形客户端', name: 'SFA', arch: '通用', channel: '稳定版', source: 'F-Droid', sourceUrl: 'https://f-droid.org/packages/io.nekohasekai.sfa/', file: null, note: '开源应用商店，需要 Android 7.0 或更高版本，新版本可能晚几天。' },
  { ...gh, platform: 'Android', kind: '图形客户端', name: 'SFA 安装包', arch: 'arm64-v8a 等', file: 'SFA-1.14.12-arm64-v8a.apk', note: '近几年的手机大多是 arm64-v8a，拿不准就用 universal。普通包需要 Android 7.0 或更高，Android 5 和 6 要选文件名带 legacy-android-5 的包。' },
  { platform: 'iPhone / iPad', kind: '图形客户端', name: 'sing-box MT（SFI）', arch: '通用', channel: '稳定版', source: 'App Store', sourceUrl: 'https://apps.apple.com/app/sing-box-mt/id6785326793', file: null, note: '需要 iOS 15 或更高版本，以及非中国大陆区的 Apple 账号。版本号以商店显示为准。Apple TV 版本要求 tvOS 17。' },
];

export const DOWNLOAD_PLATFORMS = ['Windows', 'macOS', 'Linux', 'Android', 'iPhone / iPad'];

/** 设备卡与安装要点。platform 对应 DOWNLOADS，文件清单从那里取，不在这里重复写版本号 */
export interface Device {
  id: string; platform: string; name: string; path: string; client: string; kind: string; need: string; arch: string; how: string;
  /** 这个平台有哪些发布通道，不写版本号 */
  release: string;
  official: [text: string, url: string][]; steps: string[]; trouble: string;
}
export const DEVICES: Device[] = [
  {
    id: 'windows', release: '稳定版，另有预发布的原生客户端', platform: 'Windows', name: 'Windows', path: '/windows/', client: 'sing-box for Desktop', kind: '图形客户端，另有命令行核心', need: 'Windows 10 2004 及以上', arch: 'x64、arm64', how: '下载 exe 安装包',
    official: [['GitHub Releases', REL]],
    steps: ['在“设置 → 系统 → 关于”里看系统类型，确认是 x64 还是 ARM。', '下载对应的 SFW 安装包，核对 SHA-256 后安装。', '打开客户端，导入你有权使用的配置，检查没有报错再启动。'],
    trouble: '系统提醒来源未知时，先核对下载地址和校验值。对不上就删掉重新下载，不要关闭防护。',
  },
  {
    id: 'android', release: '稳定版，各渠道更新有先后', platform: 'Android', name: 'Android', path: '/platforms/android/', client: 'sing-box for Android（SFA）', kind: '图形客户端', need: 'Android 5.0 及以上，低于 7.0 只能用 legacy-android-5 包', arch: '多数手机是 arm64-v8a', how: '应用商店，或官方 APK',
    official: [['Google Play', 'https://play.google.com/store/apps/details?id=io.nekohasekai.sfa'], ['F-Droid', 'https://f-droid.org/packages/io.nekohasekai.sfa/'], ['GitHub Releases', REL]],
    steps: ['能用 Google Play 就从那里装，更新由商店负责；也可以选 F-Droid 或官方 APK。F-Droid 的新版本可能晚几天。', '从 GitHub 下载时选 arm64-v8a，分不清处理器就选 universal。', '首次用 TUN 启动时，系统会请求 VPN 授权。确认是 SFA 发起的，再同意。'],
    trouble: 'Google Play 版不能直接按应用分流，需要 Shizuku、Root 或 Xposed 配合。用得到这项功能，先看渠道区别。',
  },
  {
    id: 'ios', release: '稳定版，以 App Store 显示为准', platform: 'iPhone / iPad', name: 'iPhone 与 iPad', path: '/platforms/ios/', client: 'sing-box MT（SFI）', kind: '图形客户端', need: 'iOS 15 及以上，非中国大陆区 Apple 账号', arch: '不用选架构', how: 'App Store 安装',
    official: [['App Store', 'https://apps.apple.com/app/sing-box-mt/id6785326793'], ['官方 Apple 平台说明', 'https://sing-box.sagernet.org/zh-Hans/docs/clients/apple/']],
    steps: ['确认系统是 iOS 15 或更高，Apple 账号的地区不是中国大陆。', '从官方链接进入 App Store，应用名是 sing-box MT。商店的版本号和 GitHub 不同步，对不上是正常的。', '首次启动时，允许它添加 VPN 配置，再导入自己的配置。'],
    trouble: '商店的可用地区和要求可能变化。搜不到应用，先查账号地区和系统版本，再看官方 Apple 平台说明。不要登录别人共享的 Apple 账号。Apple TV 版要求 tvOS 17。',
  },
  {
    id: 'macos', release: '稳定版', platform: 'macOS', name: 'macOS', path: '/platforms/macos/', client: 'SFM 独立版', kind: '图形客户端，另有命令行核心', need: 'macOS 13 及以上', arch: 'Apple 芯片、Intel', how: '下载 pkg，或用 Homebrew',
    official: [['GitHub Releases', REL], ['Homebrew', 'https://formulae.brew.sh/cask/sfm']],
    steps: ['在苹果菜单的“关于本机”里看芯片，确认是 Apple 芯片还是 Intel。', '下载对应的 SFM 安装包，拿不准就选 Universal。', '打开 SFM，按系统提示允许系统扩展和 VPN 配置。'],
    trouble: 'Mac App Store 里找不到是正常的，1.14 起官方只提供独立版。',
  },
  {
    id: 'linux', release: '稳定版，软件源另有测试版', platform: 'Linux', name: 'Linux', path: '/platforms/linux/', client: '桌面客户端 sfl，或核心 sing-box', kind: '两条路线，按有没有桌面选', need: '桌面版支持 x64 与 arm64，核心支持更多架构', arch: '用 uname -m 查看', how: '官方软件源，或下载安装包',
    official: [['GitHub Releases', REL], ['官方软件源说明', 'https://sing-box.sagernet.org/en/docs/installation/package-manager/']],
    steps: ['有桌面、想用窗口，选 sfl；服务器和路由器选核心 sing-box。', '优先用官方软件源，签名和升级由包管理器处理。添加软件源会改动系统设置，先看懂命令。', '用 sing-box check 检查配置，没有报错再启动服务。'],
    trouble: '装过 1.14.5 之前的桌面版，要先卸载旧的 sing-box 包，再装 sfl。远程服务器启用 TUN 可能断开 SSH，先准备好控制台。',
  },
];
