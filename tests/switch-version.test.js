'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { runSwitch, inspectStatus } = require('../scripts/switch-version');

test('一键切换与恢复脚本可在隔离主目录中应用新版并无损恢复旧版（含覆盖文件与合法目录名）', t => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'fuyunsk-switch-test-'));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));

  const agySkill = path.join(home, '.gemini', 'config', 'skills', 'production-engineering');
  const agyRule = path.join(home, '.gemini', 'GEMINI.md');
  const codexSkill = path.join(home, '.codex', 'skills', 'production-engineering');
  const codexRule = path.join(home, '.codex', 'AGENTS.md');
  const codexOverride = path.join(home, '.codex', 'AGENTS.override.md');

  fs.mkdirSync(agySkill, { recursive: true });
  fs.mkdirSync(codexSkill, { recursive: true });
  fs.writeFileSync(path.join(agySkill, 'SKILL.md'), '# 临时占位\n');
  fs.writeFileSync(path.join(codexSkill, 'SKILL.md'), '# 临时占位\n');
  fs.writeFileSync(agyRule, '# 我的个人习惯\n保持礼貌。\n\n<!-- production-engineering:auto:start -->\n旧块\n<!-- production-engineering:auto:end -->\n');
  fs.writeFileSync(codexRule, '# Codex 个人说明\n不要改无关配置。\n');
  fs.writeFileSync(codexOverride, '# 生效覆盖规则\n保留本行。\n');

  const applied = runSwitch({ mode: '--apply-current', home });
  assert.equal(applied.applied.length, 2);
  assert.ok(fs.existsSync(applied.backupRoot));
  assert.ok(!applied.backupRoot.endsWith('.'), 'Windows 兼容要求备份目录名不能以点号结尾');

  let status = inspectStatus(home);
  assert.ok(status.targets.every(item => item.version === 'current'));
  const updatedAgyRule = fs.readFileSync(agyRule, 'utf8');
  assert.ok(updatedAgyRule.includes('# 我的个人习惯\n保持礼貌。'));
  assert.ok(updatedAgyRule.includes('工程技能：`production-engineering`'));
  assert.ok(updatedAgyRule.includes('进度面板按需启动'));
  const updatedCodexRule = fs.readFileSync(codexRule, 'utf8');
  assert.ok(updatedCodexRule.includes('# Codex 个人说明'));
  assert.ok(updatedCodexRule.includes('工程技能：`$production-engineering`'));
  const updatedOverride = fs.readFileSync(codexOverride, 'utf8');
  assert.ok(updatedOverride.includes('# 生效覆盖规则\n保留本行。'));
  assert.ok(updatedOverride.includes('进度面板按需启动'));

  const restored = runSwitch({ mode: '--restore-legacy', home, ref: 'v1-before-refactor' });
  assert.equal(restored.ref, 'v1-before-refactor');
  assert.ok(!restored.backupRoot.endsWith('.'));
  status = inspectStatus(home);
  assert.ok(status.targets.every(item => item.version === 'legacy'));
  const legacyAgyRule = fs.readFileSync(agyRule, 'utf8');
  assert.ok(legacyAgyRule.includes('# 我的个人习惯\n保持礼貌。'));
  assert.ok(legacyAgyRule.includes('工程技能：`production-engineering`'));
  assert.ok(legacyAgyRule.includes('复杂或需要续作的工程任务才自动启动进度面板'));
  const legacyOverride = fs.readFileSync(codexOverride, 'utf8');
  assert.ok(legacyOverride.includes('复杂或需要续作的工程任务才自动启动进度面板'));
});
