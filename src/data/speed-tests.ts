/**
 * 站长提供的 9 张测速图：读数逐项抄自图片，总数、平均和中位数由程序计算。
 * 三类图的测法不同，不能放在一起排名。新增或更换图片的步骤见 docs/MAINTENANCE.md。
 */
export interface BandwidthRow { name: string; down: number; up: number; ping: number }
export interface LatencyRow { name: string; avg: number | null; min: number | null; max: number | null; ok: number; total: number }
/** speed 单位 MB/s，rtt 单位 ms；null 表示图里没有读数 */
export interface RobotRow { name: string; speed: number[]; rtt: (number | null)[] }

interface Base {
  slug: string;
  tool: string;
  /** 图上写明的测试时间；没有写就是 null */
  testedAt: string | null;
  headline: string;
  /** 首页卡片上的短解说 */
  card: string;
  /** 文章里的逐段解读 */
  read: string[];
  /** 站长另外记录的晚高峰测速。和图里的差距大时必须一起展示，不能只放较快的一组 */
  evening?: { date: string; time: string; network: string; rows: (BandwidthRow & { jitter: number })[]; card: string; read: string[] };
}
export type SpeedTest = Base & (
  | { kind: 'bandwidth'; rows: BandwidthRow[] }
  | { kind: 'latency'; rows: LatencyRow[] }
  | { kind: 'robot'; rows: RobotRow[] }
  | { kind: 'unreadable'; issues: string[] }
);

export const KIND: Record<SpeedTest['kind'], { label: string; tone: string }> = {
  bandwidth: { label: '下载与上传带宽', tone: 'ok' },
  latency: { label: '节点延迟', tone: '' },
  robot: { label: '第三方测速工具', tone: '' },
  unreadable: { label: '数字待原图核对', tone: 'warn' },
};

const CLIENT = '客户端节点列表截图';
const lat = (name: string, avg: number | null, min: number | null, max: number | null, ok: number, total: number): LatencyRow => ({ name, avg, min, max, ok, total });

