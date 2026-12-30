#!/usr/bin/env node
'use strict';

// 可选的本地只读入口：不联网、不执行项目命令、不创建状态。
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { planBatch, stages } = require('./rule-batch');
const base = path.resolve(__dirname, '../references');
const hash = value => crypto.createHash('sha256').update(value).digest('hex');

function loadManifest(dir = base) {
  const data = JSON.parse(fs.readFileSync(path.join(dir, 'rules-manifest.json'), 'utf8'));
  if (data.version !== 1 || !Array.isArray(data.entries)) throw new Error('条款索引格式不支持');
  return data;
}

function select(manifest, selectors, source = '原文') {
  if (!['原文', '补充稿'].includes(source)) throw new Error('来源只能是“原文”或“补充稿”');
  const entries = manifest.entries.filter(e => e.source === source);
  const chosen = new Set();
  for (const id of selectors) {
    if (!/^(?:preface|\d{2}(?:-\d{2})?)$/.test(id)) throw new Error(`非法条款编号：${id}`);
    const found = entries.filter(e => e.id === id || (id.length === 2 && e.id.startsWith(`${id}-`)));
    if (!found.length) throw new Error(`条款不存在：${id}`);
    for (const e of found) chosen.add(e);
  }
  return entries.filter(e => chosen.has(e));
}

function readWithin(file, dir = base) {
  const root = fs.realpathSync(dir);
  const dest = path.resolve(root, file);
  const inside = p => {
    const rel = path.relative(root, p);
    return rel !== '..' && !rel.startsWith(`..${path.sep}`) && !path.isAbsolute(rel);
  };
  if (!inside(dest)) throw new Error('拒绝读取技能目录外的文件');
  const real = fs.realpathSync(dest);
  if (!inside(real)) throw new Error('拒绝越界符号链接');
  return fs.readFileSync(real);
}

function content(entry, dir = base) {
  const bytes = readWithin(entry.file, dir);
  if (bytes.length !== entry.bytes || hash(bytes) !== entry.sha256) {
    throw new Error(`条款内容校验失败：${entry.file}`);
  }
  return bytes;
}

function parse(args) {
  const opts = { source: '原文', ids: [], topics: [], references: [] };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--help' || a === '-h') { opts.help = true; continue; }
    if (a === '--json') { opts.json = true; continue; }
    if (a === '--full') { opts.full = true; continue; }
    if (a === '--verbose') { opts.verbose = true; continue; }
    if (a === '--reload') { opts.reload = true; continue; }
    if (a === '--list') { opts.list = true; continue; }
    if (!['--topic', '--id', '--source', '--stage', '--reference'].includes(a)) {
      throw new Error(`未知参数：${a}`);
    }
    const value = args[++i];
    if (!value || value.startsWith('--')) throw new Error(`参数缺少值：${a}`);
    if (a === '--source') opts.source = value;
    else if (a === '--stage') {
      if (opts.stage) throw new Error('一次只指定一个当前阶段，不能重复 --stage');
      opts.stage = value;
    } else {
      const key = { '--topic': 'topics', '--id': 'ids', '--reference': 'references' }[a];
      opts[key].push(...value.split(',').filter(Boolean));
    }
  }
  return opts;
}

