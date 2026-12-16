// 场景库校验（零依赖，Node 22+）
// 用法：node scripts/check-scenarios.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const src = readFileSync(new URL('../data/scenarios.js', import.meta.url), 'utf8');
const sandbox = { window: {} };
vm.runInNewContext(src, sandbox, { filename: 'data/scenarios.js' });
const scenarios = sandbox.window.SCENARIOS;

const errors = [];
const fail = (msg) => errors.push(msg);

if (!Array.isArray(scenarios)) {
  fail('window.SCENARIOS 不是数组');
}

const ids = new Set();
let hazards = 0;
let t1 = 0;
let t2 = 0;

for (const [i, s] of (Array.isArray(scenarios) ? scenarios : []).entries()) {
  const tag = `场景[${i}] ${s && s.id ? s.id : '(no id)'}`;
  if (!s || typeof s !== 'object') { fail(`${tag}: 不是对象`); continue; }

  if (typeof s.id !== 'string' || !s.id.trim()) fail(`${tag}: 缺 id`);
  else if (ids.has(s.id)) fail(`${tag}: id 重复`); else ids.add(s.id);

  for (const k of ['title', 'context']) {
    if (typeof s[k] !== 'string' || !s[k].trim()) fail(`${tag}: 缺 ${k}`);
  }
  if (!Array.isArray(s.hazards) || s.hazards.length === 0) {
    fail(`${tag}: hazards 为空`);
    continue;
  }

  for (const [j, h] of s.hazards.entries()) {
    const htag = `${tag} 隐患[${j}]`;
    hazards++;
    if (!h || typeof h !== 'object') { fail(`${htag}: 不是对象`); continue; }
    if (typeof h.text !== 'string' || !h.text.trim()) fail(`${htag}: 缺 text`);
    if (h.type !== 1 && h.type !== 2) fail(`${htag}: type 必须为 1 或 2，实际 ${JSON.stringify(h.type)}`);
    else if (h.type === 1) t1++; else t2++;
    if (typeof h.why !== 'string' || !h.why.trim()) fail(`${htag}: 缺 why`);
  }
}

// 防回退基线：现有 8 场景 / 46 条隐患
if (Array.isArray(scenarios) && scenarios.length < 8) fail(`场景数 ${scenarios.length} < 8`);
if (hazards < 46) fail(`隐患数 ${hazards} < 46`);
if (!t1 || !t2) fail(`第一类与第二类都要有（第一类 ${t1}，第二类 ${t2}）`);

if (errors.length) {
  console.error(`场景库校验失败（${errors.length} 处）：`);
  for (const e of errors) console.error(' - ' + e);
  process.exit(1);
}

console.log(`OK: ${scenarios.length} 个场景，${hazards} 条隐患（第一类 ${t1} / 第二类 ${t2}）`);
