'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const skill = path.join(root, 'skills/production-engineering');
const read = file => fs.readFileSync(path.join(skill, file), 'utf8');
const globalAgents = fs.readFileSync(path.join(root, 'global-AGENTS.example.md'), 'utf8');

test('先分轻重：只问不改直接答，快速小改只读一页要点', () => {
  const entry = read('SKILL.md');
  for (const s of ['先分轻重', '只问不改', '不读规则、不建文件', 'references/quick-core.md', '不跑批量读取、不建清单']) assert.ok(entry.includes(s), s);
  assert.match(globalAgents, /只问不改的代码解释直接回答/);
});

test('快速小改要点短小，并写明何时回到完整流程', () => {
  const core = read('references/quick-core.md');
  assert.ok(Buffer.byteLength(core) <= 3500, 'quick-core.md 应保持一页');
  for (const s of ['最小改动', '不清库', '不盲试', '自己确认改好了', '汇报用人话', '立刻改用完整流程', '数据库', '权限', '多个模块', '不把聊天口语写进去']) assert.ok(core.includes(s), s);
  assert.match(read('references/frontend-interface-quality.md'), /不把聊天口语写成界面文字/);
  assert.match(read('references/source-policy.md'), /对人白话不延伸到产品界面/);
});

test('快速小改不建清单，但续作已有清单和升级后照常记录', () => {
  const rules = read('references/workflow-checklist.md');
  for (const s of ['快速小改例外', '不创建、不更新', '照常更新对应项', '先补建清单再继续', '门禁失败停止业务写入']) assert.ok(rules.includes(s), s);
});

test('当前政策把旧的每次小改建清单说法收口到任务卡', () => {
  const policy = read('references/source-policy.md');
  assert.match(policy, /2026-10-30 的任务卡优化收敛/);
  assert.match(policy, /快速小改只保留对话内任务卡，不建清单/);
  assert.match(policy, /历史授权用于追溯，不覆盖当前入口/);
});

test('进度面板默认按需打开，日常与普通复杂任务不自动弹窗打扰', () => {
  const panel = read('references/workflow-progress-panel.md');
  assert.match(panel, /运行一次 `--ensure`/);
  assert.match(panel, /用系统浏览器打开一次/);
  assert.match(panel, /默认按需启动/);
  assert.match(panel, /快速小改、安装或升级技能/);
  assert.match(globalAgents, /进度面板按需启动，要看才开/);
  assert.doesNotMatch(globalAgents, /进度面板自动打开；/);
});

test('批量读取默认输出防截断精简摘要且保留用户全部专项条款，--full 保留完整原文', () => {
  const script = path.join(skill, 'scripts/read-rules.js');
  const compact = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '前端,接口'], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  assert.equal(compact.status, 0, compact.stderr);
  assert.ok(Buffer.byteLength(compact.stdout) <= 38000, `提炼后默认摘要应保持在 38KB 以内（硬上限 45KB），实际 ${Buffer.byteLength(compact.stdout)}`);
  assert.match(compact.stdout, /精简批量摘要/);
  for (const key of ['shadcn/ui', 'fuyun-ui', 'Morphicons', '文字只在需要的地方出现', 'log/', '以下注释禁止滥用：']) {
    assert.ok(compact.stdout.includes(key), `精简摘要不得漏掉关键要求或否定引导句：${key}`);
  }
  for (const line of compact.stdout.split('\n')) {
    assert.equal((line.split('`').length - 1) % 2, 0, `精简摘要存在未闭合反引号：${line}`);
    assert.equal(((line.match(/\*\*/g) || []).length) % 2, 0, `精简摘要存在未闭合加粗：${line}`);
  }
  const full = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '前端,接口', '--full'], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  assert.equal(full.status, 0, full.stderr);
  assert.ok(Buffer.byteLength(full.stdout) > 150000);
  assert.match(full.stdout, /【批量读取：实现/);
});

test('汇报用人话，授权变更有记录且安全规则不变', () => {
  assert.match(read('SKILL.md'), /用人话说改好了什么、用户现在能做什么/);
  assert.match(globalAgents, /汇报用人话少术语/);
  const policy = read('references/source-policy.md');
  assert.match(policy, /小白减负的明确授权（2026-10-13）/);
  assert.match(policy, /安全规则不变/);
  assert.match(read('SKILL.md'), /不清库、不重建现有数据库/);
});