function readBatch(opts, dir = base) {
  if (opts.stage && opts.source !== '原文') throw new Error('阶段批量读取仅使用最后上传原文');
  if (!opts.stage && opts.references.length) throw new Error('--reference 必须与 --stage 一起使用');
  if (opts.stage === '记录收尾' && opts.ids.length) throw new Error('记录收尾不能追加 --id；需要其他条款时请改用适用阶段');
  const plan = opts.stage ? planBatch(opts.stage, opts.topics, opts.references) : null;
  const topics = JSON.parse(fs.readFileSync(path.join(dir, 'rule-topics.json'), 'utf8'));
  const ids = [...opts.ids, ...(plan?.ids || [])];
  for (const topic of plan?.topics || opts.topics) {
    if (!Object.hasOwn(topics, topic)) throw new Error(`未知主题：${topic}`);
    ids.push(...topics[topic]);
  }
  if (!ids.length) throw new Error('请指定主题或条款编号；不会默认加载全部原文');
  if (opts.source !== '原文' && opts.topics.length) {
    throw new Error('主题映射属于最后上传原文；补充稿请按编号读取');
  }
  const entries = select(loadManifest(dir), ids, opts.source);
  // 所有条款与专项文件先完整读取，任一失败不输出部分成功结果。
  const rules = entries.map(e => ({ ...e, text: content(e, dir).toString('utf8') }));
  // 原文保持逐字节可追溯；最新选型作为额外说明随第九章返回，旧 text 不被篡改。
  const frontend = rules.find(e => e.id.startsWith('09-'));
  if (frontend) {
    const file = 'frontend-stack.md';
    const bytes = readWithin(file, dir);
    frontend.amendments = [{ file, bytes: bytes.length, sha256: hash(bytes), text: bytes.toString('utf8') }];
  }
  if (!plan) return rules; // 保持旧数组与原字段；仅第九章增加 amendments 元数据。
  const references = plan.references.map(file => {
    const bytes = readWithin(file, dir);
    return { file, bytes: bytes.length, sha256: hash(bytes), text: bytes.toString('utf8') };
  });
  return { stage: plan.stage, topics: plan.topics, rules, references };
}

const coreProcessDocs = new Set([
  'source-policy.md', 'novice-clarification.md', 'task-lanes.md', 'preflight-decision.md', 'task-card.md',
  'behavior-preservation.md', 'workflow-checklist.md', 'bounded-completion.md', 'project-write-boundary.md',
]);
const metaProcessDocs = new Set([...coreProcessDocs, 'fuyun-ui-scaffold.md']);

const hardRedlineItems = [
  '- **防忘事即刻落盘**：2+ 事项、中途补充或“别动某处”保留红线立即记入 `PROJECT_ROOT/工作流程.md` 顶部【必守红线与用户拍板】及待办分母，禁只靠聊天死记',
  '- **压缩后三步复忆**：遇上下文压缩（`<CONTEXT_SUMMARY>`）或续作，动手前必先重读 `工作流程.md` + 跑 `git status --short` + 按模块跑 `--reload` 复忆',
  '- **多角色1:1一工配一检**：总控只管红线与薄契约，按「侦察`research` → 同回合齐发`N路【短命快工】1:1配N路独立【短命QA】对口并行五刀找茬吞脏日志`（快工2–4轮直改秒验禁重读规则/慢测；QA按集成`self`/界面`browser`单路打回单路返修）」分工闭环，派单必附【必守红线】且只回`<=400–500`字干货',
  '- **兼容锁与逐项销账**：不清库、旧接口配置先兼容、既有工具对拍保原名、老架构不合规禁擅改完活提醒询问；收尾 1:1 核销全部要求与红线禁漏事',
];

function smartShorten(line, maxChars = 56, extraCuts = '') {
  // 只在反引号外部按句号/分号取完整首分句，并在安全标点处截断，自动闭合反引号与加粗标记。
  let inCode = false;
  let firstBreak = -1;
  let safeCut = -1;
  const cutChars = `，、）)：: ${extraCuts}`;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '`') inCode = !inCode;
    if (!inCode) {
      if ((ch === '。' || ch === '；') && i >= 12) { firstBreak = i; break; }
      if (i <= maxChars && cutChars.includes(ch)) safeCut = i;
    }
  }
  let res = firstBreak > 0 ? line.slice(0, firstBreak) : line;
  if (res.length > maxChars) {
    const minCut = maxChars <= 24 ? 11 : 18;
    if (safeCut >= minCut) {
      res = `${res.slice(0, safeCut).replace(/[，、：:（与及\s]+$/, '')}…`;
    } else {
      // 若包含长代码片段导致无标点可切，则在闭合反引号之后再截断，绝不切碎文件名或公式。
      let cut = res.length;
      let codeOpen = false;
      for (let i = 0; i < res.length; i++) {
        if (i >= maxChars && !codeOpen) { cut = i; break; }
        if (res[i] === '`') codeOpen = !codeOpen;
      }
      res = cut < res.length ? `${res.slice(0, cut)}…` : res;
    }
  }
  if ((res.split('`').length - 1) % 2 === 1) res += '`';
  const boldCount = (res.match(/\*\*/g) || []).length;
  if (boldCount % 2 === 1) res += '**';
  return res;
}

