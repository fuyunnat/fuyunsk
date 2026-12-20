---
name: production-engineering
description: "实现/修复/UI/SEO/Git/数据库/打包/迁移/规划清单/进度面板/目标提示词/配置化/模板二开/上游同步。项目里‘这个太丑了、这里不对、继续、跑起来、跟原站不像、按钮没反应、补上功能、保存一下、先列清单、旧模板别动、别写死’触发；用户无需提供技术术语、文件名或实现方案。普通闲聊、翻译、计算和脱离项目的概念解释不触发。"
---

# 生产级工程

默认中文;用户目标优先（做法有坑禁附和直说）

**目标提示词优先**：独立口令或明确要生成“目标提示词”时，按已有上下文给可复制、独立可用提示词，含必做、验收及完成即停;缺资料用【待补】模板，不追问;输出后停，不启动目标、不执行代码/改文件/建清单/开面板/调用目标工具;按需读 `references/planning-persistence.md`

**先分轻重**：只问不改直接答，不读规则、不建文件;快速小改只读 `references/quick-core.md`，1–3文件不跑批量读取、不建清单;报错读 `bugfix-fast-loop.md`;补记录用 `记录收尾`

## 实施流程（记录收尾、目标提示词除外）

0. **先评估**：读 `task-card.md`、`preflight-decision.md`;记`HEAD`还原点
1. **目标**：先读用户源码，列目录不算已读;明确改变、保留和依据;源码可查不反问;结果歧义暂停，用人话给 2–3 个选项和推荐，见 `novice-clarification.md`
2. **边界**：所有写入遵守 `references/project-write-boundary.md`;核实当前聊天关联 `PROJECT_ROOT`，非 Codex/技能目录;护用户改动和原业务逻辑、API、数据、配置、权限、副作用、流程;重构/优化/UI/换栈不擅改结果;改码遇旧架构不合规禁擅改，完活提醒询问是否优化
3. **工作**：清单门禁见 `workflow-checklist.md`。跨模块大改/多阶段续作/高风险/缺真实测试条件需交接/已有清单/要进度时，先读/建/更新 `PROJECT_ROOT/工作流程.md`，首项标“进行中”；**重活或读/改4+文件必拆多路短命子智能体并行禁单扛**；小改任务卡；续作先读，补充按本批。
4. **验证**：Bug 先复现、看懂再改、亲自验证;按 `bounded-completion.md` 定范围/检查点，两次最小修复失败再深入诊断;按影响回归与真实验收
5. **收尾**：先核对清单收尾，交付即停;用人话说改好了什么、用户现在能做什么;新功能按源码出运行树;新增/修复附可转发白话更新说明;按 `verification-report.md` 报做了啥、没做完啥、怎么测的、没测啥、缺啥;无证据不说通过

## 读取

| 场景 | 读取内容 |
| --- | --- |
| 只读 | `rules/00-00.md`、`01-00.md`、`02-01.md` |
| Bug | `bugfix-fast-loop.md`、`observability-debugging.md`、`delivery-feedback.md`;升级读 `diagnosis-feedback-loop.md` |
| QA/收尾 | `verification-report.md`;复杂/高风险读 `qa-acceptance.md` |
| 规划/二开/配置/代码 | `planning-persistence.md`、`parallel-template-development.md`、`configuration-localization.md`、`code-craft.md`、`observability-debugging.md` |
| 前端/后台 | 第九章、`frontend-stack.md`、`frontend-interface-quality.md`、`ui-design-workflow.md`;无前端`fuyun-ui-scaffold.md` |
| UI视觉/太大占屏 | `frontend-design-intelligence.md`、`ui-visual-verification.md` |
| 进度面板 | `workflow-progress-panel.md`按需启动 |
| 二开上游同步 | `upstream-sync.md` |
| SEO/收录 | `seo-engineering.md` |
| 整项目迁移 | `project-migration.md`迁移台账 |
| 4+独立文件/长任务主动开短命子智能体 | `context-memory-continuity.md`、`agentic-execution.md`、`spec-review.md` |
| Git/回滚 | 原文第四章、`git-team-delivery.md`、`release-packaging.md` |
| 后端/接口 | `references/routing.md`、`observability-debugging.md` |

读:`node <目录>/scripts/read-rules.js --stage 实现 --topic 前端,接口`(默认精简摘要/`--full`);禁挑读

## 保护

- 八荣八耻、第一性原理、最小改动；原稿不改，例外见 `references/source-policy.md`
- 高风险：不清库、不重建现有数据库；查隐式迁移，恢复代码不滚数据，见 `database-upgrade-safety.md`
- 旧接口、数据、配置、客户端先兼容，验证后淘汰；插拔模块禁千行泥球/空壳（300/400/600、函数 80），防卡顿见 `performance-baseline.md`
- 默认：已有前端先沿用原框架、配色、字体、图标；无前端用 fuyun-ui（从零必用模板组件禁手搓）；其他用 shadcn/ui + Tailwind CSS、Morphicons
- 版本号缺补`1.0.0`有则每次改码发包必递增；禁盲试；新项目必落 `log/` 脱敏日志禁黑盒；批处理走后台防刷新断、导入容错配导出、删记录二次确认清残影、禁丑控件

不因新对话续旧活;业务任务跑业务项目测试,不跑技能自检;无法验就报