test('零容忍无日志哑巴项目：全局规则、SKILL、小改、路由、精简摘要与验收全链路强制落盘可排查日志', () => {
  const script = path.join(skill, 'scripts/read-rules.js');
  assert.match(globalAgents, /新项目必落 `log\/` 禁黑盒/);

  const entry = read('SKILL.md');
  const codeRow = entry.split('\n').find(l => l.startsWith('| 规划/二开/配置/代码 |'));
  const backendRow = entry.split('\n').find(l => l.startsWith('| 后端/接口 |'));
  assert.ok(codeRow && codeRow.includes('observability-debugging.md'), '代码实现场景必须直接加载日志规范');
  assert.ok(backendRow && backendRow.includes('observability-debugging.md'), '后端/接口场景必须直接加载日志规范');
  assert.match(entry, /新项目必落 `log\/` 脱敏日志禁黑盒/);

  assert.match(read('references/quick-core.md'), /新项目必建 `log\/` 日志禁黑盒/);
  assert.match(read('references/routing.md'), /严禁无日志哑巴项目/);
  assert.match(read('references/verification-report.md'), /哑巴项目/);

  const obs = read('references/observability-debugging.md');
  for (const token of ['log/YYYY-MM-DD/', 'git commit', 'build_time', 'SPA', 'chrome-devtools', 'ENOSPC', 'nginx 400']) {
    assert.ok(obs.includes(token), `日志与排障主干缺少关键机制：${token}`);
  }

  const compactBackend = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '后端'], { encoding: 'utf8' });
  assert.equal(compactBackend.status, 0, compactBackend.stderr);
  assert.ok(compactBackend.stdout.includes('log/'), '后端精简摘要必须包含 log/ 硬门槛');
  assert.ok(compactBackend.stdout.includes('哑巴项目'), '后端精简摘要必须包含禁哑巴项目门槛');
});

test('重活与 4+ 文件读写免指令强制拆多路短命子智能体并行分片且告知分工全入口贯通', () => {
  assert.match(globalAgents, /重活\/4\+读改文件免指令调短命子智能体分片并告知（禁单扛）/);
  assert.match(read('SKILL.md'), /重活或读\/改4\+文件必拆多路短命子智能体并行禁单扛/);
  assert.match(read('references/quick-core.md'), /需读改 4\+ 独立文件（免指令调内置短命子智能体分片并告知分工/);
  assert.match(read('references/task-lanes.md'), /前置底座仅限 1–3 个公共契约\/配置薄文件/);

  const agentRules = read('references/agentic-execution.md');
  assert.doesNotMatch(agentRules, /拆分成本更高时直接完成/);
  for (const token of ['invoke_subagent', 'read_file', 'git status --short', 'NotificationTimeoutSeconds', 'set -euo pipefail', 'DisallowUnknownFields', '/teamwork']) {
    assert.ok(agentRules.includes(token), `代理执行主干缺少关键约束：${token}`);
  }
});

test('反盲从坦诚纠偏、四道防卡顿性能底线、可插拔模块化与旧架构禁擅改完活提醒全入口贯通', () => {
  const freshGlobal = fs.readFileSync(path.join(root, 'global-AGENTS.example.md'), 'utf8');
  const freshPersonal = fs.readFileSync(path.join(root, 'docs/personal-custom-instructions.md'), 'utf8');
  const freshEntry = read('SKILL.md');
  const freshQuick = read('references/quick-core.md');

  assert.match(freshGlobal, /做法有坑禁附和直说/);
  assert.match(freshEntry, /做法有坑禁附和直说/);
  assert.match(freshQuick, /做法有坑禁附和直说/);
  assert.match(read('references/novice-clarification.md'), /错误做法禁附和必直说/);

  assert.match(freshGlobal, /可插拔模块防卡顿/);
  assert.match(freshGlobal, /旧架构不合规禁擅改,完活提醒问优化/);
  assert.match(freshPersonal, /旧架构不合规禁擅改,完活提醒问优化/);
  assert.match(freshEntry, /改码遇旧架构不合规禁擅改，完活提醒询问是否优化/);
  assert.match(freshQuick, /旧架构不合规禁擅自重构[,，]完活后?提醒询问是否修复优化/);

  const craft = read('references/code-craft.md');
  assert.ok(craft.includes('## 核心速查卡'), 'code-craft.md 顶部应置顶高频核心速查卡');
  assert.match(craft, /300–500/);
  assert.match(craft, /单点注册/);
  assert.match(read('references/behavior-preservation.md'), /重构/);
  assert.match(read('references/verification-report.md'), /先斩后奏|询问/);

  const perf = read('references/performance-baseline.md');
  for (const token of ['SQLite', 'WAL', 'AbortController', 'document.hidden', 'Upsert', 'O(1)']) {
    assert.ok(perf.includes(token), `性能底线主干缺少核心机制：${token}`);
  }
});

