import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const manifestPath = join(root, 'templates.json');
const fail = (message) => { console.error(`✗ ${message}`); process.exitCode = 1; };
const ok = (message) => console.log(`✓ ${message}`);

let manifest;
try {
  manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
} catch (error) {
  fail(`templates.json 读取失败：${error.message}`);
}
if (!manifest) process.exit();

if (manifest.schema !== 1) fail('templates.json schema 必须是 1');
if (!Array.isArray(manifest.templates) || manifest.templates.length === 0) fail('templates 必须是非空数组');

const ids = new Set();
let checked = 0;
for (const [index, entry] of (manifest.templates || []).entries()) {
  const label = `templates[${index}]`;
  if (!entry || typeof entry !== 'object') { fail(`${label} 不是对象`); continue; }
  for (const field of ['id', 'version', 'name', 'description', 'design', 'preview']) {
    if (typeof entry[field] !== 'string' || !entry[field].trim()) fail(`${label}.${field} 不能为空`);
  }
  if (typeof entry.id === 'string' && !/^[a-z0-9][a-z0-9-]*$/.test(entry.id)) fail(`${label}.id 格式不对`);
  if (ids.has(entry.id)) fail(`模板 id 重复：${entry.id}`);
  ids.add(entry.id);
  if (!Array.isArray(entry.tags)) fail(`${label}.tags 必须是数组`);
  for (const field of ['design', 'preview']) {
    if (typeof entry[field] !== 'string') continue;
    const full = resolve(root, entry[field]);
    if (!full.startsWith(root + '/')) { fail(`${label}.${field} 越出仓库`); continue; }
    if (!existsSync(full)) { fail(`${label}.${field} 不存在：${entry[field]}`); continue; }
    if (field === 'design' && !statSync(full).isDirectory()) fail(`${label}.design 不是目录`);
    if (field === 'preview' && !statSync(full).isFile()) fail(`${label}.preview 不是文件`);
  }
  if (entry.design && !entry.design.startsWith('templates/')) fail(`${label}.design 必须在 templates/ 下`);
  if (entry.design) {
    const designDir = resolve(root, entry.design);
    if (existsSync(designDir)) {
      const hasHtml = (await import('node:fs')).readdirSync(designDir, { withFileTypes: true })
        .some((item) => item.isFile() && /\.html?$/i.test(item.name));
      if (!hasHtml) fail(`${label}.design 里没有 HTML 设计页`);
      const handoffFile = join(designDir, 'handoff.json');
      if (existsSync(handoffFile)) {
        let handoff;
        try { handoff = JSON.parse(readFileSync(handoffFile, 'utf8')); } catch (error) { fail(`${label} handoff.json 读取失败：${error.message}`); handoff = null; }
        if (handoff) {
          if (handoff.schema !== 'clever-vpn-app-studio/design-handoff@1') fail(`${label} handoff schema 不对`);
          for (const key of ['text', 'dirs']) {
            const assets = handoff.assets?.[key];
            if (assets === undefined) continue;
            if (!assets || typeof assets !== 'object') { fail(`${label} handoff.assets.${key} 必须是对象`); continue; }
            for (const [from, to] of Object.entries(assets)) {
              const source = resolve(designDir, from);
              if (!source.startsWith(designDir + '/') || !existsSync(source)) fail(`${label} handoff 源不存在：${from}`);
              if (typeof to !== 'string' || !to.startsWith('app/web/') || to.includes('..')) fail(`${label} handoff 目标不对：${to}`);
            }
          }
          if (!handoff.screens || typeof handoff.screens !== 'object') fail(`${label} handoff.screens 必须是对象`);
          else for (const [from, screen] of Object.entries(handoff.screens)) {
            const source = resolve(designDir, from);
            if (!source.startsWith(designDir + '/') || !existsSync(source)) fail(`${label} handoff 页面不存在：${from}`);
            for (const field of ['base', 'target']) {
              const val = screen?.[field];
              if (typeof val !== 'string' || !val.startsWith('app/web/') || val.includes('..')) fail(`${label} handoff.${from}.${field} 不对`);
            }
          }
        }
      }
    }
  }
  checked += 1;
}
if (expectedDesigns(checked)) ok(`${checked} 个模板通过`);
else process.exit(1);

function expectedDesigns(count) { return count > 0; }
