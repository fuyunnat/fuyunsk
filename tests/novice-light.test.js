'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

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
  for (const s of ['最小改动', '不清库', '不盲试', '自己确认改好了', '汇报用人话', '立刻改用完整流程', '数据库', '权限', '多个模块']) assert.ok(core.includes(s), s);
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
  const { spawnSync } = require('node:child_process');
  const script = path.join(skill, 'scripts/read-rules.js');
  const compact = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '前端,接口'], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  assert.equal(compact.status, 0, compact.stderr);
  assert.ok(Buffer.byteLength(compact.stdout) <= 45000, `默认摘要应低于单次工具截断上限 45KB，实际 ${Buffer.byteLength(compact.stdout)}`);
  assert.match(compact.stdout, /精简批量摘要/);
  for (const key of ['shadcn/ui', 'mc-ui', 'Morphicons', '文字只在需要的地方出现', 'log/', '以下注释禁止滥用：']) {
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