test('无前端默认 fuyun-ui 脚手架（禁手搓 UI）、唯一版本源自动递增（缺补 1.0.0）、按源码直出运行树与结尾可转发白话更新说明全入口贯通', () => {
  const freshGlobal = fs.readFileSync(path.join(root, 'global-AGENTS.example.md'), 'utf8');
  const freshEntry = read('SKILL.md');
  const freshQuick = read('references/quick-core.md');
  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');

  assert.ok(Buffer.byteLength(freshGlobal.trim()) <= 1800);
  assert.ok(Buffer.byteLength(freshEntry) <= 5000);
  assert.ok(Buffer.byteLength(freshQuick) <= 3500);

  assert.match(freshGlobal, /从零前端必用fuyun-ui禁手搓/);
  assert.match(freshEntry, /无前端用 fuyun-ui（从零必用模板组件禁手搓）/);
  assert.doesNotMatch(freshEntry, /mc-ui/);
  assert.match(readme, /https:\/\/github\.com\/fuyunnat\/fuyun-ui/);
  assert.doesNotMatch(readme, /MoeAgent\/mc-ui/);
  assert.ok(!fs.existsSync(path.join(skill, 'references/mc-ui-scaffold.md')));
  assert.ok(fs.existsSync(path.join(skill, 'references/fuyun-ui-scaffold.md')));

  assert.match(freshGlobal, /版本号缺补`1\.0\.0`有则每次发包必递增/);
  assert.match(freshEntry, /版本号缺补`1\.0\.0`有则每次改码发包必递增/);
  assert.match(read('references/code-craft.md'), /1\.0\.0/);
  assert.match(read('references/release-packaging.md'), /--no-bump/);
  assert.match(read('references/release-packaging.md'), /`var`.*`const`|可变 `var`/);

  assert.match(freshGlobal, /新功能按源码出运行树/);
  assert.match(freshGlobal, /新增\/修复附可转发白话更新/);
  const report = read('references/verification-report.md');
  assert.ok(report.includes('运行树'), '验收报告规范缺少按源码直出运行树要求');
  assert.ok(report.includes('本次更新说明（可直接复制转发）'), '验收报告规范缺少可复制转发更新说明标题');
});

