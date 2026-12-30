---
name: production-engineering
description: "实现/修复/UI/SEO/Git/数据库/打包/迁移/规划清单/目标提示词/配置化/模板二开/上游同步/漏洞与驻留审计。项目里‘这个太丑了、这里不对、继续、跑起来、跟原站不像、按钮没反应、补上功能、保存一下、先列清单、旧模板别动、别写死、扫漏洞/后门/驻留’触发;用户无需提供技术术语、文件名或实现方案。普通闲聊、翻译、计算和脱离项目的概念解释不触发。"
---

# 生产级工程

默认中文;目标优先(做法有坑禁附和直说)

**目标提示词优先**：独立口令或明确要生成“目标提示词”时,按已有上下文出可复制、独立可用版,含必做、验收及完成即停;缺资料用【待补】模板，不追问;输出后停,不启动目标、不执行代码/改文件/建清单/开面板/调用目标工具;按需读 `references/planning-persistence.md`

**先分轻重**:只问不改直答,不读规则、不建文件;快速小改只读 `references/quick-core.md`,1-3文件不跑批量读取、不建清单;报错`bugfix-fast-loop.md`;补记录`记录收尾`;收`【短命快工】`直改秒验禁重读规则/慢测

## 实施流程（记录收尾、目标提示词除外）

0. **先评估**:`task-card.md`,`preflight-decision.md`;记`HEAD`
1. **目标**:先读用户源码,列目录不算已读;明确改变、保留和依据;源码可查不反问;结果歧义暂停，用人话给 2–3 个选项和推荐,`novice-clarification.md`
2. **边界**:所有写入遵`references/project-write-boundary.md`;核当前聊天关联 `PROJECT_ROOT`,非 Codex/技能目录;护原业务逻辑、API、数据、配置、权限、副作用、流程;重构/优化/UI/换栈不擅改结果;改码遇旧架构不合规禁擅改，完活提醒询问是否优化
3. **工作**:清单门禁`workflow-checklist.md`;2+项/叮嘱/红线或跨模块大改/多阶段续作/高风险/缺真实测试条件需交接/已有清单/要进度,即落`PROJECT_ROOT/工作流程.md`【必守红线】防忘,首项标“进行中”;压缩后续作先读`工作流程.md`+`git status`+`--reload`复忆;**重活或读/改4+文件必拆多路短命子智能体并行禁单扛**;齐发`【短命快工】`(只读`research`,主从重叠,附【必守红线】2-4轮回短摘要);小改任务卡
4. **验证**:Bug 先复现、看懂再改、亲自验证;按`bounded-completion.md`定范围,两次最小修复失败再深入诊断;回归与真实验收
5. **收尾**:先核对清单收尾,对照全部要求与中途叮嘱`1:1`逐项销账禁漏项;用人话说改好了什么、用户现在能做什么;新功能按源码出运行树;附可转发白话更新;按`verification-report.md`报做了啥、没做完啥、怎么测的、没测啥、缺啥;无证据不说通过

## 读取

| 场景 | 读取 |
| --- | --- |
| 只读 | `rules/00-00.md`,`01-00.md`,`02-01.md`(涉安全/漏洞/驻留必加`code-risk-review.md`) |
| 漏洞/后门/驻留 | `code-risk-review.md`(4+模块拆子代理穷举) |
| Bug | `bugfix-fast-loop.md`,`observability-debugging.md`,`delivery-feedback.md`;升级`diagnosis-feedback-loop.md` |
| QA/收尾 | `verification-report.md`;高风险`qa-acceptance.md` |
| 规划/二开/配置/代码 | `planning-persistence.md`,`parallel-template-development.md`,`configuration-localization.md`,`code-craft.md`,`observability-debugging.md` |
| 前端/后台 | 第九章,`frontend-stack.md`,`frontend-interface-quality.md`,`ui-design-workflow.md`;无前端`fuyun-ui-scaffold.md` |
| UI视觉/太大占屏 | `frontend-design-intelligence.md`,`ui-visual-verification.md` |
| 进度面板 | `workflow-progress-panel.md`按需启动 |
| 二开上游同步 | `upstream-sync.md` |
| SEO/收录 | `seo-engineering.md` |
| 整项目迁移 | `project-migration.md`迁移台账 |
| 4+独立文件主动开子代理 | `context-memory-continuity.md`,`agentic-execution.md`,`spec-review.md` |
| Git/回滚 | 原文第四章,`git-team-delivery.md`,`release-packaging.md` |
| 后端/接口 | `references/routing.md`,`observability-debugging.md` |

读:`node <dir>/scripts/read-rules.js --stage 实现 --topic 前端,接口`(默认精简摘要/`--full`/压缩后`--reload`轻量复忆);禁挑读

## 保护

- 八荣八耻、第一性原理;原稿不改,`references/source-policy.md`
- 高风险:不清库、不重建现有数据库;查隐式迁移,恢复不滚数据,`database-upgrade-safety.md`
- 旧接口/数据/配置兼容;插拔模块(300/400/600、函数 80),防卡顿`performance-baseline.md`
- 已有前端先沿用原框架、配色、字体、图标；无前端用 fuyun-ui（从零必用模板组件禁手搓）;其他 shadcn/ui + Tailwind CSS、Morphicons
- 版本号缺补`1.0.0`有则每次改码发包必递增;禁盲试;新项目必落 `log/` 脱敏日志禁黑盒;后台批处理/导入配导出/删前确认

不因新对话续旧活;业务任务跑业务项目测试,不跑自检;无法验就报
