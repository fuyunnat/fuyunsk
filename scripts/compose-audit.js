#!/usr/bin/env node
'use strict';

// Compose 防规则腐化巡检门禁：零外部依赖，既可 CLI 直接运行输出 JSON，也可供单测与 validate-skill.js 调用。
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const DEFAULT_REPO_ROOT = path.resolve(__dirname, '..');
const DEFAULT_MAX_LINE_BYTES = 1800;
const DEFAULT_MAX_FILE_BYTES = 24000;
const DEFAULT_COMPACT_SUMMARY_BYTES = 18000;
const EXCLUDED_REFERENCES = [
  'source-original.md',
  'source-speed.md',
  'full-production-engineering.md',
];

function resolveAuditOptions(input = {}) {
  if (typeof input === 'string') {
    const resolved = path.resolve(input);
    if (fs.existsSync(path.join(resolved, 'skills/production-engineering/references'))) {
      return resolveAuditOptions({ rootDir: resolved });
    }
    if (fs.existsSync(path.join(resolved, 'references')) && fs.existsSync(path.join(resolved, 'SKILL.md'))) {
      return resolveAuditOptions({ skillDir: resolved });
    }
    return resolveAuditOptions({ referencesDir: resolved });
  }

  const explicitRoot = input.rootDir || input.repoRoot || input.root;
  const explicitSkill = input.skillDir;
  const explicitRefs = input.referencesDir || input.refDir || input.dir;
  const isIsolatedRefDir = Boolean(explicitRefs && !explicitRoot && !explicitSkill);

  const rootDir = path.resolve(explicitRoot || DEFAULT_REPO_ROOT);
  const skillDir = path.resolve(explicitSkill || path.join(rootDir, 'skills/production-engineering'));
  const referencesDir = path.resolve(explicitRefs || path.join(skillDir, 'references'));
  const maxLineBytes = Number.isFinite(input.maxLineBytes) ? input.maxLineBytes : DEFAULT_MAX_LINE_BYTES;
  const maxFileBytes = Number.isFinite(input.maxFileBytes) ? input.maxFileBytes : DEFAULT_MAX_FILE_BYTES;
  const excluded = new Set(input.excludedFiles || input.exclude || EXCLUDED_REFERENCES);
  const requireAllBudgets = input.checkBudgets === true || (!isIsolatedRefDir && input.checkBudgets !== false && rootDir === DEFAULT_REPO_ROOT);
  const checkAvailableBudgets = input.checkBudgets !== false;

  return {
    rootDir,
    skillDir,
    referencesDir,
    maxLineBytes,
    maxFileBytes,
    excluded,
    isIsolatedRefDir,
    requireAllBudgets,
    checkAvailableBudgets,
  };
}

function checkFileBudget({ key, label, filePath, limit, required, budgets, violations }) {
  if (!fs.existsSync(filePath)) {
    if (required) {
      budgets[key] = { target: label, bytes: null, limit, ok: false };
      violations.push({
        rule: 'budget-missing',
        file: label,
        limit,
        message: `缺少体积红线核验目标文件：${label}`,
      });
    } else {
      budgets[key] = { target: label, bytes: null, limit, ok: true, skipped: true };
    }
    return;
  }
  const bytes = fs.statSync(filePath).size;
  const ok = bytes <= limit;
  budgets[key] = { target: label, bytes, limit, ok };
  if (!ok) {
    violations.push({
      rule: 'budget-exceeded',
      file: label,
      bytes,
      limit,
      message: `${label} 体积 ${bytes}B 超过红线 ${limit}B`,
    });
  }
}