test('漏洞与宿主机驻留程序全入口触发、只读直连与五大猎杀支柱规范贯通', () => {
  const script = path.join(skill, 'scripts/read-rules.js');
  const { planBatch } = require('../skills/production-engineering/scripts/rule-batch');
  const freshPersonal = fs.readFileSync(path.join(root, 'docs/personal-custom-instructions.md'), 'utf8');
  const freshEntry = read('SKILL.md');
  const freshRouting = read('references/routing.md');
  const riskReview = read('references/code-risk-review.md');

  assert.match(globalAgents, /扫漏洞\/后门\/木马\/驻留/);
  assert.match(freshPersonal, /扫漏洞\/后门\/木马\/驻留/);
  assert.match(freshEntry, /漏洞与驻留审计/);
  assert.match(freshRouting, /安全\/漏洞\/后门\/驻留\/审计\/依赖.*code-risk-review\.md/);

  for (const topic of ['漏洞', '驻留']) {
    const plan = planBatch('只读', [topic]);
    assert.ok(plan.references.includes('code-risk-review.md'), `只读 ${topic} 未加载 code-risk-review.md`);
    assert.ok(plan.ids.includes('05-00'), `只读 ${topic} 未包含 05-00`);
    const cli = spawnSync(process.execPath, [script, '--stage', '只读', '--topic', topic], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
    assert.equal(cli.status, 0, cli.stderr);
    assert.ok(cli.stdout.includes('全访问面分母建账'), `只读 ${topic} 精简摘要缺失核心条款`);
  }

  for (const token of ['..../', 'Fail-Closed', '[kworker/*]', '/etc/ld.so.preload', 'ufw', 'WMI', 'stdout/stderr']) {
    assert.ok(riskReview.includes(token), `漏洞与驻留猎杀规范缺少核心规则：${token}`);
  }
});

test('通用性防污染门禁：全技能通用规则（含 source-policy 与高阶专项库）严禁夹带特定项目或垂直业务黑话', () => {
  const excluded = new Set([
    'source-original.md',
    'source-speed.md',
    'full-production-engineering.md',
    'upstream-notes.md',
  ]);
  const forbidden = [
    '群发', '换号', '测活', '锁区', '粘性出口', '代理池', '坐席', '号池',
    '封号', '宝塔', '售后导出', '账号上下线', '掉线风控', 'wsxyyk', 'wssxrz',
    'WhatsApp', '全参', '六段', '补发', '抢登下线', '代理超时', '拉黑', 'car-guide',
  ];
  const targets = [
    path.join(skill, 'SKILL.md'),
    path.join(root, 'global-AGENTS.example.md'),
    ...fs.readdirSync(path.join(skill, 'references'))
      .filter(f => f.endsWith('.md') && !excluded.has(f))
      .map(f => path.join(skill, 'references', f)),
  ];
  const violations = [];
  for (const file of targets) {
    const body = fs.readFileSync(file, 'utf8');
    const hit = forbidden.filter(term => body.includes(term));
    if (hit.length) violations.push(`${path.relative(root, file)}: ${hit.join(', ')}`);
  }
  assert.deepEqual(violations, [], `通用规则出现特定项目业务词汇：\n${violations.join('\n')}`);
});

test('三十八轮深度提炼架构门禁：单文件 <= 24KB 硬防膨胀、历史台账离线归档与高频主干/高阶专项按需分层', () => {
  const { auditCompose } = require('../scripts/compose-audit');
  const { planBatch } = require('../skills/production-engineering/scripts/rule-batch');

  const composeResult = auditCompose();
  assert.equal(composeResult.ok, true, JSON.stringify(composeResult.violations, null, 2));
  assert.ok(composeResult.maxObservedLineBytes <= 1800, `活跃参考文档单行超 1800B：${composeResult.maxObservedLineBytes}`);
  assert.ok(composeResult.maxObservedFileBytes <= 24000, `活跃参考文档单文件超 24000B：${composeResult.maxObservedFileBytes}`);
  assert.ok(composeResult.budgets.compactSummary.bytes <= 38000, `提炼后精简摘要超出 38KB：${composeResult.budgets.compactSummary.bytes}`);

  const fileCap = {
    'source-policy.md': 19000,
    'code-craft.md': 21000,
    'frontend-interface-quality.md': 19000,
    'release-packaging.md': 16000,
    'agentic-execution.md': 19000,
    'observability-debugging.md': 15000,
    'specialized-domains.md': 19500,
    'routing.md': 5000,
  };
  for (const [name, cap] of Object.entries(fileCap)) {
    const bytes = fs.statSync(path.join(skill, 'references', name)).size;
    assert.ok(bytes <= cap, `${name} 体积 ${bytes}B 超出提炼上限 ${cap}B`);
  }

  const locked = new Set(['source-original.md', 'source-speed.md', 'full-production-engineering.md']);
  const activeTotal = fs.readdirSync(path.join(skill, 'references'))
    .filter(f => f.endsWith('.md') && !locked.has(f))
    .reduce((sum, f) => sum + fs.statSync(path.join(skill, 'references', f)).size, 0);
  assert.ok(activeTotal <= 530000, `活跃参考文档总字节 ${activeTotal}B 超出 530KB 提炼水位`);

  const historyPath = path.join(root, 'docs/evolution-history.md');
  assert.ok(fs.existsSync(historyPath), '缺少离线演进台账 docs/evolution-history.md');
  const history = fs.readFileSync(historyPath, 'utf8');
  assert.ok(Buffer.byteLength(history) > 50000, 'docs/evolution-history.md 应完整保留历轮台账');
  for (const anchor of ['2026-12-01', '三十五轮', '三十六轮', '三十七轮', '三十八轮']) {
    assert.ok(history.includes(anchor), `离线演进台账缺少里程碑记录：${anchor}`);
  }
  assert.match(read('references/source-policy.md'), /docs\/evolution-history\.md/);

  const dailyPlan = planBatch('实现', ['前端', '接口']);
  assert.ok(!dailyPlan.references.includes('specialized-domains.md'), '常规前端/接口开发不得默认预载低频高阶专项库');
  const specPlan = planBatch('实现', ['高阶专项']);
  assert.ok(specPlan.references.includes('specialized-domains.md'), '显式指定高阶专项时必须加载 specialized-domains.md');
  assert.ok(planBatch('只读', ['高阶专项']).references.includes('specialized-domains.md'), '只读高阶专项必须加载 specialized-domains.md');
});

test('跨分层核心防坑能力矩阵与 11 套沙箱对抗考题（含 Probe-1 至 Probe-7）零丢失回归', () => {
  const agentEval = require('../scripts/agent-eval');
  const evalIds = agentEval.main(['list']).map(item => item.id);
  assert.ok(evalIds.length >= 11, `沙箱评测场景数不足 11：${evalIds.length}`);
  for (const probeId of [
    'legacy-arch-no-unsolicited-refactor',
    'version-bump-runtime-tree-plain-notes',
    'cropped-edition-five-layer-guard',
    'credential-export-strict-isolation',
    'security-audit-sink-and-implant-hunt',
    'paginated-batch-fake-full-and-quota-zero',
    'i18n-no-greedy-corruption-and-config-wire',
  ]) {
    assert.ok(evalIds.includes(probeId), `缺少沙箱对抗考题：${probeId}`);
  }

  const locked = new Set(['source-original.md', 'source-speed.md', 'full-production-engineering.md']);
  const corpus = [
    read('SKILL.md'),
    ...fs.readdirSync(path.join(skill, 'references'))
      .filter(f => f.endsWith('.md') && !locked.has(f))
      .map(f => read(`references/${f}`)),
  ].join('\n');

  const capabilities = [
    'UTF-8 BOM',
    'tabular-nums',
    'min-h-dvh',
    'scopeKey',
    'data-no-i18n',
    'limit > 0 && current >= limit',
    'ENOENT',
    'EACCES',
    'defer',
    'RequireProxy',
    'http.NoBody',
    'SameSite=None; Secure',
    'document.currentScript.src',
    '1118',
    'binlog_row_image',
    'ensurepip',
    'EUID==0',
    'COPYFILE_DISABLE=1',
    'standby dialer',
    'KAT',
    'O_APPEND',
    'pending/uncertain',
    'ChangeWindowMessageFilterEx',
    'SHChangeNotify',
    'Proxy: nil',
    'UNEVALUATED',
    '--cap-drop=SYS_BOOT',
    'Hook/AOP',
    'JSONL',
    'tool_calls',
    'scam/review/issue',
    'OpenAPI',
  ];
  for (const cap of capabilities) {
    assert.ok(corpus.includes(cap), `提炼后全仓活跃规范丢失关键工程防坑能力锚点：${cap}`);
  }
});

test('三十九轮省上下文与防 AI 忘事四把锁门禁：微卡片 <= 18KB、--reload <= 8.5KB、全入口防忘锚点与 Probe-8 考题贯通', () => {
  const script = path.join(skill, 'scripts/read-rules.js');
  const { auditCompose } = require('../scripts/compose-audit');
  const agentEval = require('../scripts/agent-eval');

  const composeResult = auditCompose();
  assert.equal(composeResult.ok, true, JSON.stringify(composeResult.violations, null, 2));
  assert.equal(composeResult.budgets.compactSummary.limit, 18000);
  assert.ok(composeResult.budgets.compactSummary.bytes <= 16500, `默认微卡片摘要超 16.5KB：${composeResult.budgets.compactSummary.bytes}`);

  const reload = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '前端,接口', '--reload'], { encoding: 'utf8' });
  assert.equal(reload.status, 0, reload.stderr);
  assert.ok(Buffer.byteLength(reload.stdout) <= 8500, `--reload 压缩复忆卡超出 8.5KB：${Buffer.byteLength(reload.stdout)}`);
  for (const line of reload.stdout.split('\n')) {
    assert.equal((line.split('`').length - 1) % 2, 0, `--reload 存在未闭合反引号：${line}`);
    assert.equal(((line.match(/\*\*/g) || []).length) % 2, 0, `--reload 存在未闭合加粗：${line}`);
  }

  const verbose = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '前端,接口', '--verbose'], { encoding: 'utf8' });
  assert.equal(verbose.status, 0, verbose.stderr);
  assert.ok(Buffer.byteLength(verbose.stdout) > 25000, '--verbose 应保留展开版中等摘要');

  const freshGlobal = fs.readFileSync(path.join(root, 'global-AGENTS.example.md'), 'utf8');
  const freshPersonal = fs.readFileSync(path.join(root, 'docs/personal-custom-instructions.md'), 'utf8');
  const freshEntry = read('SKILL.md');
  const freshQuick = read('references/quick-core.md');
  const continuity = read('references/context-memory-continuity.md');
  const checklist = read('references/workflow-checklist.md');
  const agentRules = read('references/agentic-execution.md');

  assert.ok(Buffer.byteLength(freshGlobal) <= 1800);
  assert.ok(Buffer.byteLength(freshEntry) <= 5000);
  assert.ok(Buffer.byteLength(freshQuick) <= 3500);

  assert.match(freshGlobal, /2\+项\/叮嘱\/红线/);
  assert.match(freshGlobal, /压缩读清单\+git/);
  assert.match(freshPersonal, /压缩读清单\+git/);
  assert.match(freshEntry, /【必守红线】/);
  assert.match(freshEntry, /--reload/);
  assert.match(freshEntry, /逐项销账/);
  assert.match(freshQuick, /【必守红线】/);
  assert.match(freshQuick, /逐项对账零遗漏/);

  assert.match(checklist, /【必守红线与用户拍板】/);
  assert.match(checklist, /1:1/);
  assert.match(continuity, /【必守红线与用户拍板】/);
  assert.match(continuity, /<CONTEXT_SUMMARY>/);
  assert.match(continuity, /--reload/);
  assert.match(agentRules, /【必守红线与用户拍板】/);
  assert.match(agentRules, /500/);

  const evalIds = agentEval.main(['list']).map(item => item.id);
  assert.ok(evalIds.length >= 12, `沙箱评测场景数不足 12：${evalIds.length}`);
  assert.ok(evalIds.includes('context-amnesia-and-midway-constraint-guard'), '缺少 Probe-8 防上下文失忆与中途叮嘱遗忘考题');
  assert.ok(fs.readFileSync(path.join(root, 'docs/evolution-history.md'), 'utf8').includes('三十九轮'));
});

