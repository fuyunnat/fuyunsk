#!/usr/bin/env node
'use strict';

// 将当前仓库主线中的技能与全局短调度块一键同步到本机已安装的客户端。
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');

const repoRoot = path.resolve(__dirname, '..');
const markers = ['<!-- production-engineering:auto:start -->', '<!-- production-engineering:auto:end -->'];
const sha256 = buf => crypto.createHash('sha256').update(buf).digest('hex');

function parseArgs(argv) {
  const opts = { mode: '', home: os.homedir() };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') { opts.help = true; continue; }
    if (a === '--status' || a === '--apply') {
      if (opts.mode) throw new Error('一次只能指定一种操作模式');
      opts.mode = a;
      continue;
    }
    if (a === '--home') {
      const val = argv[++i];
      if (!val || val.startsWith('--')) throw new Error('参数缺少值：--home');
      if (!path.isAbsolute(val)) throw new Error('--home 必须是绝对路径');
      opts.home = path.resolve(val);
      continue;
    }
    throw new Error(`未知参数：${a}`);
  }
  return opts;
}

function isExistingDir(p) {
  try {
    return fs.statSync(p).isDirectory();
  } catch {
    return false;
  }
}

function detectTargets(home) {
  const geminiRoot = path.join(home, '.gemini');
  const codexRoot = path.join(home, '.codex');
  const agentsRoot = path.join(home, '.agents');
  const cursorRoot = path.join(home, '.cursor');
  const hasCodexRoot = isExistingDir(codexRoot);

  return [
    {
      client: 'antigravity',
      clientRoot: geminiRoot,
      skillDir: path.join(geminiRoot, 'config', 'skills', 'production-engineering'),
      ruleFiles: [path.join(geminiRoot, 'GEMINI.md')],
      plainSkillName: true,
    },
    {
      client: 'codex',
      clientRoot: codexRoot,
      skillDir: path.join(codexRoot, 'skills', 'production-engineering'),
      ruleFiles: [
        path.join(codexRoot, 'AGENTS.md'),
        path.join(codexRoot, 'AGENTS.override.md'),
      ],
      plainSkillName: false,
    },
    {
      client: 'agents',
      clientRoot: agentsRoot,
      skillDir: path.join(agentsRoot, 'skills', 'production-engineering'),
      ruleFiles: hasCodexRoot
        ? [
            path.join(codexRoot, 'AGENTS.md'),
            path.join(codexRoot, 'AGENTS.override.md'),
          ]
        : [],
      plainSkillName: false,
    },
    {
      client: 'cursor',
      clientRoot: cursorRoot,
      skillDir: path.join(cursorRoot, 'skills', 'production-engineering'),
      ruleFiles: [path.join(cursorRoot, 'rules', 'production-engineering.mdc')],
      plainSkillName: false,
    },
  ].filter(item => isExistingDir(item.clientRoot) && isExistingDir(item.skillDir));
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

function inspectStatus(home) {
  const targets = detectTargets(home);
  const currentHash = sha256(fs.readFileSync(path.join(repoRoot, 'skills/production-engineering/SKILL.md')));
  return {
    home,
    targets: targets.map(t => {
      const entry = path.join(t.skillDir, 'SKILL.md');
      const synced = fs.existsSync(entry) && sha256(fs.readFileSync(entry)) === currentHash;
      return { client: t.client, skillDir: t.skillDir, synced };
    }),
  };
}

function applyCurrent(home) {
  const targets = detectTargets(home);
  if (!targets.length) return { backupRoot: null, applied: [] };
  const sourceSkillDir = path.join(repoRoot, 'skills/production-engineering');
  const templateBlock = fs.readFileSync(path.join(repoRoot, 'global-AGENTS.example.md'), 'utf8');
  const stamp = new Date().toISOString().replace(/\.\d+Z$/, '').replace(/[-:T]/g, '');
  const backupRoot = path.join(targets[0].clientRoot, 'backups', `sync-${stamp}`);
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
      if (ruleFile.endsWith('AGENTS.override.md') && fs.statSync(ruleFile).size === 0) continue;
      if (!updatedRules.has(ruleFile)) {
        const oldRule = fs.readFileSync(ruleFile, 'utf8');
        fs.writeFileSync(path.join(clientBackup, path.basename(ruleFile)), oldRule);
        fs.writeFileSync(ruleFile, mergeShortBlock(oldRule, templateBlock, target.plainSkillName));
        updatedRules.add(ruleFile);
      }
      touchedRules.push(ruleFile);
    }
    applied.push({ client: target.client, skillDir: target.skillDir, ruleFiles: touchedRules });
  }
  return { backupRoot, applied };
}

function runSync(options) {
  if (options.mode === '--status') return inspectStatus(options.home);
  if (options.mode === '--apply') return applyCurrent(options.home);
  throw new Error('请指定 --status 或 --apply');
}

if (require.main === module) {
  try {
    const opts = parseArgs(process.argv.slice(2));
    if (opts.help || !opts.mode) {
      console.log(`用法：
  node scripts/sync-local.js --status  查看本机已安装客户端是否与当前仓库一致
  node scripts/sync-local.js --apply   备份并一键同步当前仓库版本到本机客户端`);
      process.exit(opts.help ? 0 : 1);
    }
    console.log(JSON.stringify(runSync(opts), null, 2));
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  }
}

module.exports = { parseArgs, isExistingDir, detectTargets, mergeShortBlock, inspectStatus, applyCurrent, runSync };