export const SPEED_TESTS: SpeedTest[] = [
  {
    slug: 'lingdongyun', kind: 'bandwidth', tool: 'IPCheck.ing', testedAt: null,
    headline: '五个地区下载 87–93 Mbps，上传都在 93 Mbps 左右',
    card: '五个地区的下载最多只差约 5 Mbps，换地区对速度影响很小。上传读数几乎一样，可能是先碰到了测试宽带的上限。',
    rows: [
      { name: '香港', down: 87.63, up: 93.56, ping: 143.65 },
      { name: '台湾', down: 92.16, up: 93.37, ping: 126.05 },
      { name: '日本', down: 89.96, up: 93.9, ping: 92.7 },
      { name: '新加坡', down: 92.88, up: 93.4, ping: 158.5 },
      { name: '美国', down: 87.92, up: 92.87, ping: 205.8 },
    ],
    read: [
      '下载在 87.63 到 92.88 Mbps 之间，新加坡最高，香港最低，只差约 5 Mbps。换算成下载软件里常见的读数，大约每秒 11 MB。',
      '上传更整齐，最高和最低只差约 1 Mbps。这么齐的数字，通常是先碰到了别的上限，例如测试用的宽带或网卡是 100 Mbps。图里没写测试环境，所以这只是推断。如果推断成立，线路真正的上限还没有测出来。',
      '测速延迟从日本的 92.70 ms 到美国的 205.80 ms。它量的是到测速服务器的往返时间，和后面几家客户端里显示的延迟不是同一个东西，不能直接比大小。',
      '不足的地方：没有写测试时间、节点名称和运营商，每个地区只有一份记录。晚高峰的情况，要看下面另一组记录。',
    ],
    evening: {
      date: '2026-10-28', time: '21:26–21:45', network: '中国联通',
      rows: [
        { name: '香港', down: 10.8, up: 16, ping: 84, jitter: 6 },
        { name: '新加坡', down: 13.2, up: 18.7, ping: 64, jitter: 18 },
        { name: '美国', down: 7.07, up: 9.06, ping: 101, jitter: 23 },
      ],
      card: '香港下载 10.8 Mbps，新加坡 13.2 Mbps，美国 7.07 Mbps，只有图里的一成左右。',
      read: [
        '这组下载速度只有上图的一成左右。图里没写测试时间和运营商，两组的测试条件可能不同，所以说不准差距来自时段、线路还是测试网络。',
        '当时的使用情况：YouTube 用香港节点播放 720p 顺畅，ChatGPT 在香港和新加坡节点可用，Netflix 连接较慢。站长的结论是适合网页、AI 和 720p 视频，不适合 1080p 以上的视频或下载大文件。',
        '如果你主要在晚上用，又是联通宽带，请以这组数字为准。它也只是一个晚上的记录，没有台湾和日本的数据，建议先买月付，在晚上自己测。',
      ],
    },
  },
  {
    slug: 'twilight', kind: 'latency', tool: CLIENT, testedAt: null,
    headline: '60 个节点有 50 个响应，台湾 10 个全部超时',
    card: '日本平均 43.60 ms，是图里最低的地区。台湾节点这次一个都没有响应，主要用台湾的人要先问客服。',
    rows: [lat('香港', 71.4, 70, 73, 20, 20), lat('台湾', null, null, null, 0, 10), lat('日本', 43.6, 42, 46, 10, 10), lat('新加坡', 80, 77, 83, 10, 10), lat('美国', 100.5, 98, 103, 10, 10)],
    read: [
      '台湾 10 个节点全部超时，是这张图最需要注意的地方。一次超时不代表长期不能用，但如果你主要用台湾节点，先问客服，或者只买最短的周期试。',
      '其余四个地区全部有响应，而且地区内部很整齐。香港 20 个节点都在 70 到 73 ms 之间，选哪一个差别都不大。',
    ],
  },
  {
    slug: 'breezenet', kind: 'robot', tool: 'MiaoKo 4.7.0，32 线程，珠海联通 9 Gbps 线路', testedAt: '2026-07-19 18:38',
    headline: '香港节点中位数 539 MB/s，美国约 13 MB/s',
    card: '香港 15 个节点最慢的也有 468.91 MB/s，远超家用宽带。美国慢得多，台湾 02 和日本 05 几乎没有速度。',
    rows: [
      { name: '香港', speed: [540.76, 468.91, 541.03, 533.31, 546.2, 535.54, 545.47, 538.64, 544.2, 512.01, 541.99, 519.28, 538.88, 530.02, 516.84], rtt: [99, 112, 100, 101, 97, 108, 112, 115, 211, 108, 114, 105, 102, 106, 111] },
      { name: '台湾', speed: [87.22, 0, 96.35, 103, 73.28], rtt: [175, 213, 176, 204, 151] },
      { name: '新加坡', speed: [297.37, 251.14, 194.94, 302.48, 135.34, 401.25, 293.36, 281.28, 335.67, 281.29], rtt: [79, 93, 96, 89, 84, 95, 85, 84, 94, 78] },
      { name: '日本', speed: [133.9, 174.32, 99.42, 257.97, 0.008, 208.59, 79.73, 175.06, 117.02, 157.1], rtt: [143, 136, 139, 143, 137, 135, 142, 137, 135, 135] },
      { name: '美国', speed: [9.9, 11.92, 21.03, 15.52, 13.08, 17.49, 13.49, 12.5, 15.99, 11.42], rtt: [243, 250, 247, 246, 250, 246, 250, 244, 249, 246] },
    ],
    read: [
      '香港 15 个节点的平均速度在 468.91 到 546.20 MB/s 之间，中位数约 539 MB/s，相当于 4.3 Gbps。测试用的是 9 Gbps 专用线路，家里的宽带会先到上限，跑不出这个数字。',
      '美国节点的中位数约 13 MB/s，是香港的四十分之一，但也有约 106 Mbps，看视频够用。需要大量下载时，优先选香港或新加坡。',
      '两个节点有问题：台湾 02 的速度是 0，日本 05 只有 8 KB/s。它们都有延迟读数，说明能连上，但几乎传不了数据。只看延迟会漏掉这种情况。',
    ],
  },
  {
    slug: 'flycat', kind: 'unreadable', tool: 'MAI-TEST-BOT（图上标注）', testedAt: '2026-08-11 08:52（图上标注）',
    headline: '覆盖地区多，但图里的速度数字对不上',
    card: '图里的平均速度比最大速度还高，不可能成立，所以这里不引用它的速度。能确定的是节点列表覆盖 12 个地区。',
    issues: [
      '平均速度高于最大速度。第一行平均 671.4 MB，最大却只有 75.30 MB，很多行都是这样。平均值不可能超过最大值。',
      '日期前后矛盾。节点列表里写着“套餐到期：2026-03-28”，图上的测试时间却是 2026-08-11，那时套餐已经到期四个多月。',
      '序号错乱，46 后面接着 67。标题和页脚还有叠字和乱码，看起来是重新制作过的图，不是工具直接输出的原图。',
    ],
    read: [
      '本站不引用这张图里的速度和延迟，也不拿它和别家比较。这不代表飞猫云速度差，只代表这张图证明不了快慢。拿到原始截图后会重新解读。',
      '仍然可以参考的是节点列表：香港、台湾、新加坡、日本、马来西亚、泰国、美国、土耳其、法国、英国、德国、越南，共 12 个地区。九家里只有它覆盖到东南亚多国和欧洲，需要这些地区的人可以留意。',
    ],
  },
  {
    slug: 'dalaoyun', kind: 'robot', tool: 'MiaoKo 4.6.3，32 线程，珠海联通 9 Gbps 线路', testedAt: '2026-09-23 15:13',
    headline: '四个地区都在 22–24 MB/s，日本有 3 个节点没有读数',
    card: '香港、台湾、新加坡、美国的速度几乎一样，约 180 Mbps。日本较慢，10 个节点里有 3 个没有结果。',
    rows: [
      { name: '香港', speed: [24.58, 22.45, 21.17, 23.11, 21.19, 24.02, 22.47, 22.37, 22.5, 9.46, 24.13, 20.47, 20.57, 22.59, 19.65, 22.66, 21.73, 22.53, 16.89, 20.25], rtt: [23, 30, 127, 22, 28, 23, 27, 34, 26, 26, 35, 32, 26, 29, 25, 97, 29, 233, 28, 29] },
      { name: '台湾', speed: [23.9, 22.85, 23.91, 21.44, 24.07, 22.31, 24.06, 23.94, 23.5, 22.3], rtt: [66, 57, 66, 61, 65, 67, 75, 72, 149, 136] },
      { name: '新加坡', speed: [22.42, 22.48, 22.59, 24, 22.36, 22.58, 22.94, 22.68, 22.73, 22.74], rtt: [69, 76, 64, 67, 78, 70, 69, 63, 72, 65] },
      { name: '日本', speed: [22.53, 12.92, 12.53, 12.56, 0, 0, 13.62, 14.21, 0, 12.59], rtt: [91, 73, 75, 77, null, null, 76, 76, null, 71] },
      { name: '美国', speed: [24.22, 23.18, 19.24, 23.2, 24.46, 19.85, 19.1, 23.15, 21.43, 18.25], rtt: [182, 180, 176, 182, 179, 180, 486, 182, 185, 179] },
    ],
    read: [
      '香港、台湾、新加坡、美国的中位数都在 22 到 24 MB/s，约 180 Mbps。远近不同的地区速度却这么接近，像是有统一的速率限制。图里没有说明，这是推断。',
      '资料里写单节点最高 2.5 Gbps，这张图没有测到。图中单个节点的最高瞬时速度约 45 MB/s，也就是 360 Mbps 左右。',
      '日本是短板：05、06、09 三个节点没有任何读数，另外 6 个在 12 到 15 MB/s，只有日本 01 和其他地区一样快。',
      '延迟也有例外。香港 18 是 233 ms，美国 07 是 486 ms，都明显高于同地区的其他节点，换一个就好。',
    ],
  },
  {
    slug: 'flyv', kind: 'latency', tool: CLIENT, testedAt: null,
    headline: '60 个节点有 59 个响应，只有 1 个美国节点超时',
    card: '五个地区都能用，只有 1 个美国节点没响应。日本平均 46.60 ms 最低，美国 101 ms 最高。',
    rows: [lat('香港', 71.85, 69, 75, 20, 20), lat('台湾', 60.6, 59, 64, 10, 10), lat('日本', 46.6, 43, 48, 10, 10), lat('新加坡', 80, 79, 82, 10, 10), lat('美国', 101, 98, 103, 9, 10)],
    read: [
      '五个地区都有可用节点，全图只有 1 个美国节点超时。单看响应情况，它和隐形人是五张延迟图里最完整的两张。',
      '同一地区的节点相差不超过 6 ms，不用花时间逐个挑。平时用日本或台湾，延迟会比香港低一些。',
    ],
  },
  {
    slug: 'wavenet', kind: 'latency', tool: CLIENT, testedAt: null,
    headline: '56 个节点有 46 个响应，新加坡 9 个全部超时',
    card: '香港、日本、美国全部有响应，日本平均 44.10 ms。新加坡这次完全不可用，台湾也有 1 个超时。',
    rows: [lat('香港', 72.79, 69, 78, 19, 19), lat('台湾', 68, 60, 75, 8, 9), lat('日本', 44.1, 42, 49, 10, 10), lat('新加坡', null, null, null, 0, 9), lat('美国', 103.44, 99, 109, 9, 9)],
    read: [
      '新加坡 9 个节点全部超时，台湾也有 1 个。主要用新加坡节点的人，购买前要先问清楚是临时维护还是长期问题。',
      '台湾节点从 60 到 75 ms 不等，比其他几家分散，值得挑一个低的用。香港、日本和美国全部有响应。',
    ],
  },
  {
    slug: 'invisible', kind: 'latency', tool: CLIENT, testedAt: null,
    headline: '58 个节点有 57 个响应，只有 1 个新加坡节点超时',
    card: '香港、台湾、日本、美国全部有响应，日本平均 42.40 ms。各地区内部很整齐，不用逐个挑节点。',
    rows: [lat('香港', 71.45, 70, 74, 20, 20), lat('台湾', 61, 59, 63, 8, 8), lat('日本', 42.4, 41, 45, 10, 10), lat('新加坡', 79, 78, 80, 9, 10), lat('美国', 101.9, 99, 107, 10, 10)],
    read: [
      '58 个节点只有 1 个新加坡节点超时，其余四个地区全部有响应。',
      '香港 20 个节点在 70 到 74 ms 之间，新加坡 9 个有响应的节点只差 2 ms。同一地区里随便选一个就行。',
    ],
  },
  {
    slug: 'laddercloud', kind: 'latency', tool: CLIENT, testedAt: null,
    headline: '新加坡平均 20.50 ms，但香港有 4 个节点超时',
    card: '亚洲四地的读数在五张延迟图里都是最低的。不过香港 20 个节点有 4 个超时，日本也有 2 个。',
    rows: [lat('香港', 52.81, 49, 59, 16, 20), lat('台湾', 36.2, 33, 40, 10, 10), lat('日本', 42.38, 42, 43, 8, 10), lat('新加坡', 20.5, 16, 29, 10, 10), lat('美国', 102, 101, 104, 10, 10)],
    read: [
      '香港、台湾、日本、新加坡的平均延迟，在五张延迟图里都是最低的。日本只领先一点点，新加坡和台湾领先得明显。',
      '新加坡的读数低得要打个问号。只按光在光纤里的速度算，广州到新加坡往返也要约 26 ms，图里最低却是 16 ms。它可能只量到了中间的入口，也可能测试地点不在国内。实际打开网页的速度，不会像数字那样差这么多。',
      '代价是稳定性：香港 4 个、日本 2 个节点超时。连不上时换一个同地区的节点再试。',
    ],
  },
];

export const speedOf = (slug: string) => SPEED_TESTS.find((t) => t.slug === slug);
export const SPEED_PATH = '/providers/speed-tests/';

export const median = (list: number[]): number | null => {
  if (!list.length) return null;
  const s = [...list].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};
/** 速度低于 1 MB/s 的算异常节点，不计入中位数，另外列出 */
export const working = (r: RobotRow) => r.speed.filter((x) => x >= 1);
export const robotStats = (r: RobotRow) => ({ name: r.name, total: r.speed.length, ok: working(r).length, speed: median(working(r)), rtt: median(r.rtt.filter((x) => x !== null)) });
export const latencyTotal = (rows: LatencyRow[]) => {
  const total = rows.reduce((s, r) => s + r.total, 0);
  const ok = rows.reduce((s, r) => s + r.ok, 0);
  return { total, ok, timeout: total - ok };
};
/** MB/s 换算成 Mbps */
export const mbps = (mb: number) => Math.round(mb * 8);