function summarizeVerboseDoc(text, isMeta = false) {
  const out = [];
  let inFence = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (/^(`{3,}|~{3,})/.test(line)) { inFence = !inFence; continue; }
    if (inFence || !line || line.startsWith('| ---') || line.startsWith('> ')) continue;
    if (isMeta) {
      if (/^#{1,2}\s+/.test(line) || /^[-*]\s+\*\*/.test(line) || /^\d+\.\s+\*\*/.test(line)) {
        out.push(smartShorten(line, 64));
        if (out.length >= 12) break;
      }
    } else if (
      /^#{1,3}\s+/.test(line)
      || /[:：]$/.test(line)
      || /^[-*]\s+/.test(line)
      || /^\d+\.\s+/.test(line)
      || /^(?:适用|目标|默认|必须|禁止|先|用户)/.test(line)
    ) {
      const isPlainList = /^[-*]\s+(?!\*\*)/.test(line) || /^\d+\.\s+(?!\*\*)/.test(line);
      out.push(/^#{1,3}\s+/.test(line) || /[:：]$/.test(line) ? line : smartShorten(line, isPlainList ? 20 : 38));
    }
  }
  return out.join('\n');
}

function summarizeAmendmentCompact(text) {
  const out = [];
  let inFence = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (/^(`{3,}|~{3,})/.test(line)) { inFence = !inFence; continue; }
    if (inFence || !line) continue;
    if (/^#{1,2}\s+/.test(line)) out.push(line);
    else if (/^\*\*/.test(line) || /^[-*]\s+\*\*/.test(line)) out.push(smartShorten(line, 34));
  }
  return out.join('\n');
}

