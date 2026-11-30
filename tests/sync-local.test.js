'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { runSync, inspectStatus } = require('../scripts/sync-local');

test('本机同步脚本可在隔离主目录中备份并更新三端技能与覆盖规则', t => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'fuyunsk-sync-test-'));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));

  const agySkill = path.join(home, '.gemini', 'config', 'skills', 'production-engineering');
  const agyRule = path.join(home, '.gemini', 'GEMINI.md');
  const codexSkill = path.join(home, '.codex', 'skills', 'production-engineering');
  const codexRule = path.join(home, '.codex', 'AGENTS.md');
  const codexOverride = path.join(home, '.codex', 'AGENTS.override.md');

  fs.mkdirSync(agySkill, { recursive: true });
  fs.mkdirSync(codexSkill, { recursive: true });
  fs.writeFileSync(path.join(agySkill, 'SKILL.md'), '# 旧占位\n');
  fs.writeFileSync(path.join(codexSkill, 'SKILL.md'), '# 旧占位\n');
  fs.writeFileSync(agyRule, '# 我的个人习惯\n保持礼貌。\n\n<!-- production-engineering:auto:start -->\n旧块\n<!-- production-engineering:auto:end -->\n');
  fs.writeFileSync(codexRule, '# Codex 个人说明\n不要改无关配置。\n');
  fs.writeFileSync(codexOverride, '# 生效覆盖规则\n保留本行。\n');

  assert.ok(inspectStatus(home).targets.every(item => item.synced === false));
  const applied = runSync({ mode: '--apply', home });
  assert.equal(applied.applied.length, 2);
  assert.ok(fs.existsSync(applied.backupRoot));
  assert.ok(!applied.backupRoot.endsWith('.'));
  assert.ok(inspectStatus(home).targets.every(item => item.synced === true));

  const updatedAgyRule = fs.readFileSync(agyRule, 'utf8');
  assert.ok(updatedAgyRule.includes('# 我的个人习惯\n保持礼貌。'));
  assert.ok(updatedAgyRule.includes('工程技能：`production-engineering`'));
  const updatedOverride = fs.readFileSync(codexOverride, 'utf8');
  assert.ok(updatedOverride.includes('# 生效覆盖规则\n保留本行。'));
  assert.ok(updatedOverride.includes('工程技能：`$production-engineering`'));
});
