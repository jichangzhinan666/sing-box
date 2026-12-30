/** 非文章页的内容更新日期。改了页面正文或它的数据时手动更新，不要跟着构建时间走。 */
const LAUNCH = '2026-12-29';
export const PAGE_UPDATED: Record<string, string> = Object.fromEntries(
  ['/', '/download/', '/guide/', '/config/', '/config/templates/', '/tools/config-check/', '/migration/', '/updates/', '/troubleshooting/', '/providers/', '/providers/speed-tests/', '/faq/', '/glossary/', '/about/', '/author/kevin/', '/methodology/', '/disclosure/', '/privacy/', '/contact/'].map((p) => [p, LAUNCH]),
);