function summarizeCompactDoc(text) {
  const out = [];
  let inFence = false;
  let afterNegColon = false;
  const rawLines = text.split(/\r?\n/);
  const boldBullets = rawLines.filter(r => /^(?:[-*]|\d+\.)\s+\*\*/.test(r.trim())).length;
  const negRe = /(?:禁|不|勿|严禁|不得|避免)/;
  for (const raw of rawLines) {
    const line = raw.trim();
    if (/^(`{3,}|~{3,})/.test(line)) { inFence = !inFence; afterNegColon = false; continue; }
    if (inFence || !line || line.startsWith('| ---') || line.startsWith('> ')) continue;
    if (/^#\s+/.test(line)) {
      out.push(line);
      afterNegColon = false;
    } else if (/^##\s+/.test(line) && (boldBullets <= 5 || /全访问面分母建账|哑巴项目/.test(line))) {
      out.push(line);
      afterNegColon = false;
    } else if (/[:：]$/.test(line) && negRe.test(line)) {
      out.push(line.length <= 48 ? line : `${smartShorten(line, 42)}：`);
      afterNegColon = true;
    } else if (/^(?:[-*]|\d+\.)\s+\*\*/.test(line)) {
      const head = line.match(/^((?:[-*]|\d+\.)\s+\*\*(?:(?!\*\*).)+\*\*)/);
      if (head && head[1].length >= 18 && head[1].length <= 35) out.push(head[1]);
      else out.push(smartShorten(line, 30));
      afterNegColon = false;
    } else if (afterNegColon && /^(?:[-*]|\d+\.)\s+/.test(line) && negRe.test(line)) {
      out.push(smartShorten(line, 26));
    } else if (boldBullets === 0 && /^(?:[-*]|\d+\.)\s+/.test(line)) {
      out.push(smartShorten(line, 28));
    } else {
      afterNegColon = false;
    }
  }
  return out.join('\n');
}

function renderReloadSummary(out, opts, amendments) {
  const explicitRefs = new Set(opts.references);
  const businessRefs = out.references.filter(e =>
    (!coreProcessDocs.has(e.file) || explicitRefs.has(e.file))
    && (e.file !== 'fuyun-ui-scaffold.md' || explicitRefs.has(e.file))
  );
  const isLight = businessRefs.length <= 3;
  const headMax = isLight ? 42 : 17;
  const lines = [
    `【压缩复忆微卡片：${out.stage}｜仅列硬红线与核心防坑规则头，标准摘要去掉 --reload，全文加 --full】`,
    '【防忘事与压缩复忆硬红线】',
    ...hardRedlineItems,
  ];
  for (const e of amendments.values()) {
    lines.push('# 当前前端选型：shadcn/ui + Tailwind CSS');
    lines.push('- **已有项目沿用原栈；从零无前端必用 `fuyun-ui` 母版禁手搓；无统一图标库按宿主接入 `Morphicons`**');
  }
  if (out.references.some(e => e.file === 'fuyun-ui-scaffold.md' && !explicitRefs.has(e.file))) {
    lines.push('# Fuyun UI 从零前端脚手架（按需单读 references/fuyun-ui-scaffold.md）');
    lines.push('- **从零无前端必克隆 `fuyunnat/fuyun-ui` 原位改现成母版与组件，禁删空手搓 UI**');
  }
  for (const e of businessRefs) {
    let inFence = false;
    const rawLines = e.text.split(/\r?\n/);
    const hasBold = rawLines.some(r => /^(?:[-*]|\d+\.)\s+\*\*/.test(r.trim()));
    for (const raw of rawLines) {
      const line = raw.trim();
      if (/^(`{3,}|~{3,})/.test(line)) { inFence = !inFence; continue; }
      if (inFence || !line) continue;
      if (/^#\s+/.test(line)) {
        lines.push(line);
      } else if (isLight && /^##\s+/.test(line)) {
        lines.push(line);
      } else if (/^(?:[-*]|\d+\.)\s+\*\*/.test(line)) {
        const m = line.match(/^(?:[-*]|\d+\.)\s+(\*\*(?:(?!\*\*).)+\*\*)/);
        if (m) {
          const item = `- ${m[1]}`;
          if (item.includes('哑巴项目') && item.includes('log/')) lines.push(item);
          else lines.push(smartShorten(item, headMax, '（与及'));
        }
      } else if (!hasBold && /^##\s+/.test(line)) {
        lines.push(`- **${line.replace(/^##\s+/, '')}**`);
      }
    }
  }
  return `${lines.join('\n')}\n`;
}

