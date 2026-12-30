/** 字段数据：一模块一文件，路径唯一，每个字段只有一个主 URL（所在模块页 + 锚点） */
import tun from './fields/tun.json' with { type: 'json' };
import root from './fields/root.json' with { type: 'json' };
import log from './fields/log.json' with { type: 'json' };
import inbounds from './fields/inbounds.json' with { type: 'json' };
import outbounds from './fields/outbounds.json' with { type: 'json' };
import endpoints from './fields/endpoints.json' with { type: 'json' };
import experimental from './fields/experimental.json' with { type: 'json' };
import advanced from './fields/advanced.json' with { type: 'json' };
import route from './fields/route.json' with { type: 'json' };
import dns from './fields/dns.json' with { type: 'json' };
import ruleSet from './fields/rule-set.json' with { type: 'json' };

export interface FieldSource {
  path: string; module: string; type: string; required: boolean; default: string | null; description: string;
  since: string | null; deprecatedSince: string | null; removedSince: string | null;
  platforms: string[]; docUrl: string; relatedErrors: string[];
}
export interface Field extends FieldSource {
  fieldName: string; anchor: string; url: string;
  targetCoreVersion: string; evidence: string; verifiedAt: string; draft: boolean;
}

/** 模块名 -> 文章 slug */
const PAGE: Record<string, [string, FieldSource[]]> = {
  structure: ['/config/structure/', root as FieldSource[]],
  log: ['/config/log/', log as FieldSource[]],
  inbounds: ['/config/inbounds/', inbounds as FieldSource[]],
  outbounds: ['/config/outbounds/', outbounds as FieldSource[]],
  endpoints: ['/config/endpoints/', endpoints as FieldSource[]],
  experimental: ['/config/experimental/', experimental as FieldSource[]],
  advanced: ['/config/advanced/', advanced as FieldSource[]],
  route: ['/config/route/', route as FieldSource[]],
  dns: ['/config/dns/', dns as FieldSource[]],
  'rule-set': ['/config/rule-set/', ruleSet as FieldSource[]],
  tun: ['/config/tun/', tun as FieldSource[]],
};

export const anchorOf = (path: string) => `f-${path.replace(/\[\]/g, '').replace(/[^a-z0-9_]+/gi, '-').replace(/^-|-$/g, '').toLowerCase()}`;

export const FIELDS: Field[] = Object.values(PAGE).flatMap(([page, rows]) =>
  rows.map((r) => {
    const anchor = anchorOf(r.path);
    return { ...r, fieldName: r.path.split('.').at(-1)!.replace(/\[.*?\]/g, ''), anchor, url: `${page}#${anchor}`, targetCoreVersion: '1.14.12', evidence: 'official-docs', verifiedAt: '2026-12-29', draft: false };
  }));
export const fieldsOf = (module: string): Field[] => {
  const page = PAGE[module]?.[0];
  return page ? FIELDS.filter((f) => f.url.startsWith(`${page}#`)) : [];
};
