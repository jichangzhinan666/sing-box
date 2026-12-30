/** 配置实验室页面写了“对照过预发布版 schema”，这里实际核对一次。单独成脚本，好和其他检查同时跑。 */
import { readJson, reporter, loadOfficialSchema } from './lib/project.mjs';

const r = reporter('check:lab');
const pre = readJson('src/data/releases.json').prerelease;
const validate = await loadOfficialSchema(pre);
if (validate) validate(readJson('src/data/templates/lab-starter.json')).forEach((e) => r.error('lab-starter', `${pre} schema：${e}`));
else r.warn('lab-starter', `没有 .cache/schema-${pre}.json，未对照预发布版 schema`);
r.done(validate ? `实验室示例符合 ${pre} 的官方 schema` : '未核对');