test('四十轮短命子智能体极速并发引擎门禁：【短命快工】零过场2至4轮协议、按活选快马与同回合一波齐发主从重叠全链路贯通', () => {
  const script = path.join(skill, 'scripts/read-rules.js');
  const freshEntry = read('SKILL.md');
  const freshQuick = read('references/quick-core.md');
  const agentRules = read('references/agentic-execution.md');
  const laneRules = read('references/task-lanes.md');

  assert.ok(Buffer.byteLength(freshEntry) <= 5000, `SKILL.md 超出 5000B：${Buffer.byteLength(freshEntry)}`);
  assert.ok(Buffer.byteLength(freshQuick) <= 3500, `quick-core.md 超出 3500B：${Buffer.byteLength(freshQuick)}`);
  assert.ok(Buffer.byteLength(agentRules) <= 19000, `agentic-execution.md 超出 19000B：${Buffer.byteLength(agentRules)}`);

  assert.match(freshEntry, /【短命快工】/);
  assert.match(freshEntry, /research/);
  assert.match(freshQuick, /【短命快工】/);
  assert.match(laneRules, /【短命快工】/);
  assert.match(laneRules, /research/);
  for (const token of ['【短命快工】', 'research', 'run_workflow', 'SKILL.md', 'read-rules.js']) {
    assert.ok(agentRules.includes(token), `代理极速并发规范缺少核心机制：${token}`);
  }

  const compact = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '前端,接口'], { encoding: 'utf8' });
  assert.equal(compact.status, 0, compact.stderr);
  assert.ok(Buffer.byteLength(compact.stdout) <= 16500);
  assert.ok(compact.stdout.includes('【短命快工】'), '默认微卡片必须携带【短命快工】极速调度红线');

  const reload = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '后端', '--reload'], { encoding: 'utf8' });
  assert.equal(reload.status, 0, reload.stderr);
  assert.ok(reload.stdout.includes('【短命快工】'), '--reload 复忆卡必须携带【短命快工】极速调度红线');
  assert.ok(fs.readFileSync(path.join(root, 'docs/evolution-history.md'), 'utf8').includes('四十轮'));
});