function auditCompose(input = {}) {
  const opts = resolveAuditOptions(input);
  const violations = [];
  let maxObservedLineBytes = 0;
  let maxObservedFileBytes = 0;

  if (!fs.existsSync(opts.referencesDir)) {
    throw new Error(`参考规范目录不存在：${opts.referencesDir}`);
  }

  const mdFiles = fs.readdirSync(opts.referencesDir)
    .filter(name => name.endsWith('.md') && !opts.excluded.has(name))
    .sort();

  for (const fileName of mdFiles) {
    const fullPath = path.join(opts.referencesDir, fileName);
    const stat = fs.statSync(fullPath);
    if (!stat.isFile()) continue;

    if (stat.size > maxObservedFileBytes) maxObservedFileBytes = stat.size;
    if (stat.size > opts.maxFileBytes) {
      violations.push({
        rule: 'max-file-bytes',
        file: fileName,
        bytes: stat.size,
        limit: opts.maxFileBytes,
        message: `${fileName} 单文件 ${stat.size}B 超过防复胖上限 ${opts.maxFileBytes}B`,
      });
    }

    const text = fs.readFileSync(fullPath, 'utf8');
    const lines = text.split(/\r?\n/);
    let inFence = false;
    let fenceChar = '';
    let fenceLen = 0;
    const seenTitles = new Map();

    for (let i = 0; i < lines.length; i++) {
      const rawLine = lines[i];
      const lineNo = i + 1;
      const lineBytes = Buffer.byteLength(rawLine, 'utf8');
      if (lineBytes > maxObservedLineBytes) maxObservedLineBytes = lineBytes;

      if (lineBytes > opts.maxLineBytes) {
        violations.push({
          rule: 'max-line-bytes',
          file: fileName,
          line: lineNo,
          bytes: lineBytes,
          limit: opts.maxLineBytes,
          message: `${fileName}:${lineNo} 单行 ${lineBytes}B 超过防泥球上限 ${opts.maxLineBytes}B`,
        });
      }

      const trimmed = rawLine.trim();
      const fenceMatch = trimmed.match(/^(`{3,}|~{3,})/);
      if (fenceMatch) {
        const ch = fenceMatch[1][0];
        const len = fenceMatch[1].length;
        if (!inFence) {
          inFence = true;
          fenceChar = ch;
          fenceLen = len;
        } else if (ch === fenceChar && len >= fenceLen && /^(`{3,}|~{3,})\s*$/.test(trimmed)) {
          inFence = false;
          fenceChar = '';
          fenceLen = 0;
        }
        continue;
      }
      if (inFence) continue;

      const backtickCount = rawLine.split('`').length - 1;
      if (backtickCount % 2 !== 0) {
        violations.push({
          rule: 'unclosed-backtick',
          file: fileName,
          line: lineNo,
          count: backtickCount,
          message: `${fileName}:${lineNo} 反引号计数为奇数（${backtickCount}），存在未闭合反引号`,
        });
      }

      const boldCount = (rawLine.match(/\*\*/g) || []).length;
      if (boldCount % 2 !== 0) {
        violations.push({
          rule: 'unclosed-bold',
          file: fileName,
          line: lineNo,
          count: boldCount,
          message: `${fileName}:${lineNo} 加粗标记 ** 计数为奇数（${boldCount}），存在未闭合加粗`,
        });
      }

      const titleMatch = trimmed.match(/^-\s+\*\*((?:(?!\*\*).)+?)(?:[:：]\*\*|\*\*\s*[:：])/);
      if (titleMatch) {
        const title = titleMatch[1].trim();
        if (seenTitles.has(title)) {
          const firstLine = seenTitles.get(title);
          violations.push({
            rule: 'duplicate-rule-title',
            file: fileName,
            line: lineNo,
            firstLine,
            title,
            message: `${fileName}:${lineNo} 出现重复规则标题 "- **${title}**："（首次出现于第 ${firstLine} 行），请执行 Compose 合并去重`,
          });
        } else {
          seenTitles.set(title, lineNo);
        }
      }
    }
  }

  const budgets = {};
  if (opts.checkAvailableBudgets) {
    const globalAgentsPath = opts.isIsolatedRefDir
      ? path.join(opts.referencesDir, 'global-AGENTS.example.md')
      : path.join(opts.rootDir, 'global-AGENTS.example.md');
    const skillMdPath = opts.isIsolatedRefDir
      ? path.join(opts.referencesDir, 'SKILL.md')
      : path.join(opts.skillDir, 'SKILL.md');
    const quickCorePath = path.join(opts.referencesDir, 'quick-core.md');
    const readRulesPath = opts.isIsolatedRefDir
      ? path.join(opts.referencesDir, 'scripts/read-rules.js')
      : path.join(opts.skillDir, 'scripts/read-rules.js');

    checkFileBudget({
      key: 'globalAgents',
      label: 'global-AGENTS.example.md',
      filePath: globalAgentsPath,
      limit: 1800,
      required: opts.requireAllBudgets,
      budgets,
      violations,
    });
    checkFileBudget({
      key: 'skillMd',
      label: 'SKILL.md',
      filePath: skillMdPath,
      limit: 5000,
      required: opts.requireAllBudgets,
      budgets,
      violations,
    });
    checkFileBudget({
      key: 'quickCore',
      label: 'quick-core.md',
      filePath: quickCorePath,
      limit: 3500,
      required: opts.requireAllBudgets,
      budgets,
      violations,
    });

    const compactLabel = 'read-rules.js --stage 实现 --topic 前端,接口';
    const compactLimit = DEFAULT_COMPACT_SUMMARY_BYTES;
    if (!fs.existsSync(readRulesPath)) {
      if (opts.requireAllBudgets) {
        budgets.compactSummary = { target: compactLabel, bytes: null, limit: compactLimit, ok: false };
        violations.push({
          rule: 'budget-missing',
          file: compactLabel,
          limit: compactLimit,
          message: `缺少批量摘要脚本：${readRulesPath}`,
        });
      } else {
        budgets.compactSummary = { target: compactLabel, bytes: null, limit: compactLimit, ok: true, skipped: true };
      }
    } else {
      const res = spawnSync(
        process.execPath,
        [readRulesPath, '--stage', '实现', '--topic', '前端,接口'],
        { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 }
      );
      if (res.status !== 0) {
        budgets.compactSummary = { target: compactLabel, bytes: null, limit: compactLimit, ok: false };
        violations.push({
          rule: 'compact-summary-error',
          file: compactLabel,
          limit: compactLimit,
          message: `${compactLabel} 执行失败：${(res.stderr || '').trim() || `exit ${res.status}`}`,
        });
      } else {
        const bytes = Buffer.byteLength(res.stdout, 'utf8');
        const ok = bytes <= compactLimit;
        budgets.compactSummary = { target: compactLabel, bytes, limit: compactLimit, ok };
        if (!ok) {
          violations.push({
            rule: 'budget-exceeded',
            file: compactLabel,
            bytes,
            limit: compactLimit,
            message: `${compactLabel} 输出 ${bytes}B 超过红线 ${compactLimit}B`,
          });
        }
      }
    }
  }

  return {
    ok: violations.length === 0,
    maxObservedLineBytes,
    maxObservedFileBytes,
    budgets,
    violations,
  };
}

