#!/usr/bin/env node
'use strict';

// 在重构后的新版与备份旧版之间安全切换本机已安装的技能和全局短规则。
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');

const repoRoot = path.resolve(__dirname, '..');
const markers = ['<!-- production-engineering:auto:start -->', '<!-- production-engineering:auto:end -->'];
const defaultLegacyRef = 'v1-before-refactor';
const fallbackLegacyRef = 'origin/backup/before-refactor-20261130';

const sha256 = buf => crypto.createHash('sha256').update(buf).digest('hex');

function parseArgs(argv) {
  const opts = { mode: '', home: os.homedir(), ref: '' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') { opts.help = true; continue; }
    if (a === '--status' || a === '--restore-legacy' || a === '--apply-current') {
      if (opts.mode) throw new Error('一次只能指定一种操作模式');
      opts.mode = a;
      continue;
    }
    if (a === '--home' || a === '--ref') {
      const val = argv[++i];
      if (!val || val.startsWith('--')) throw new Error(`参数缺少值：${a}`);
      if (a === '--home') {
        if (!path.isAbsolute(val)) throw new Error('--home 必须是绝对路径');
        opts.home = path.resolve(val);
      } else {
        opts.ref = val;
      }
      continue;
    }
    throw new Error(`未知参数：${a}`);
  }
  return opts;
}

function detectTargets(home) {
  return [
    {
      client: 'antigravity',
      skillDir: path.join(home, '.gemini', 'config', 'skills', 'production-engineering'),
      ruleFiles: [path.join(home, '.gemini', 'GEMINI.md')],
      plainSkillName: true,
    },
    {
      client: 'codex',
      skillDir: path.join(home, '.codex', 'skills', 'production-engineering'),
      ruleFiles: [
        path.join(home, '.codex', 'AGENTS.md'),
        path.join(home, '.codex', 'AGENTS.override.md'),
      ],
      plainSkillName: false,
    },
    {
      client: 'agents',
      skillDir: path.join(home, '.agents', 'skills', 'production-engineering'),
      ruleFiles: [
        path.join(home, '.codex', 'AGENTS.md'),
        path.join(home, '.codex', 'AGENTS.override.md'),
      ],
      plainSkillName: false,
    },
    {
      client: 'cursor',
      skillDir: path.join(home, '.cursor', 'skills', 'production-engineering'),
      ruleFiles: [path.join(home, '.cursor', 'rules', 'production-engineering.mdc')],
      plainSkillName: false,
    },
  ].filter(item => fs.existsSync(item.skillDir));
}

function mergeShortBlock(existingText, templateBlock, plainSkillName) {
  const block = plainSkillName
    ? templateBlock.trim().replaceAll('`$production-engineering`', '`production-engineering`')
    : templateBlock.trim();
  if (!existingText) return `${block}\n`;
  const first = existingText.indexOf(markers[0]);
  const last = existingText.lastIndexOf(markers[1]);
  if (first >= 0 && last > first) {
    const prefix = existingText.slice(0, first);
    const suffix = existingText.slice(last + markers[1].length);
    return `${prefix}${block}${suffix.startsWith('\n') ? suffix : `\n${suffix}`}`;
  }
  return `${existingText.trimEnd()}\n\n${block}\n`;
}

function resolveLegacyRef(preferredRef) {
  const candidates = preferredRef ? [preferredRef] : [defaultLegacyRef, 'backup/before-refactor-20261130', fallbackLegacyRef];
  for (const ref of candidates) {
    const check = spawnSync('git', ['rev-parse', '--verify', `${ref}^{commit}`], { cwd: repoRoot, encoding: 'utf8' });
    if (check.status === 0) return { ref, commit: check.stdout.trim() };
  }
  throw new Error(`未找到旧版备份引用（已尝试：${candidates.join('、')}）；请先 git fetch origin --tags`);
}

function extractRefBundle(ref) {
  const staging = fs.mkdtempSync(path.join(os.tmpdir(), 'fuyunsk-legacy-'));
  const tarPath = path.join(staging, 'bundle.tar');
  const archive = spawnSync('git', ['archive', '--format=tar', '-o', tarPath, ref, 'skills/production-engineering', 'global-AGENTS.example.md'], {
    cwd: repoRoot,
    encoding: 'utf8',
  });
  if (archive.status !== 0) {
    fs.rmSync(staging, { recursive: true, force: true });
    throw new Error(`无法从 Git 提取旧版快照 ${ref}：${archive.stderr || archive.stdout}`);
  }
  const untar = spawnSync('tar', ['-xf', tarPath, '-C', staging], { encoding: 'utf8' });
  if (untar.status !== 0) {
    fs.rmSync(staging, { recursive: true, force: true });
    throw new Error(`解压旧版快照失败：${untar.stderr || untar.stdout}`);
  }
  fs.unlinkSync(tarPath);
  return staging;
}