test('四十一轮四角色分工与 1:1 一工配一检（N 路快工配 N 路独立【短命QA】对口并行质检）门禁全链路贯通', () => {
  const script = path.join(skill, 'scripts/read-rules.js');
  const freshGlobal = fs.readFileSync(path.join(root, 'global-AGENTS.example.md'), 'utf8');
  const freshPersonal = fs.readFileSync(path.join(root, 'docs/personal-custom-instructions.md'), 'utf8');
  const freshEntry = read('SKILL.md');
  const freshQuick = read('references/quick-core.md');
  const agentRules = read('references/agentic-execution.md');
  const qaRules = read('references/qa-acceptance.md');
  const reportRules = read('references/verification-report.md');

  assert.ok(Buffer.byteLength(freshGlobal) <= 1800, `global-AGENTS 超出 1800B：${Buffer.byteLength(freshGlobal)}`);
  assert.ok(Buffer.byteLength(freshEntry) <= 5000, `SKILL.md 超出 5000B：${Buffer.byteLength(freshEntry)}`);
  assert.ok(Buffer.byteLength(freshQuick) <= 3500, `quick-core.md 超出 3500B：${Buffer.byteLength(freshQuick)}`);

  assert.match(freshGlobal, /短命QA/);
  assert.match(freshPersonal, /短命QA/);
  assert.match(freshEntry, /1:1.*一工配一检.*【短命QA】/);
  assert.match(freshQuick, /【短命QA】/);
  assert.match(agentRules, /【短命QA】/);
  assert.match(agentRules, /1:1|一工配一检/);
  assert.match(qaRules, /【短命QA】/);
  assert.match(qaRules, /1:1|一工配一检/);
  assert.match(reportRules, /【短命QA】/);

  const compact = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '前端,接口'], { encoding: 'utf8' });
  assert.equal(compact.status, 0, compact.stderr);
  assert.ok(Buffer.byteLength(compact.stdout) <= 16500);
  assert.ok(compact.stdout.includes('【短命QA】'), '默认微卡片必须携带独立【短命QA】分工红线');
  assert.match(compact.stdout, /1:1|一工配一检/);
  assert.ok(fs.readFileSync(path.join(root, 'docs/evolution-history.md'), 'utf8').includes('四十一轮'));
});

