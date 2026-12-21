'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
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

test('防幽灵复活回归 A：仅 .gemini 存活时只同步 antigravity，且未设 CODEX_HOME 时任务状态落盘不创建 .codex', t => {
  const home = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'fuyunsk-sync-only-gemini-')));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));

  const agySkill = path.join(home, '.gemini', 'config', 'skills', 'production-engineering');
  const agyRule = path.join(home, '.gemini', 'GEMINI.md');
  fs.mkdirSync(agySkill, { recursive: true });
  fs.writeFileSync(path.join(agySkill, 'SKILL.md'), '# 旧占位\n');
  fs.writeFileSync(agyRule, '# 仅保留 Antigravity\n');

  const applied = runSync({ mode: '--apply', home });
  assert.deepEqual(applied.applied.map(item => item.client), ['antigravity']);
  assert.ok(applied.backupRoot.startsWith(path.join(home, '.gemini', 'backups', 'sync-')));
  assert.equal(fs.existsSync(applied.backupRoot), true);
  assert.equal(fs.existsSync(path.join(home, '.codex')), false);
  assert.equal(fs.existsSync(path.join(home, '.cursor')), false);
  assert.equal(fs.existsSync(path.join(home, '.agents')), false);

  const storageScript = path.resolve(__dirname, '../skills/production-engineering/scripts/task-state-storage.js');
  const childEnv = { ...process.env, HOME: home, USERPROFILE: home };
  delete childEnv.CODEX_HOME;
  const probe = spawnSync(
    process.execPath,
    [
      '-e',
      `const storage = require(${JSON.stringify(storageScript)});
       const stateFile = storage.externalStatePath(${JSON.stringify(path.join(home, 'sample-repo'))});
       storage.writePrivateText(stateFile, '# 任务状态防复活验证\\n');
       process.stdout.write(stateFile);`,
    ],
    { env: childEnv, encoding: 'utf8' }
  );
  assert.equal(probe.status, 0, probe.stderr);
  assert.ok(probe.stdout.startsWith(path.join(home, '.gemini', 'task-states')));
  assert.equal(fs.existsSync(probe.stdout), true);
  assert.equal(fs.existsSync(path.join(home, '.codex')), false);
});

test('防幽灵复活回归 B：仅 .cursor 存活时只同步 cursor，备份落入 .cursor/backups/ 且不创建 .gemini 或 .codex', t => {
  const home = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'fuyunsk-sync-only-cursor-')));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));

  const cursorSkill = path.join(home, '.cursor', 'skills', 'production-engineering');
  const cursorRule = path.join(home, '.cursor', 'rules', 'production-engineering.mdc');
  fs.mkdirSync(cursorSkill, { recursive: true });
  fs.mkdirSync(path.dirname(cursorRule), { recursive: true });
  fs.writeFileSync(path.join(cursorSkill, 'SKILL.md'), '# 旧占位\n');
  fs.writeFileSync(cursorRule, '# Cursor 本地规则\n');

  const applied = runSync({ mode: '--apply', home });
  assert.deepEqual(applied.applied.map(item => item.client), ['cursor']);
  assert.ok(applied.backupRoot.startsWith(path.join(home, '.cursor', 'backups', 'sync-')));
  assert.equal(fs.existsSync(applied.backupRoot), true);
  assert.equal(fs.existsSync(path.join(home, '.gemini')), false);
  assert.equal(fs.existsSync(path.join(home, '.codex')), false);
  assert.equal(fs.existsSync(path.join(home, '.agents')), false);
  assert.ok(fs.readFileSync(cursorRule, 'utf8').includes('工程技能：`$production-engineering`'));
});