function parseCliArgs(argv) {
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--dir' || arg === '--references-dir') {
      const val = argv[++i];
      if (!val) throw new Error(`参数缺少值：${arg}`);
      opts.referencesDir = path.resolve(val);
    } else if (arg === '--root') {
      const val = argv[++i];
      if (!val) throw new Error('参数缺少值：--root');
      opts.rootDir = path.resolve(val);
    } else if (arg === '--max-line-bytes') {
      const val = Number(argv[++i]);
      if (!Number.isFinite(val) || val <= 0) throw new Error('非法 --max-line-bytes 参数');
      opts.maxLineBytes = val;
    } else if (arg === '--max-file-bytes') {
      const val = Number(argv[++i]);
      if (!Number.isFinite(val) || val <= 0) throw new Error('非法 --max-file-bytes 参数');
      opts.maxFileBytes = val;
    } else if (!arg.startsWith('--') && !opts.referencesDir && !opts.rootDir) {
      return arg;
    } else {
      throw new Error(`未知参数：${arg}`);
    }
  }
  return opts;
}

if (require.main === module) {
  try {
    const cliInput = parseCliArgs(process.argv.slice(2));
    const result = auditCompose(cliInput);
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    if (!result.ok) process.exitCode = 1;
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  }
}

module.exports = { auditCompose, EXCLUDED_REFERENCES, DEFAULT_MAX_LINE_BYTES, DEFAULT_MAX_FILE_BYTES };