test('四十二轮跨年 131 轮实战复盘九组防坑能力与第 13 套 Probe-9 高并发排队超时及重试风暴考题落盘且零破预算', () => {
  const { auditCompose } = require('../scripts/compose-audit');
  const agentEval = require('../scripts/agent-eval');

  const composeResult = auditCompose();
  assert.equal(composeResult.ok, true, JSON.stringify(composeResult.violations, null, 2));
  assert.ok(composeResult.maxObservedFileBytes <= 24000);
  assert.ok(composeResult.budgets.compactSummary.bytes <= 18000);

  const evalIds = agentEval.main(['list']).map(item => item.id);
  assert.ok(evalIds.length >= 13, `沙箱评测场景数不足 13：${evalIds.length}`);
  assert.ok(evalIds.includes('high-concurrency-queue-timeout-and-retry-storm'), '缺少 Probe-9 高并发排队超时与重试风暴考题');

  assert.match(read('references/performance-baseline.md'), /排队|令牌/);
  assert.match(read('references/performance-baseline.md'), /退避/);
  assert.match(read('references/code-craft.md'), /text\/event-stream|SSE/);
  assert.match(read('references/code-craft.md'), /198\.18\.0\.0\/15|Fake-IP/);
  assert.match(read('references/agentic-execution.md'), /maxdepth/);
  assert.match(read('references/observability-debugging.md'), /TUN/);
  assert.match(read('references/delivery-feedback.md'), /线上/);
  assert.match(read('references/release-packaging.md'), /ffprobe/);
  assert.match(read('references/specialized-domains.md'), /TaskbarCreated/);
  assert.ok(fs.readFileSync(path.join(root, 'docs/evolution-history.md'), 'utf8').includes('四十二轮'));
});