function main(args) {
  const opts = parse(args);
  if (opts.help) {
    console.log(`用法：read-rules.js --topic 前端,接口 | --id 04-04 [--source 原文|补充稿] [--json] [--full]
批量：read-rules.js --stage 实现 --topic 前端,接口 [--reference design-testing.md] [--reload|--verbose|--full] [--json]
阶段：${stages.join('、')}。默认批量输出精简摘要以防上下文截断，压缩后轻量复忆卡加 --reload，展开次级细节加 --verbose，需完整原文加 --full；--list 只列主题；所有方式均不执行工程操作。
选择阶段前须判断只读、风险与授权；阶段只是读取清单，不能代替这些判断。
QA：--stage 验证 --topic QA。快速小改沿 quick-core.md 原地验收，不为收尾切换完整验证阶段。
记录收尾：仅更新已确认事实的现有进度、交接或测试回执；先确认相关实现未变且原证据有效。
代码、配置、依赖或业务文档约定有变化、要求 Git 外部交付或证据失效/不明时改用适用阶段；不能混入领域专项或 --id。
验证、提交等后续阶段用于已开始的任务；新任务从中途开始时追加 --topic 通用,适用方式。`);
    return;
  }
  if (opts.list) {
    console.log(Object.keys(JSON.parse(fs.readFileSync(path.join(base, 'rule-topics.json'), 'utf8'))).join('、'));
    return;
  }
  const out = readBatch(opts);
  if (opts.json) { process.stdout.write(`${JSON.stringify(out)}\n`); return; }
  const rules = Array.isArray(out) ? out : out.rules;
  const amendments = new Map(rules.flatMap(e => (e.amendments || []).map(a => [a.file, a])));
  if (!Array.isArray(out) && !opts.full) {
    if (opts.reload) {
      process.stdout.write(renderReloadSummary(out, opts, amendments));
      return;
    }
    if (opts.verbose) {
      const verbose = [`【精简批量摘要：${out.stage}｜保留全部业务专项条款（--verbose 展开模式），全文加 --full】`];
      for (const e of amendments.values()) {
        verbose.push(`\n【生效选型覆盖 references/${e.file}】\n${summarizeVerboseDoc(e.text, false)}`);
      }
      verbose.push(`\n【命中原文条款（共 ${rules.length} 段，按需用 --id <编号> 深读）】`);
      for (const e of rules) verbose.push(`- ${e.id} ${e.title}（references/${e.file}）`);
      for (const e of out.references) {
        verbose.push(`\n【专项要点 references/${e.file}】\n${summarizeVerboseDoc(e.text, metaProcessDocs.has(e.file))}`);
      }
      process.stdout.write(`${verbose.join('\n')}\n`);
      return;
    }
    const explicitRefs = new Set(opts.references);
    const compact = [`【精简批量摘要：${out.stage}｜保留全部业务防坑条款，压缩后复忆加 --reload，展开细节加 --verbose，全文加 --full】`];
    for (const e of amendments.values()) {
      compact.push(`\n【生效选型覆盖 references/${e.file}】\n${summarizeAmendmentCompact(e.text)}`);
    }
    compact.push(`\n【命中原文条款：共 ${rules.length} 段（${rules.map(e => e.id).join(',')}），查原文加 --id <编号> 或 --full】`);
    if (out.references.some(e => coreProcessDocs.has(e.file) && !explicitRefs.has(e.file))) {
      compact.push(`\n【防忘事与流程硬红线】\n${hardRedlineItems.join('\n')}`);
    }
    for (const e of out.references) {
      if (coreProcessDocs.has(e.file) && !explicitRefs.has(e.file)) continue;
      if (e.file === 'fuyun-ui-scaffold.md' && !explicitRefs.has(e.file)) {
        compact.push('\n【专项要点 references/fuyun-ui-scaffold.md（按需）】\n- **已有前端禁套用；从零无前端必克隆 `fuyunnat/fuyun-ui` 原位改现成母版与组件，禁删空手搓 UI**（新建前端开工前单读 `references/fuyun-ui-scaffold.md`）');
        continue;
      }
      compact.push(`\n【专项要点 references/${e.file}】\n${summarizeCompactDoc(e.text)}`);
    }
    process.stdout.write(`${compact.join('\n')}\n`);
    return;
  }
  const parts = rules.map(e => `\n【${e.source} ${e.id}｜${e.sourceFile}:${e.startLine}–${e.endLine}】\n${e.text}\n`);
  parts.unshift(...[...amendments.values()].map(e =>
    `【当前生效的定向修改 ${e.file}：下方原文旧选型仅供追溯】\n${e.text}\n`));
  if (!Array.isArray(out)) {
    parts.unshift(`【批量读取：${out.stage}；只提供条款，不代表已执行、已验证或已授权】\n`);
    for (const e of out.references) parts.push(`\n【专项说明 ${e.file}】\n${e.text}\n`);
  }
  process.stdout.write(parts.join(''));
}

if (require.main === module) {
  try { main(process.argv.slice(2)); }
  catch (e) { console.error(e.message); process.exitCode = 1; }
}
module.exports = { loadManifest, select, content, parse, readBatch };
