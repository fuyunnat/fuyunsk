'use strict';

// 只把调用方已判定的阶段与领域组合成读取清单，不识别自然语言、不授权操作。
const recordCloseout = {
  topics: ['通用', '适用方式', '验证', '完成', '报告', '禁止行为'],
  references: ['source-policy.md', 'verification-report.md', 'workflow-checklist.md', 'bounded-completion.md', 'project-write-boundary.md'],
};
const stages = {
  '只读': { topics: ['通用', '适用方式'], references: [] },
  '小改': { topics: ['通用', '适用方式', '小改', '实现', '验证', '完成', '报告'], references: ['preflight-decision.md'] },
  '实现': {
    topics: ['通用', '适用方式', '完整', '实现', '验证', '完成', '报告'],
    references: ['task-lanes.md', 'preflight-decision.md'],
  },
  '验证': { topics: ['验证', '完成', '报告', '禁止行为'], references: ['qa-acceptance.md'] },
  '提交': { topics: ['Git提交', '验证', '续航'], references: ['git-team-delivery.md'] },
  '推送': { topics: ['Git推送', '续航'], references: ['git-team-delivery.md'] },
  '评审': { topics: ['Git评审', '完成', '报告'], references: ['git-team-delivery.md', 'spec-review.md'] },
  '回滚': { topics: ['Git回滚', '灰度回滚', '验证', '报告'], references: ['git-team-delivery.md'] },
  '记录收尾': recordCloseout,
};

// 对齐 routing.md 的领域并集。旧 --topic 仍为原有精确主题，不改变其含义。
const domains = {
  '整项目迁移': { topics: ['代码组织', '接口', '灰度回滚', '日志', '验证'], ids: ['06-00'], references: ['project-migration.md', 'design-testing.md', 'database-upgrade-safety.md', 'configuration-localization.md'] },
  '故障修复': { topics: ['实现', '验证'], references: ['bugfix-fast-loop.md', 'observability-debugging.md', 'delivery-feedback.md'] },
  '日志': { topics: ['日志', '验证'], references: ['observability-debugging.md'] },
  '交付反馈': { topics: ['实现', '验证'], references: ['delivery-feedback.md'] },
  '上游同步': { topics: ['代码组织', '验证'], references: ['upstream-sync.md'] },
  'SEO': { topics: ['前端', '性能', '配置部署', '验证'], references: ['seo-engineering.md'] },
  '模板二开': { topics: ['代码组织', '前端', '接口', '验证'], ids: ['06-00'], references: ['parallel-template-development.md', 'frontend-interface-quality.md', 'configuration-localization.md'] },
  '进度面板': { topics: ['续航', '报告'], references: ['workflow-progress-panel.md'] },
  '规划清单': { topics: ['续航', '报告'], references: ['planning-persistence.md', 'workflow-checklist.md', 'context-memory-continuity.md'] },
  '目标提示词': { topics: ['通用', '适用方式', '报告'], references: ['planning-persistence.md'] },
  'QA': { topics: ['验证', '完成', '报告'], references: ['qa-acceptance.md', 'verification-report.md'] },
  '代理执行': { topics: ['代码组织', '实现', '验证', 'Git评审', '续航'], references: ['agentic-execution.md', 'spec-review.md', 'context-memory-continuity.md'] },
  '续航': { topics: ['续航'], references: ['context-memory-continuity.md'] },
  '视觉设计': { topics: ['代码组织', '前端', '验证'], ids: ['06-00'], references: ['frontend-design-intelligence.md', 'frontend-interface-quality.md', 'ui-design-workflow.md', 'configuration-localization.md'] },
  '工程增强': { topics: ['实现', '验证'], references: ['proven-engineering-methods.md'] },
  '配置化': { topics: ['配置部署', '验证'], references: ['configuration-localization.md'] },
  '前端': { topics: ['代码组织', '前端', '验证'], ids: ['06-00'], references: ['frontend-interface-quality.md', 'frontend-delivery-loop.md', 'ui-design-workflow.md', 'fuyun-ui-scaffold.md', 'configuration-localization.md', 'delivery-feedback.md'] },
  '前端交付': { topics: ['代码组织', '前端', '接口', '验证', 'Git评审'], ids: ['06-00'], references: ['frontend-delivery-loop.md', 'frontend-interface-quality.md', 'ui-design-workflow.md', 'git-team-delivery.md', 'delivery-feedback.md'] },
  'UI视觉验证': { topics: ['代码组织', '前端', '验证'], ids: ['06-00'], references: ['ui-visual-verification.md', 'frontend-interface-quality.md', 'frontend-delivery-loop.md'] },
  '后端': { topics: ['代码组织', '后端', '接口', '日志', '验证'], references: ['design-testing.md', 'configuration-localization.md', 'delivery-feedback.md'] },
  '接口': { topics: ['后端', '接口', '并发', '安全', '日志', '验证'], references: ['configuration-localization.md', 'delivery-feedback.md'] },
  '性能': { topics: ['性能'], references: ['performance-baseline.md', 'diagnosis-feedback-loop.md', 'proven-engineering-methods.md'] },
  '数据库': { topics: ['接口', '灰度回滚', '数据库', '并发', '验证'], references: ['database-upgrade-safety.md'] },
  '并发': { topics: ['并发', '安全', '日志', '验证'], references: [] },
  '配置部署': { topics: ['灰度回滚', '配置部署', '依赖', '日志', '验证'], references: ['database-upgrade-safety.md', 'configuration-localization.md', 'release-packaging.md'] },
  '打包': { topics: ['配置部署', '验证'], references: ['release-packaging.md'] },
  '依赖': { topics: ['依赖', '审计'], references: [] },
  '安全': { topics: ['安全', '日志', '审计', '验证'], ids: ['05-00'], references: ['code-risk-review.md'] },
  '审计': { topics: ['依赖', '安全', '日志', '审计', '报告'], references: ['code-risk-review.md'] },
  '漏洞': { topics: ['依赖', '安全', '日志', '审计', '验证', '报告'], ids: ['05-00'], references: ['code-risk-review.md'] },
  '驻留': { topics: ['依赖', '安全', '日志', '审计', '验证', '报告'], ids: ['05-00'], references: ['code-risk-review.md'] },
  '内容': { topics: ['内容'], references: ['content-writing-quality.md'] },
  '高阶专项': { topics: ['后端', '性能', '安全', '验证'], references: ['specialized-domains.md'] },
};
const referenceNames = new Set([
  'novice-clarification.md', 'preflight-decision.md', 'behavior-preservation.md', 'database-upgrade-safety.md', 'bugfix-fast-loop.md', 'upstream-sync.md', 'seo-engineering.md', 'parallel-template-development.md', 'planning-persistence.md', 'agentic-execution.md', 'frontend-design-intelligence.md', 'code-craft.md', 'proven-engineering-methods.md', 'configuration-localization.md', 'task-lanes.md', 'context-memory-continuity.md', 'frontend-interface-quality.md', 'ui-design-workflow.md',
  'wrapped-workspace-ui.md', 'fuyun-ui-scaffold.md', 'observability-debugging.md', 'performance-baseline.md', 'release-packaging.md', 'delivery-feedback.md', 'design-testing.md', 'diagnosis-feedback-loop.md',
  'code-risk-review.md', 'content-writing-quality.md', 'spec-review.md', 'git-team-delivery.md', 'frontend-delivery-loop.md', 'ui-visual-verification.md',
  'project-understanding.md', 'source-policy.md', 'project-migration.md', 'workflow-checklist.md', 'bounded-completion.md', 'project-write-boundary.md', 'workflow-progress-panel.md', 'task-card.md', 'verification-report.md', 'qa-acceptance.md', 'specialized-domains.md',
]);
const codeCraftStages = new Set(['小改', '实现']);
const nonCodeDomains = new Set(['内容', '规划清单', '进度面板', 'QA']);
const standaloneFrontendFixTopics = new Set(['前端', '故障修复', '通用', '适用方式']);