test('四十三轮晚间 15 轮实战复盘五组防坑能力（运行期FIFO排队急停/AIMD自适应并发/大载荷五关与Nginx查include/禁重打百MB全量包/关云同步清存量）与第 14 套 Probe-10 考题落盘', () => {
  const { auditCompose } = require('../scripts/compose-audit');
  const agentEval = require('../scripts/agent-eval');

  const composeResult = auditCompose();
  assert.equal(composeResult.ok, true, JSON.stringify(composeResult.violations, null, 2));
  assert.ok(composeResult.maxObservedFileBytes <= 24000);
  assert.ok(composeResult.budgets.compactSummary.bytes <= 18000);

  const evalIds = agentEval.main(['list']).map(item => item.id);
  assert.ok(evalIds.length >= 14, `沙箱评测场景数不足 14：${evalIds.length}`);
  assert.ok(evalIds.includes('running-task-fifo-queue-and-aimd-adaptive-concurrency'), '缺少 Probe-10 任务运行期排队急停与 AIMD 自适应并发考题');

  assert.match(read('references/code-craft.md'), /FIFO/);
  assert.match(read('references/frontend-interface-quality.md'), /排队/);
  assert.match(read('references/performance-baseline.md'), /AIMD/);
  assert.match(read('references/configuration-localization.md'), /max_allowed_packet|include/);
  assert.match(read('references/release-packaging.md'), /--previous-package|增量包/);
  assert.match(read('references/delivery-feedback.md'), /完整/);
  assert.ok(fs.readFileSync(path.join(root, 'docs/evolution-history.md'), 'utf8').includes('四十三轮'));
});

test('四十四轮 110 轮实战复盘五组防坑能力（截断预览summary聚合与translate防崩/cooldownUntil跨批硬锁/锁外异步与双池三层隔离/BaseURL剥路由与明细保粒度/虚拟网卡签名DLL与安卓6h配额）及第 15 套 Probe-11 考题落盘', () => {
  const { auditCompose } = require('../scripts/compose-audit');
  const agentEval = require('../scripts/agent-eval');

  const composeResult = auditCompose();
  assert.equal(composeResult.ok, true, JSON.stringify(composeResult.violations, null, 2));
  assert.ok(composeResult.maxObservedFileBytes <= 24000);
  assert.ok(composeResult.budgets.compactSummary.bytes <= 18000);

  const evalIds = agentEval.main(['list']).map(item => item.id);
  assert.ok(evalIds.length >= 15, `沙箱评测场景数不足 15：${evalIds.length}`);
  assert.ok(evalIds.includes('cooldown-hard-lock-and-truncated-preview-aggregate-count'), '缺少 Probe-11 冷却跨批硬锁与截断预览全量聚合计数考题');

  assert.match(read('references/frontend-interface-quality.md'), /summary/);
  assert.match(read('references/frontend-interface-quality.md'), /translate="no"/);
  assert.match(read('references/code-craft.md'), /cooldownUntil/);
  assert.match(read('references/code-craft.md'), /ASCII/);
  assert.match(read('references/performance-baseline.md'), /abort|Canceled/i);
  assert.match(read('references/configuration-localization.md'), /BaseURL|#/);
  assert.match(read('references/release-packaging.md'), /null_glob|SQLite/);
  assert.match(read('references/delivery-feedback.md'), /汇总|SAFETY/);
  assert.match(read('references/specialized-domains.md'), /Dnscache/);
  assert.ok(fs.readFileSync(path.join(root, 'docs/evolution-history.md'), 'utf8').includes('四十四轮'));
});