function applyBundle({ home, sourceSkillDir, templateBlock, label }) {
  const targets = detectTargets(home);
  if (!targets.length) {
    throw new Error(`在 ${home} 下未发现已安装的 production-engineering 技能目录`);
  }
  const stamp = new Date().toISOString().replace(/\.\d+Z$/, '').replace(/[-:T]/g, '');
  const backupRoot = path.join(home, '.gemini', 'backups', `switch-${label}-${stamp}`);
  fs.mkdirSync(backupRoot, { recursive: true });
  const updatedRules = new Set();
  const applied = [];

  for (const target of targets) {
    const clientBackup = path.join(backupRoot, target.client);
    fs.mkdirSync(clientBackup, { recursive: true });
    fs.cpSync(target.skillDir, path.join(clientBackup, 'production-engineering'), { recursive: true });
    fs.rmSync(target.skillDir, { recursive: true, force: true });
    fs.cpSync(sourceSkillDir, target.skillDir, { recursive: true });

    const touchedRules = [];
    for (const ruleFile of target.ruleFiles) {
      if (!fs.existsSync(ruleFile)) continue;
      // AGENTS.override.md 仅在已存在且非空时同步，避免空文件被意外激活覆盖主规则。
      if (ruleFile.endsWith('AGENTS.override.md') && fs.statSync(ruleFile).size === 0) continue;
      if (!updatedRules.has(ruleFile)) {
        const oldRule = fs.readFileSync(ruleFile, 'utf8');
        fs.writeFileSync(path.join(clientBackup, path.basename(ruleFile)), oldRule);
        const merged = mergeShortBlock(oldRule, templateBlock, target.plainSkillName);
        fs.writeFileSync(ruleFile, merged);
        updatedRules.add(ruleFile);
      }
      touchedRules.push(ruleFile);
    }
    applied.push({ client: target.client, skillDir: target.skillDir, ruleFiles: touchedRules });
  }
  return { label, backupRoot, applied };
}

function inspectStatus(home) {
  const targets = detectTargets(home);
  const currentHash = sha256(fs.readFileSync(path.join(repoRoot, 'skills/production-engineering/SKILL.md')));
  let legacyHash = null;
  try {
    const { ref } = resolveLegacyRef('');
    const show = spawnSync('git', ['show', `${ref}:skills/production-engineering/SKILL.md`], { cwd: repoRoot });
    if (show.status === 0) legacyHash = sha256(show.stdout);
  } catch {}

  return {
    home,
    targets: targets.map(t => {
      const entry = path.join(t.skillDir, 'SKILL.md');
      const digest = fs.existsSync(entry) ? sha256(fs.readFileSync(entry)) : null;
      const version = digest === currentHash ? 'current' : (legacyHash && digest === legacyHash ? 'legacy' : 'custom');
      return { client: t.client, skillDir: t.skillDir, version };
    }),
  };
}

function runSwitch(options) {
  if (options.mode === '--status') return inspectStatus(options.home);
  if (options.mode === '--apply-current') {
    const sourceSkillDir = path.join(repoRoot, 'skills/production-engineering');
    const templateBlock = fs.readFileSync(path.join(repoRoot, 'global-AGENTS.example.md'), 'utf8');
    return applyBundle({ home: options.home, sourceSkillDir, templateBlock, label: 'to-current' });
  }
  if (options.mode === '--restore-legacy') {
    const { ref, commit } = resolveLegacyRef(options.ref);
    const staging = extractRefBundle(ref);
    try {
      const sourceSkillDir = path.join(staging, 'skills/production-engineering');
      const templateBlock = fs.readFileSync(path.join(staging, 'global-AGENTS.example.md'), 'utf8');
      return { ref, commit, ...applyBundle({ home: options.home, sourceSkillDir, templateBlock, label: 'to-legacy' }) };
    } finally {
      fs.rmSync(staging, { recursive: true, force: true });
    }
  }
  throw new Error('请指定 --status、--restore-legacy 或 --apply-current');
}

if (require.main === module) {
  try {
    const opts = parseArgs(process.argv.slice(2));
    if (opts.help || !opts.mode) {
      console.log(`用法：
  node scripts/switch-version.js --status          查看本机当前安装的是新版还是旧版
  node scripts/switch-version.js --restore-legacy  一键恢复到重构前的旧版（v1-before-refactor）
  node scripts/switch-version.js --apply-current   一键应用当前仓库的新版到本机`);
      process.exit(opts.help ? 0 : 1);
    }
    console.log(JSON.stringify(runSwitch(opts), null, 2));
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  }
}

module.exports = { parseArgs, detectTargets, mergeShortBlock, resolveLegacyRef, inspectStatus, runSwitch };