function planBatch(stage, topics = [], references = []) {
  if (!Object.hasOwn(stages, stage)) throw new Error(`未知读取阶段：${stage}`);
  if (topics.includes('目标提示词') && stage !== '只读') throw new Error('目标提示词只输出不执行，请使用只读阶段');
  if (stage === '小改' && topics.includes('整项目迁移')) throw new Error('整项目迁移不能使用小改阶段；先只读规划，再按实现阶段执行');
  // 记录阶段不是省略业务规则的通用开关；混合任务应换阶段，不能静默丢掉调用方显式请求的规则。
  if (stage === '记录收尾') {
    const extraTopics = topics.filter(topic => !recordCloseout.topics.includes(topic));
    const extraReferences = references.filter(file => !recordCloseout.references.includes(file));
    if (extraTopics.length || extraReferences.length) {
      throw new Error(`记录收尾仅用于既有进度、交接或测试回执；不能组合主题/专项：${[...extraTopics, ...extraReferences].join('、')}，请改用适用阶段`);
    }
  }
  const chosen = stages[stage];
  const result = {
    stage,
    topics: new Set(chosen.topics),
    ids: new Set(),
    references: new Set(stage === '记录收尾' ? chosen.references : ['source-policy.md', 'novice-clarification.md', ...chosen.references, ...(stage === '只读' ? [] : ['task-card.md', 'verification-report.md', 'behavior-preservation.md', 'workflow-checklist.md', 'bounded-completion.md', 'project-write-boundary.md'])]),
  };
  for (const topic of topics) {
    const domain = Object.hasOwn(domains, topic) ? domains[topic] : { topics: [topic] };
    for (const name of domain.topics) result.topics.add(name);
    for (const id of domain.ids || []) result.ids.add(id);
    for (const file of domain.references || []) result.references.add(file);
  }
  // 仅明确的前端故障修复不预读重设计/配置化专项。视觉、接口、配置、多领域任务仍走原路由；显式 --reference 继续生效。
  if (topics.includes('前端') && topics.includes('故障修复') && topics.every(topic => standaloneFrontendFixTopics.has(topic))) {
    result.references.delete('ui-design-workflow.md');
    result.references.delete('fuyun-ui-scaffold.md');
    result.references.delete('configuration-localization.md');
  }
  // 小改/实现通常会写代码；纯内容/规划不加载 Code Craft，避免文档任务无谓变重。
  if (codeCraftStages.has(stage) && (!topics.length || topics.some(topic => !nonCodeDomains.has(topic)))) {
    result.references.add('code-craft.md');
    result.references.add('observability-debugging.md');
    result.references.add('performance-baseline.md');
    result.ids.add('11-00');
  }
  for (const file of references) result.references.add(file);
  for (const file of result.references) {
    if (!referenceNames.has(file)) throw new Error(`不支持的专项说明：${file}`);
  }
  return {
    stage,
    topics: [...result.topics],
    ids: [...result.ids],
    references: [...result.references],
  };
}

module.exports = { planBatch, stages: Object.keys(stages) };
