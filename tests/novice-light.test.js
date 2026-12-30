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
  for (const s of ['最小改动', '不清库', '不盲试', '自己确认改好了', '汇报用人话', '立刻改用完整流程', '数据库', '权限', '多个模块', '不把聊天口语写进去']) assert.ok(core.includes(s), s);
  assert.match(read('references/frontend-interface-quality.md'), /不把聊天口语写成界面文字/);
  assert.match(read('references/source-policy.md'), /对人白话不延伸到产品界面/);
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
  for (const key of ['shadcn/ui', 'fuyun-ui', 'Morphicons', '文字只在需要的地方出现', 'log/', '以下注释禁止滥用：']) {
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

test('实战对话复盘九项防坑细节全部落盘并纳入批量摘要与来源追溯', () => {
  const gitRules = read('references/git-team-delivery.md');
  assert.match(gitRules, /git worktree/);
  assert.match(gitRules, /无后缀编译二进制/);

  const pkgRules = read('references/release-packaging.md');
  assert.match(pkgRules, /可用磁盘空间/);
  assert.match(pkgRules, /前端菜单、后端路由挂载、开放\/机器人 API 开关及全部受影响变体包/);
  assert.match(pkgRules, /全量安装包.*日常代码轻量更新包/);

  const loopRules = read('references/frontend-delivery-loop.md');
  assert.match(loopRules, /追问“密码呢”/);
  assert.match(loopRules, /内嵌前端静态产物.*Service Worker/);

  const uiRules = read('references/frontend-interface-quality.md');
  assert.match(uiRules, /<input type="date">.*window\.prompt/);
  assert.match(uiRules, /UTF-8 BOM.*多 Sheet/);

  const agentRules = read('references/agentic-execution.md');
  assert.match(agentRules, /显式继承工程红线/);
  assert.match(agentRules, /\/teamwork/);
  assert.match(agentRules, /找不到文件/);

  const reportRules = read('references/verification-report.md');
  assert.match(reportRules, /严禁手拼会话 ID 或猜测路径/);

  const policy = read('references/source-policy.md');
  assert.match(policy, /实战对话复盘防坑补强（2026-12-01）/);
});

test('二轮实战对话复盘五类十二条防坑细则全部落盘且不突破摘要体积预算', () => {
  const uiRules = read('references/frontend-interface-quality.md');
  assert.match(uiRules, /弹窗做减法与已入库资源直选.*401/);
  assert.match(uiRules, /多页签与 `keep-alive` 缓存防重复弹窗/);
  assert.match(uiRules, /多语言全路由兜底与静态文件英文命名.*user-guide\.html/);

  const craftRules = read('references/code-craft.md');
  assert.match(craftRules, /批量导入防单条瑕疵连坐整批.*同格式纯净导出/);
  assert.match(craftRules, /主列表删除必配二次确认且清理彻底.*幽灵记录/);
  assert.match(craftRules, /多角色与子账号双向核对隔离与联动/);
  assert.match(craftRules, /小众第三方核心依赖优先收源码防断粮.*vendor\//);

  const perfRules = read('references/performance-baseline.md');
  assert.match(perfRules, /常驻多在线与长连接系统防单点卡死.*单连接排队写/);

  const qaRules = read('references/qa-acceptance.md');
  assert.match(qaRules, /全站 HTTP \/ WebSocket 路由鉴权挂载.*初始化安装向导防重入.*子账号越权边界/);

  const loopRules = read('references/frontend-delivery-loop.md');
  assert.match(loopRules, /默认挂载本机原有的数据库和数据目录启动/);
  assert.match(loopRules, /#\/` 哈希路由单页.*旧内存包/);

  const pkgRules = read('references/release-packaging.md');
  assert.match(pkgRules, /双语言或双架构并存过渡期.*主力运行版本/);

  const obsRules = read('references/observability-debugging.md');
  assert.match(obsRules, /贴日志排障首句先定性.*一键查看命令/);

  const fbRules = read('references/delivery-feedback.md');
  assert.match(fbRules, /代写转发给朋友\/客户\/合作方的总结先去黑话并对准口吻.*告知原因与注意事项/);

  const policy = read('references/source-policy.md');
  assert.match(policy, /二轮实战对话复盘补强（2026-12-03）/);
});

test('三轮实战复盘四项新规与全入口（SKILL/quick-core/全局短块/README）同步贯通', () => {
  assert.match(read('references/performance-baseline.md'), /脱离当前 HTTP 请求上下文.*取消信号.*其他页面的同类阻塞接口/);
  assert.match(read('references/delivery-feedback.md'), /严防 `2 \/ 0` 分母错乱.*单条执行明细列表/);
  assert.match(read('references/delivery-feedback.md'), /用户中途喊停要求先讲解参数时立即停手/);
  assert.match(read('references/frontend-interface-quality.md'), /表格行内操作收敛与弹窗筛选栏防全局样式污染/);

  const entry = read('SKILL.md');
  assert.ok(Buffer.byteLength(entry) <= 5000, `SKILL.md 超出 5000B：${Buffer.byteLength(entry)}`);
  assert.match(entry, /批处理走后台防刷新断.*导入容错配导出.*删记录二次确认清残影/);

  const core = read('references/quick-core.md');
  assert.ok(Buffer.byteLength(core) <= 3500, `quick-core.md 超出 3500B：${Buffer.byteLength(core)}`);
  assert.match(core, /禁原生丑控件\/裸露状态码.*网页文件默认英文名/);
  assert.match(core, /启动连旧数据并给测试登录方式/);
  assert.match(core, /耗时批处理走后台防刷新断，导入容错配导出/);

  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  assert.match(readme, /实战防坑护栏/);
  assert.match(readme, /并进同一个面板/);
});

test('四轮实战复盘五项深夜踩坑细则（解压即用平铺打包/宽屏双栏弹窗/真实枚举核验/吸顶实色防穿透/暂停续跑保统计）全部落盘', () => {
  assert.match(read('references/release-packaging.md'), /默认平铺打包、解压即用.*tar -tzf.*空顶层文件夹/);
  assert.match(read('references/frontend-interface-quality.md'), /宽屏双栏紧凑布局（`880px–1040px`）一屏呈现/);
  assert.match(read('references/frontend-interface-quality.md'), /吸顶表头实色防穿透与表格列间距防撞字.*100% 不透明实色背景/);
  assert.match(read('references/code-craft.md'), /跨模块关联查询必核写入端真实枚举与主键格式/);
  assert.match(read('references/code-craft.md'), /暂停后继续\/重启严禁重置累计统计/);
  assert.match(read('references/quick-core.md'), /关联查询先核写入端真实枚举值/);
  assert.match(read('references/quick-core.md'), /任务暂停再继续禁重置累计统计/);
  assert.match(read('references/source-policy.md'), /四轮实战复盘补强（2026-12-03 深夜）/);
});

test('定时巡检试跑三项细则（表格勾选工具栏防误删/运行期与网页审计日志同步/防收录直写与Nginx安全头继承）落盘', () => {
  assert.match(read('references/frontend-interface-quality.md'), /保持原工具栏稳定不跳变.*严禁传 `null` 把操作入口误删/);
  assert.match(read('references/observability-debugging.md'), /运行期关键业务事件不得只闷在内部库里.*操作\/审计日志/);
  assert.match(read('references/seo-engineering.md'), /禁止被搜索引擎收录.*Strict-Transport-Security/);
  assert.match(read('references/source-policy.md'), /定时巡检试跑复盘补强（2026-12-04 凌晨）/);
});

test('五轮实战复盘六项细则（切筛选清隐藏勾选/真排序核验/原始载荷无损导出/探测禁覆写动态模式/宝塔重启等锁与错峰重连）落盘', () => {
  const uiRules = read('references/frontend-interface-quality.md');
  assert.match(uiRules, /隐藏勾选项.*`tbody` 渲染的是排序后数组.*剩余冷却时长/);

  const craftRules = read('references/code-craft.md');
  assert.match(craftRules, /全选哨兵值/);
  assert.match(craftRules, /原始导入载荷无损保留与探测禁覆写用户模式.*Raw Payload.*静态固定值/);

  const perfRules = read('references/performance-baseline.md');
  assert.match(perfRules, /常驻进程平滑重启等锁与错峰自动重连.*进程管理器.*免重启零掉线/);

  assert.match(read('references/source-policy.md'), /五轮实战对话复盘补强（2026-12-04 03:10）/);
});

test('六轮实战复盘五项细则（静默刷新筛选计数与全站扫盲/服务端全量排序/启动日志带版本与主动更包/API防SPA兜底与掉线原因/主力栈前后端一步启动）落盘', () => {
  const uiRules = read('references/frontend-interface-quality.md');
  assert.match(uiRules, /对全量匹配记录排序后再分页.*严禁只排当前页内存切片/);
  assert.match(uiRules, /无感静默刷新列表、顶部汇总卡片与各筛选标签括号计数.*其他列表页/);

  const obsRules = read('references/observability-debugging.md');
  assert.match(obsRules, /`git commit` 短哈希与 `build_time`/);
  assert.match(obsRules, /漏打掉线瞬间的触发原因/);
  assert.match(obsRules, /SPA `index\.html` 兜底伪装成 `HTTP 200`/);

  assert.match(read('references/frontend-delivery-loop.md'), /主力技术栈一步拉起后端与前端完整可访问界面/);
  assert.match(read('references/release-packaging.md'), /主动同步刷新最新部署包并附路径/);
  assert.match(read('references/source-policy.md'), /六轮实战对话复盘补强（2026-12-04 14:05）/);
});

test('零容忍无日志哑巴项目：全局规则、SKILL、小改、路由、精简摘要与验收全链路强制落盘可排查日志', () => {
  const { spawnSync } = require('node:child_process');
  const script = path.join(skill, 'scripts/read-rules.js');

  assert.match(globalAgents, /新项目必落 `log\/` 禁黑盒/);

  const entry = read('SKILL.md');
  const codeRow = entry.split('\n').find(l => l.startsWith('| 规划/二开/配置/代码 |'));
  const backendRow = entry.split('\n').find(l => l.startsWith('| 后端/接口 |'));
  assert.ok(codeRow && codeRow.includes('observability-debugging.md'), '代码实现场景必须直接加载日志规范');
  assert.ok(backendRow && backendRow.includes('observability-debugging.md'), '后端/接口场景必须直接加载日志规范');
  assert.match(entry, /新项目必落 `log\/` 脱敏日志禁黑盒/);

  assert.match(read('references/quick-core.md'), /新项目必建 `log\/` 日志禁黑盒/);
  assert.match(read('references/routing.md'), /严禁无日志哑巴项目/);
  assert.match(read('references/verification-report.md'), /无日志输出的“哑巴项目”视同未完成/);

  const compactBackend = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '后端'], { encoding: 'utf8' });
  assert.equal(compactBackend.status, 0, compactBackend.stderr);
  for (const key of [
    '严禁交付无日志输出的“哑巴项目”',
    '每次进程启动新建一份带时间戳的日志文件',
    '启动首屏必打日志路径、进程与构建版本',
    '接口、任务与外部调用必记耗时和错误',
    '断线根因不得漏打',
    '交付必开日志文件核对并给完整路径',
  ]) {
    assert.ok(compactBackend.stdout.includes(key), `后端精简摘要不得截断丢失日志核心门槛：${key}`);
  }
});

test('多文件改动（4+读改文件）免指令强制调内置短命子智能体不重叠分片且告知分工全入口贯通', () => {
  const { spawnSync } = require('node:child_process');
  const script = path.join(skill, 'scripts/read-rules.js');

  assert.match(globalAgents, /4\+读改文件免指令调短命子智能体分片并告知/);
  assert.match(read('SKILL.md'), /4\+独立文件\/长任务主动开短命子智能体/);
  assert.match(read('references/quick-core.md'), /需读改 4\+ 独立文件（免指令调内置短命子智能体分片并告知分工）/);

  const agentRules = read('references/agentic-execution.md');
  assert.doesNotMatch(agentRules, /拆分成本更高时直接完成/);
  assert.match(agentRules, /invoke_subagent/);
  assert.match(agentRules, /无感触发 \+ 显式可知/);
  assert.match(agentRules, /先定统一底座再派活/);
  assert.match(agentRules, /文件严格互斥不重叠/);
  assert.match(agentRules, /用完即退，禁碰 Git 与打包/);

  const compactImpl = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '后端'], { encoding: 'utf8' });
  assert.equal(compactImpl.status, 0, compactImpl.stderr);
  assert.ok(compactImpl.stdout.includes('4+ 读改文件免指令调内置短命子智能体并告知分工'), '常规实现阶段摘要必须直接提示 4+ 文件免指令短命子智能体分片');
});

test('三合一升级：反盲从直说纠偏、四道性能硬门槛与务实模块化禁千行巨无霸全链路贯通', () => {
  const { spawnSync } = require('node:child_process');
  const script = path.join(skill, 'scripts/read-rules.js');

  assert.match(globalAgents, /做法有坑禁附和直说/);
  assert.match(read('SKILL.md'), /做法有坑禁附和直说/);
  assert.match(read('references/quick-core.md'), /做法有坑禁附和直说/);
  assert.match(read('references/novice-clarification.md'), /业务目标优先，错误做法禁附和必直说/);

  const perfRules = read('references/performance-baseline.md');
  for (const phrase of [
    '默认按千级数据与多页并发写代码',
    '查询筛选走纯只读快路径禁持锁写盘',
    '常驻多在线与长连接系统防单点卡死',
    '搜索筛选加防抖且切换必取消旧请求',
    '高频推送节流合并刷新禁整表重绘',
    '隐藏页签与后台窗口必须暂停轮询',
  ]) {
    assert.ok(perfRules.includes(phrase), `性能底线缺少硬门槛：${phrase}`);
  }

  assert.match(read('references/code-craft.md'), /务实模块化：禁千行巨无霸也禁空壳设计/);
  assert.match(read('references/source-policy.md'), /反盲从坦诚纠偏、四道性能硬门槛与务实模块化升级（2026-12-04 15:52）/);

  const compact = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '前端,接口'], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  assert.equal(compact.status, 0, compact.stderr);
  assert.ok(Buffer.byteLength(compact.stdout) <= 45000, `精简摘要超出 45KB 预算：${Buffer.byteLength(compact.stdout)}`);
  for (const key of [
    '默认按千级数据与多页并发写代码',
    '查询筛选走纯只读快路径禁持锁写盘',
    '搜索筛选加防抖且切换必取消旧请求',
    '高频推送节流合并刷新禁整表重绘',
    '隐藏页签与后台窗口必须暂停轮询',
    '务实模块化：禁千行巨无霸也禁空壳设计',
    '业务目标优先，错误做法禁附和必直说',
  ]) {
    assert.ok(compact.stdout.includes(key), `精简摘要不得截断丢失新门槛：${key}`);
  }
});

test('七轮实战复盘十项细则（静态全目录清旧打包/轮询禁套遮罩与空值兜底/弹窗清空瘦身与字典全站同步/故障切换同组隔离/错误码分级与均衡调度）落盘', () => {
  const { spawnSync } = require('node:child_process');
  const script = path.join(skill, 'scripts/read-rules.js');

  const pkgRules = read('references/release-packaging.md');
  assert.match(pkgRules, /唯一脚本固化平铺打包、清垃圾与真版本核验/);
  assert.match(pkgRules, /前端静态产物清旧且包内仅留唯一生效目录、禁带扩展头/);

  const uiRules = read('references/frontend-interface-quality.md');
  assert.match(uiRules, /区分首次加载与静默刷新，禁轮询套遮罩/);
  assert.match(uiRules, /弹窗提交清空表单、响应瘦身秒关且派生可调参数/);
  assert.match(uiRules, /字典增删全站扫盲同步刷新跨页签缓存/);

  const craftRules = read('references/code-craft.md');
  assert.match(craftRules, /同仓多进程共用默认常量且诊断与业务同参数/);
  assert.match(craftRules, /故障切换与自动补位严禁越出用户选定范围/);
  assert.match(craftRules, /外部协议错误码分级处置禁一锅端误杀/);

  const perfRules = read('references/performance-baseline.md');
  assert.match(perfRules, /多节点调度区分临时冷却与永久隔离并均衡分发/);

  assert.match(read('references/source-policy.md'), /七轮实战对话复盘补强（2026-12-05 凌晨）/);

  const compact = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '前端,接口'], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  assert.equal(compact.status, 0, compact.stderr);
  assert.ok(Buffer.byteLength(compact.stdout) <= 45000, `精简摘要超出 45KB 预算：${Buffer.byteLength(compact.stdout)}`);
  for (const key of [
    '区分首次加载与静默刷新，禁轮询套遮罩',
    '弹窗提交清空表单、响应瘦身秒关且派生可调参数',
    '字典增删全站扫盲同步刷新跨页签缓存',
    '同仓多进程共用默认常量且诊断与业务同参数',
    '故障切换与自动补位严禁越出用户选定范围',
    '外部协议错误码分级处置禁一锅端误杀',
    '多节点调度区分临时冷却与永久隔离并均衡分发',
  ]) {
    assert.ok(compact.stdout.includes(key), `精简摘要不得截断丢失七轮细则：${key}`);
  }
});

test('通用性防污染门禁：全技能通用规则严禁夹带特定项目或垂直业务黑话', () => {
  const excluded = new Set([
    'source-policy.md',
    'source-original.md',
    'source-speed.md',
    'full-production-engineering.md',
    'upstream-notes.md',
  ]);
  const forbidden = [
    '群发', '换号', '测活', '锁区', '粘性出口', '代理池', '坐席', '号池',
    '封号', '宝塔', '售后导出', '账号上下线', '掉线风控', 'wsxyyk', 'wssxrz',
    'WhatsApp', '全参', '六段', '补发', '抢登下线', '代理超时', '拉黑', 'car-guide',
  ];
  const targets = [
    path.join(skill, 'SKILL.md'),
    path.join(root, 'global-AGENTS.example.md'),
    ...fs.readdirSync(path.join(skill, 'references'))
      .filter(f => f.endsWith('.md') && !excluded.has(f))
      .map(f => path.join(skill, 'references', f)),
  ];
  const violations = [];
  for (const file of targets) {
    const body = fs.readFileSync(file, 'utf8');
    const hit = forbidden.filter(term => body.includes(term));
    if (hit.length) violations.push(`${path.relative(root, file)}: ${hit.join(', ')}`);
  }
  assert.deepEqual(violations, [], `通用规则出现特定项目业务词汇：\n${violations.join('\n')}`);
});

test('八轮实战复盘三项通用细则（操作后保筛选分页防误删/包内仅留唯一静态目录禁扩展头/喊停即中断子代理核现场）落盘', () => {
  const { spawnSync } = require('node:child_process');
  const script = path.join(skill, 'scripts/read-rules.js');

  assert.match(read('references/frontend-interface-quality.md'), /操作与刷新后严禁重置当前筛选、分组与分页状态/);
  assert.match(read('references/release-packaging.md'), /前端静态产物清旧且包内仅留唯一生效目录、禁带扩展头.*xattr/);
  assert.match(read('references/agentic-execution.md'), /立即中断全部运行中的子智能体/);
  assert.match(read('references/source-policy.md'), /八轮实战对话复盘补强（2026-12-05 04:15）/);

  const compact = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '前端,接口'], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  assert.equal(compact.status, 0, compact.stderr);
  assert.ok(Buffer.byteLength(compact.stdout) <= 45000, `精简摘要超出 45KB 预算：${Buffer.byteLength(compact.stdout)}`);
  assert.ok(compact.stdout.includes('操作与刷新后严禁重置当前筛选、分组与分页状态'), '精简摘要不得截断丢失八轮前端核心防误删规则');
});

test('九轮实战复盘五项通用细则（单节点隔离与重连归队/单一版本源错位预警/锁释放冷启动与切态清全量/无错不发空附件与流程引导/局域网通配地址实时IP）落盘', () => {
  const { spawnSync } = require('node:child_process');
  const script = path.join(skill, 'scripts/read-rules.js');

  assert.match(read('references/performance-baseline.md'), /单节点异常只隔离不停全局且重连自动归队/);
  assert.match(read('references/release-packaging.md'), /单一版本源注入前后端并做版本错位预警/);
  assert.match(read('references/code-craft.md'), /锁必全路径释放、冷启动禁半态重拷贝且切态清全量/);
  assert.match(read('references/delivery-feedback.md'), /无错不发空附件且交互流程缺前置须给引导/);
  assert.match(read('references/frontend-delivery-loop.md'), /局域网跨设备联调须绑通配地址并现查实时 IP/);
  assert.match(read('references/source-policy.md'), /九轮实战对话复盘补强（2026-12-06）/);

  const compact = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '前端,接口'], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  assert.equal(compact.status, 0, compact.stderr);
  assert.ok(Buffer.byteLength(compact.stdout) <= 45000, `精简摘要超出 45KB 预算：${Buffer.byteLength(compact.stdout)}`);
  for (const key of [
    '单节点异常只隔离不停全局且重连自动归队',
    '锁必全路径释放、冷启动禁半态重拷贝且切态清全量',
    '无错不发空附件且交互流程缺前置须给引导',
  ]) {
    assert.ok(compact.stdout.includes(key), `精简摘要不得截断丢失九轮细则：${key}`);
  }
});

test('十轮实战复盘五项通用细则（URL路由防刷新回首页/资金履约行锁防重付/防亏定价与多租户复合键/白标零泄漏与试跑模式/客户端内置崩溃日志）落盘', () => {
  const { spawnSync } = require('node:child_process');
  const script = path.join(skill, 'scripts/read-rules.js');

  const uiRules = read('references/frontend-interface-quality.md');
  assert.match(uiRules, /<select>/);
  assert.match(uiRules, /页面导航状态必须同步 URL，刷新严禁跳回首页/);

  const craftRules = read('references/code-craft.md');
  assert.match(craftRules, /资金与外部履约须行锁原子认领，防并发重付漏发/);
  assert.match(craftRules, /定价折扣必设成本防倒挂校验且多租户按复合键隔离/);

  assert.match(read('references/delivery-feedback.md'), /对外边界零泄漏上游通道且涉资流程提供无损试跑模式/);
  assert.match(read('references/observability-debugging.md'), /客户端与插件内置异常诊断视图，不让用户翻系统底层日志/);
  assert.match(read('references/source-policy.md'), /十轮实战对话复盘补强（2026-12-07）/);

  const compact = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '前端,接口'], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  assert.equal(compact.status, 0, compact.stderr);
  assert.ok(Buffer.byteLength(compact.stdout) <= 45000, `精简摘要超出 45KB 预算：${Buffer.byteLength(compact.stdout)}`);
  for (const key of [
    '页面导航状态必须同步 URL，刷新严禁跳回首页',
    '资金与外部履约须行锁原子认领，防并发重付漏发',
    '定价折扣必设成本防倒挂校验且多租户按复合键隔离',
    '对外边界零泄漏上游通道且涉资流程提供无损试跑模式',
  ]) {
    assert.ok(compact.stdout.includes(key), `精简摘要不得截断丢失十轮细则：${key}`);
  }
});

test('十一轮实战复盘六项通用细则（默认私有仓/纯源码剔无关/报价校验与配置落盘/媒体去重不锁死/扫码自动推进禁刷屏/气泡定宽与同版联调）落盘', () => {
  const { spawnSync } = require('node:child_process');
  const script = path.join(skill, 'scripts/read-rules.js');

  assert.match(read('references/git-team-delivery.md'), /新建远端仓库默认私有防泄密/);
  assert.match(read('references/release-packaging.md'), /纯源码交付包先剔除无关内部模块/);
  const craftRules = read('references/code-craft.md');
  assert.match(craftRules, /外部报价校验有效状态且保存配置必持久化落盘/);
  assert.match(craftRules, /高频媒体服务端去重缓存且同步禁握实体级写锁/);
  assert.match(read('references/delivery-feedback.md'), /异步扫码与机器人交互全自动推进且禁刷屏/);
  assert.match(read('references/frontend-interface-quality.md'), /Flex 气泡父定宽防缩窄且避免多重嵌套滚动条/);
  assert.match(read('references/frontend-delivery-loop.md'), /前后端联调须同步生效后再报可用/);
  assert.match(read('references/source-policy.md'), /十一轮实战对话复盘补强（2026-12-08）/);

  const compact = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '前端,接口'], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  assert.equal(compact.status, 0, compact.stderr);
  assert.ok(Buffer.byteLength(compact.stdout) <= 45000, `精简摘要超出 45KB 预算：${Buffer.byteLength(compact.stdout)}`);
  for (const key of [
    '外部报价校验有效状态且保存配置必持久化落盘',
    '高频媒体服务端去重缓存且同步禁握实体级写锁',
    '异步扫码与机器人交互全自动推进且禁刷屏',
  ]) {
    assert.ok(compact.stdout.includes(key), `精简摘要不得截断丢失十一轮细则：${key}`);
  }
});

test('十二轮用户部署要求与聊天界面细则（面板直起禁多余脚本且原生读env端口/已读清红点滚底/禁彩色边框彩虹图标）落盘', () => {
  const { spawnSync } = require('node:child_process');
  const script = path.join(skill, 'scripts/read-rules.js');

  assert.match(read('references/release-packaging.md'), /直起主程序禁强塞多余脚本且原生自读 `\.env`/);
  assert.match(read('references/configuration-localization.md'), /主程序原生直读 `\.env` 配端口不靠启动脚本/);
  const uiRules = read('references/frontend-interface-quality.md');
  assert.match(uiRules, /即时沟通同步已读清角标、自动滚底且零结果显式告警/);
  assert.match(uiRules, /严禁给指标卡堆彩色边框/);
  assert.match(read('references/source-policy.md'), /十二轮实战复盘与用户架构明确要求补强（2026-12-08）/);

  const compact = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '前端,接口'], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  assert.equal(compact.status, 0, compact.stderr);
  assert.ok(Buffer.byteLength(compact.stdout) <= 45000, `精简摘要超出 45KB 预算：${Buffer.byteLength(compact.stdout)}`);
  assert.ok(compact.stdout.includes('即时沟通同步已读清角标、自动滚底且零结果显式告警'), '精简摘要不得截断丢失十二轮聊天细则');
});

test('十三轮实战复盘五项通用细则（纯字母数字二进制/精简env注释/区分未激活与真缺权/批量单条超时/ORM正常空查不打红字）落盘', () => {
  const { spawnSync } = require('node:child_process');
  const script = path.join(skill, 'scripts/read-rules.js');

  assert.match(read('references/release-packaging.md'), /二进制文件纯字母数字命名禁带特殊符号/);
  assert.match(read('references/configuration-localization.md'), /配置示例精简且附中文注释不造生僻环境变量/);
  assert.match(read('references/code-craft.md'), /外部校验区分未激活与真缺权且同步补齐自申请权限/);
  assert.match(read('references/performance-baseline.md'), /批量异步任务单条设独立超时防局部挂死拖垮进度/);
  assert.match(read('references/observability-debugging.md'), /ORM 正常空查不打错级红字日志/);
  assert.match(read('references/source-policy.md'), /十三轮实战对话复盘补强（2026-12-08 下午）/);

  const compact = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '前端,接口'], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  assert.equal(compact.status, 0, compact.stderr);
  assert.ok(Buffer.byteLength(compact.stdout) <= 45000, `精简摘要超出 45KB 预算：${Buffer.byteLength(compact.stdout)}`);
  for (const key of [
    '外部校验区分未激活与真缺权且同步补齐自申请权限',
    '批量异步任务单条设独立超时防局部挂死拖垮进度',
  ]) {
    assert.ok(compact.stdout.includes(key), `精简摘要不得截断丢失十三轮细则：${key}`);
  }
});

test('十四轮浏览器调试 MCP 主动直抓控制台与网络请求规则落盘', () => {
  const { spawnSync } = require('node:child_process');
  const script = path.join(skill, 'scripts/read-rules.js');

  assert.match(read('references/frontend-delivery-loop.md'), /已挂 Chrome DevTools MCP 时直抓控制台与网络请求/);
  assert.match(read('references/observability-debugging.md'), /chrome-devtools/);
  assert.match(read('references/source-policy.md'), /十四轮浏览器调试 MCP 联动补强（2026-12-08 傍晚）/);

  const compact = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '前端,接口'], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  assert.equal(compact.status, 0, compact.stderr);
  assert.ok(Buffer.byteLength(compact.stdout) <= 45000, `精简摘要超出 45KB 预算：${Buffer.byteLength(compact.stdout)}`);
});


test('十五轮实战复盘通用细则（SQLite WAL与4xx禁重试/目标数任务防误停与资源归还/多供应商可插拔与全量检索/多图页拆目录/纯源码零二进制与只读看后台）落盘', () => {
  const { spawnSync } = require('node:child_process');
  const script = path.join(skill, 'scripts/read-rules.js');

  assert.match(read('references/performance-baseline.md'), /SQLite 必开 WAL 且确定性 4xx 禁退避重试/);
  const craftRules = read('references/code-craft.md');
  assert.match(craftRules, /目标成功数任务禁局部波动误停且租用资源必归还/);
  assert.match(craftRules, /多供应商通道做可插拔驱动且字典全量检索禁截断/);
  assert.match(read('references/frontend-interface-quality.md'), /多图静态页默认拆分资源目录禁塞巨型单 HTML/);
  assert.match(read('references/release-packaging.md'), /确认零二进制残留/);
  assert.match(read('references/release-packaging.md'), /醒目提示复制为 `\.env`/);
  assert.match(read('references/observability-debugging.md'), /按天自动切分轮转日志文件/);
  assert.match(read('references/delivery-feedback.md'), /严禁未经明确指令擅自点击任何开关/);
  assert.match(read('references/source-policy.md'), /十五轮实战对话复盘补强（2026-12-09）/);

  const compact = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '前端,接口'], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  assert.equal(compact.status, 0, compact.stderr);
  assert.ok(Buffer.byteLength(compact.stdout) <= 45000, `精简摘要超出 45KB 预算：${Buffer.byteLength(compact.stdout)}`);
  for (const key of [
    'SQLite 必开 WAL 且确定性 4xx 禁退避重试',
    '目标成功数任务禁局部波动误停且租用资源必归还',
    '多供应商通道做可插拔驱动且字典全量检索禁截断',
    '多图静态页默认拆分资源目录禁塞巨型单 HTML',
  ]) {
    assert.ok(compact.stdout.includes(key), `精简摘要不得截断丢失十五轮细则：${key}`);
  }
});

test('十六轮实战复盘通用细则（种子脚本重跑幂等/动态出口断旧连接池/下拉弹窗防死锁与禁闪全量/空参禁查全库与会话版本号踢人/在途收尾末次重查）落盘', () => {
  const { spawnSync } = require('node:child_process');
  const script = path.join(skill, 'scripts/read-rules.js');

  assert.match(read('references/database-upgrade-safety.md'), /种子数据与部署初始化脚本必须支持重跑幂等/);
  const craftRules = read('references/code-craft.md');
  assert.match(craftRules, /动态切换出口必断旧连接池且禁跨独立身份复用长连接/);
  assert.match(craftRules, /严禁空数组静默回退拉取全库资源/);
  assert.match(craftRules, /session_version/);
  assert.match(craftRules, /超时释放前做末次状态重查/);
  const uiRules = read('references/frontend-interface-quality.md');
  assert.match(uiRules, /下拉开弹窗防焦点死锁、通知自动收起且筛选禁先闪全量/);
  assert.match(uiRules, /不返回库存数的通道选择器须将已配置可用项置顶/);
  assert.match(read('references/delivery-feedback.md'), /保留原上传源文件格式/);
  assert.match(read('references/source-policy.md'), /十六轮实战对话复盘补强（2026-12-11）/);

  const compact = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '前端,接口'], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  assert.equal(compact.status, 0, compact.stderr);
  assert.ok(Buffer.byteLength(compact.stdout) <= 45000, `精简摘要超出 45KB 预算：${Buffer.byteLength(compact.stdout)}`);
  for (const key of [
    '动态切换出口必断旧连接池且禁跨独立身份复用长连接',
    '下拉开弹窗防焦点死锁、通知自动收起且筛选禁先闪全量',
  ]) {
    assert.ok(compact.stdout.includes(key), `精简摘要不得截断丢失十六轮细则：${key}`);
  }
});

test('十七轮升级：新增功能必按已落盘源码直出纯文本运行树（全入口贯通）及六项实战通用细则落盘', () => {
  const { spawnSync } = require('node:child_process');
  const script = path.join(skill, 'scripts/read-rules.js');

  const freshGlobal = fs.readFileSync(path.join(root, 'global-AGENTS.example.md'), 'utf8');
  const freshEntry = read('SKILL.md');
  const freshQuick = read('references/quick-core.md');
  const freshReport = read('references/verification-report.md');

  assert.ok(Buffer.byteLength(freshGlobal.trim()) <= 1800, `global-AGENTS 超出 1800B：${Buffer.byteLength(freshGlobal.trim())}`);
  assert.ok(Buffer.byteLength(freshEntry) <= 5000, `SKILL.md 超出 5000B：${Buffer.byteLength(freshEntry)}`);
  assert.ok(Buffer.byteLength(freshQuick) <= 3500, `quick-core.md 超出 3500B：${Buffer.byteLength(freshQuick)}`);

  assert.match(freshGlobal, /新功能按源码出运行树/);
  assert.match(freshEntry, /新功能按源码出运行树/);
  assert.match(freshQuick, /新功能必读已写源码直出纯文本运行树（以代码为准，禁凭上下文脑补或擅造 HTML）/);
  assert.match(freshReport, /新功能必现读已落盘源码直出纯文本运行树，严格以代码为准/);
  assert.match(freshReport, /100% 以实际代码运行逻辑为准/);
  assert.match(freshReport, /严禁自作主张生成复杂的 `\.html` 可视化网页文件/);

  assert.match(read('references/configuration-localization.md'), /共用 Redis 或缓存须配独立前缀防多套实例串台/);
  assert.match(read('references/release-packaging.md'), /严禁拿线上环境挤牙膏盲试，复杂外部或容器链路先闭环自证再发包/);
  assert.match(read('references/code-craft.md'), /未经明确授权严禁缺货时静默跨源混调补货/);
  assert.match(read('references/delivery-feedback.md'), /是否仅提取剩余可用数量/);
  assert.match(read('references/frontend-interface-quality.md'), /禁再设默认关闭的隐藏全局总开关/);
  assert.match(read('references/source-policy.md'), /十七轮实战复盘与「按实际代码直出运行树」强制交付升级（2026-12-15）/);

  const compact = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '前端,接口'], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  assert.equal(compact.status, 0, compact.stderr);
  assert.ok(Buffer.byteLength(compact.stdout) <= 45000, `精简摘要超出 45KB 预算：${Buffer.byteLength(compact.stdout)}`);
  assert.ok(compact.stdout.includes('新功能必现读已落盘源码直出纯文本运行树，严格以代码为准'), '精简摘要必须保留按实际代码直出运行树核心要求');
});

test('十八轮实战复盘四项通用细则（脱离PTY禁裸print防EIO/事件循环禁重计算磁盘阻塞/多Worker启动禁并发DDL与同表嵌套连接MDL死锁/持久化自定义菜单自动增量补齐）落盘', () => {
  const { spawnSync } = require('node:child_process');
  const script = path.join(skill, 'scripts/read-rules.js');

  assert.match(read('references/observability-debugging.md'), /严禁裸调 `print` 直写可能已断开的父终端 `PTY` 触发 `EIO`/);
  assert.match(read('references/performance-baseline.md'), /单线程事件循环禁同步跑重计算与磁盘循环/);
  assert.match(read('references/database-upgrade-safety.md'), /多进程启动禁并发跑 DDL 且禁持未提交事务嵌套同表新连接/);
  assert.match(read('references/code-craft.md'), /必须对已有存档菜单做增量自动合并补齐/);
  assert.match(read('references/source-policy.md'), /十八轮实战对话复盘补强（2026-12-15 晚）/);

  const compact = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '前端,接口'], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  assert.equal(compact.status, 0, compact.stderr);
  assert.ok(Buffer.byteLength(compact.stdout) <= 45000, `精简摘要超出 45KB 预算：${Buffer.byteLength(compact.stdout)}`);
  assert.ok(compact.stdout.includes('单线程事件循环禁同步跑重计算与磁盘循环'), '精简摘要不得截断丢失十八轮事件循环防卡死细则');
});

test('十九轮实战复盘六项通用细则（入站禁静默吞包假回执/非HTTPS复制降级与侧栏挂载及宽表防1118/热路径异步审计与共享读锁/联调必跑本程序真实链路/多宿主隔离与防崩溃键误报/客户端物理剥离与黑盒自攻核验）落盘', () => {
  const { spawnSync } = require('node:child_process');
  const script = path.join(skill, 'scripts/read-rules.js');

  assert.match(read('references/code-craft.md'), /严禁静默丢弃载荷却向发送方伪造“已送达成功回执（`ACK`）”/);
  assert.match(read('references/code-craft.md'), /按宿主包名\/变体显式隔离专属存储容器/);
  assert.match(read('references/frontend-interface-quality.md'), /一键复制按钮必须兼容非 HTTPS.*navigator\.clipboard/);
  assert.match(read('references/database-upgrade-safety.md'), /Error 1118/);
  assert.match(read('references/performance-baseline.md'), /纯读列表查询须用共享读锁/);
  assert.match(read('references/observability-debugging.md'), /严格区分“正常版本记录”与“真实异常计数”防重启永久误报/);
  assert.match(read('references/release-packaging.md'), /对外客户端二进制物理剥离内部模块并做黑盒逆向自攻核验/);
  assert.match(read('references/verification-report.md'), /联调必跑本项目真实链路且先核进程已重启/);
  assert.match(read('references/source-policy.md'), /十九轮实战对话复盘补强（2026-12-16）/);

  const compact = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '前端,接口'], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  assert.equal(compact.status, 0, compact.stderr);
  assert.ok(Buffer.byteLength(compact.stdout) <= 45000, `精简摘要超出 45KB 预算：${Buffer.byteLength(compact.stdout)}`);
  assert.ok(compact.stdout.includes('联调必跑本项目真实链路且先核进程已重启'), '精简摘要不得截断丢失十九轮真实链路联调细则');
});

test('二十轮实战复盘四项通用细则（跨服务枚举显式映射禁透传内部数字码/客户端千级记录禁塞偏好设置静默截断与滑动禁扫盘/加固绑定运行期代码哈希防离线仿真且禁静态检查冒充复攻并挤水分/多轮高风险真机跑稳先锁里程碑提交）落盘', () => {
  const { spawnSync } = require('node:child_process');
  const script = path.join(skill, 'scripts/read-rules.js');

  assert.match(read('references/code-craft.md'), /严禁将本系统内部数字状态码原样透传给外部接口触发 `400`/);
  assert.match(read('references/performance-baseline.md'), /严禁塞进轻量级偏好设置.*或设隐式低上限静默截断丢弃旧数据/);
  assert.match(read('references/release-packaging.md'), /严禁拿静态符号\/魔数扫描通过冒充已完成攻防复测/);
  assert.match(read('references/release-packaging.md'), /严禁夸口“客户端绝对不可逆”/);
  assert.match(read('references/git-team-delivery.md'), /在已授权分支先提交锁死里程碑还原点/);
  assert.match(read('references/source-policy.md'), /二十轮实战对话复盘补强（2026-12-16 傍晚）/);

  const compact = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '前端,接口'], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  assert.equal(compact.status, 0, compact.stderr);
  assert.ok(Buffer.byteLength(compact.stdout) <= 45000, `精简摘要超出 45KB 预算：${Buffer.byteLength(compact.stdout)}`);
});


test('二十一轮升级：可插拔模块边界（自包含目录+单点注册表+窄接口降级）与五处挂钩零残影拆包全入口贯通', () => {
  const { spawnSync } = require('node:child_process');
  const script = path.join(skill, 'scripts/read-rules.js');

  const freshGlobal = fs.readFileSync(path.join(root, 'global-AGENTS.example.md'), 'utf8');
  const freshEntry = read('SKILL.md');
  const freshQuick = read('references/quick-core.md');

  assert.ok(Buffer.byteLength(freshGlobal) <= 1800, `global-AGENTS 超出 1800B：${Buffer.byteLength(freshGlobal)}`);
  assert.ok(Buffer.byteLength(freshEntry) <= 5000, `SKILL.md 超出 5000B：${Buffer.byteLength(freshEntry)}`);
  assert.ok(Buffer.byteLength(freshQuick) <= 3500, `quick-core.md 超出 3500B：${Buffer.byteLength(freshQuick)}`);

  assert.match(freshGlobal, /可插拔模块防卡顿/);
  assert.match(freshEntry, /插拔模块禁千行泥球\/空壳/);
  assert.match(freshQuick, /新模块单点插拔禁千行巨无霸与空壳/);
  assert.match(read('references/code-craft.md'), /可插拔模块边界：独立目录自包含与单点挂载易拆装/);
  assert.match(read('references/code-craft.md'), /单点注册表/);
  assert.match(read('references/release-packaging.md'), /按模块裁剪定制包或独立拆出功能时五处挂钩零残影摘除/);
  assert.match(read('references/source-policy.md'), /二十一轮可插拔模块边界与一键易拆架构升级（2026-12-16 晚）/);

  const compact = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '前端,接口'], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  assert.equal(compact.status, 0, compact.stderr);
  assert.ok(Buffer.byteLength(compact.stdout) <= 45000, `精简摘要超出 45KB 预算：${Buffer.byteLength(compact.stdout)}`);
  assert.ok(compact.stdout.includes('可插拔模块边界：独立目录自包含与单点挂载易拆装'), '精简摘要必须直接露出可插拔模块边界规范');
});

test('二十二轮升级：新增/修复结尾必附可复制转发的大白话更新说明（全入口贯通）及五项实战通用细则落盘', () => {
  const { spawnSync } = require('node:child_process');
  const script = path.join(skill, 'scripts/read-rules.js');

  const freshGlobal = fs.readFileSync(path.join(root, 'global-AGENTS.example.md'), 'utf8');
  const freshEntry = read('SKILL.md');
  const freshQuick = read('references/quick-core.md');
  const freshReport = read('references/verification-report.md');

  assert.ok(Buffer.byteLength(freshGlobal) <= 1800, `global-AGENTS 超出 1800B：${Buffer.byteLength(freshGlobal)}`);
  assert.ok(Buffer.byteLength(freshEntry) <= 5000, `SKILL.md 超出 5000B：${Buffer.byteLength(freshEntry)}`);
  assert.ok(Buffer.byteLength(freshQuick) <= 3500, `quick-core.md 超出 3500B：${Buffer.byteLength(freshQuick)}`);

  assert.match(freshGlobal, /新增\/修复附可转发白话更新/);
  assert.match(freshEntry, /新增\/修复附可转发白话更新说明/);
  assert.match(freshQuick, /新增\/修复附可转发白话更新说明/);
  assert.match(freshReport, /新增或修复结尾附可直接转发的大白话更新说明/);
  assert.match(freshReport, /本次更新说明（可直接复制转发）/);

  assert.match(read('references/code-craft.md'), /严禁拿列表旧缓存整表全量提交把他人刚改的新值静默盖回旧值/);
  assert.match(read('references/code-craft.md'), /严禁底层后台重试与上层超时重入队叠加双发/);
  assert.match(read('references/frontend-interface-quality.md'), /严禁拿列表旧缓存整单全量覆盖他人刚保存的新配置/);
  assert.match(read('references/performance-baseline.md'), /JSON\/文本响应默认开启 `gzip` 压缩/);
  assert.match(read('references/release-packaging.md'), /裁剪定制版或试验性编译混淆须在隔离副本构建自证/);
  assert.match(read('references/observability-debugging.md'), /unaligned tcache chunk/);
  assert.match(read('references/source-policy.md'), /二十二轮实战复盘与「新增\/修复结尾必附可转发大白话更新说明」全入口升级（2026-12-18）/);

  const compact = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '前端,接口'], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  assert.equal(compact.status, 0, compact.stderr);
  assert.ok(Buffer.byteLength(compact.stdout) <= 45000, `精简摘要超出 45KB 预算：${Buffer.byteLength(compact.stdout)}`);
  assert.ok(compact.stdout.includes('新增或修复结尾附可直接转发的大白话更新说明'), '精简摘要必须保留结尾转发版大白话更新说明要求');
});

test('二十三轮升级：无前端默认脚手架全面切换为自有私有仓库 fuyunnat/fuyun-ui 全链路贯通', () => {
  const freshEntry = read('SKILL.md');
  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  assert.ok(Buffer.byteLength(freshEntry) <= 5000, `SKILL.md 超出 5000B：${Buffer.byteLength(freshEntry)}`);
  assert.match(freshEntry, /无前端`fuyun-ui-scaffold\.md`/);
  assert.match(freshEntry, /无前端用 fuyun-ui/);
  assert.doesNotMatch(freshEntry, /mc-ui/);
  assert.match(readme, /https:\/\/github\.com\/fuyunnat\/fuyun-ui/);
  assert.doesNotMatch(readme, /MoeAgent\/mc-ui/);
  assert.ok(!fs.existsSync(path.join(skill, 'references/mc-ui-scaffold.md')), '旧 mc-ui-scaffold.md 应已移除');
  assert.ok(fs.existsSync(path.join(skill, 'references/fuyun-ui-scaffold.md')), '新 fuyun-ui-scaffold.md 应存在');
});

test('二十四轮升级：所有程序必带版本号（缺补 1.0.0、有则顺延递增）全入口与精简摘要贯通', () => {
  const { spawnSync } = require('node:child_process');
  const script = path.join(skill, 'scripts/read-rules.js');

  const freshGlobal = fs.readFileSync(path.join(root, 'global-AGENTS.example.md'), 'utf8');
  const freshEntry = read('SKILL.md');
  const freshQuick = read('references/quick-core.md');

  assert.ok(Buffer.byteLength(freshGlobal.trim()) <= 1800, `global-AGENTS 超出 1800B：${Buffer.byteLength(freshGlobal.trim())}`);
  assert.ok(Buffer.byteLength(freshEntry) <= 5000, `SKILL.md 超出 5000B：${Buffer.byteLength(freshEntry)}`);
  assert.ok(Buffer.byteLength(freshQuick) <= 3500, `quick-core.md 超出 3500B：${Buffer.byteLength(freshQuick)}`);

  assert.match(freshGlobal, /版本号缺补`1\.0\.0`有则每次发包必递增/);
  assert.match(freshEntry, /版本号缺补`1\.0\.0`有则每次改码发包必递增/);
  assert.match(freshQuick, /程序必带版本号（缺补 `1\.0\.0`、有则顺延递增，每次改码发包必自增）/);
  assert.match(read('references/code-craft.md'), /程序必带版本号（缺补 `1\.0\.0`、有则顺延递增）.*严禁把已有版本重置回 `1\.0\.0`/);
  assert.match(read('references/release-packaging.md'), /项目缺少版本号.*从 `1\.0\.0` 起步补齐，已有版本号时严格顺延原版本号递增/);
  assert.match(read('references/verification-report.md'), /标明本次补齐或顺延后的当前版本号/);
  assert.match(read('references/source-policy.md'), /二十四轮「所有程序必带版本号：缺则从 `1\.0\.0` 起步补齐，有则顺延递增」全入口升级（2026-12-18）/);

  const compact = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '前端,接口'], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  assert.equal(compact.status, 0, compact.stderr);
  assert.ok(Buffer.byteLength(compact.stdout) <= 45000, `精简摘要超出 45KB 预算：${Buffer.byteLength(compact.stdout)}`);
  assert.ok(compact.stdout.includes('程序必带版本号（缺补 `1.0.0`、有则顺延递增）'), '精简摘要必须保留程序版本号核心规范');
});

test('二十五轮升级：从零写前端强制复用 fuyun-ui 模板与现成组件、严禁手搓 UI 全入口贯通', () => {
  const { spawnSync } = require('node:child_process');
  const script = path.join(skill, 'scripts/read-rules.js');

  const freshGlobal = fs.readFileSync(path.join(root, 'global-AGENTS.example.md'), 'utf8');
  const freshEntry = read('SKILL.md');
  const freshQuick = read('references/quick-core.md');

  assert.ok(Buffer.byteLength(freshGlobal.trim()) <= 1800, `global-AGENTS 超出 1800B：${Buffer.byteLength(freshGlobal.trim())}`);
  assert.ok(Buffer.byteLength(freshEntry) <= 5000, `SKILL.md 超出 5000B：${Buffer.byteLength(freshEntry)}`);
  assert.ok(Buffer.byteLength(freshQuick) <= 3500, `quick-core.md 超出 3500B：${Buffer.byteLength(freshQuick)}`);

  assert.match(freshGlobal, /从零前端必用fuyun-ui禁手搓/);
  assert.match(freshEntry, /无前端用 fuyun-ui（从零必用模板组件禁手搓）/);
  assert.match(freshQuick, /从零写前端必复用 fuyun-ui 现成模板与组件禁手搓 UI/);
  assert.match(read('references/source-policy.md'), /二十五轮「从零写前端强制使用 `fuyun-ui` 脚手架模板与现成组件，严禁手搓 UI」全入口收口（2026-12-18）/);

  const compact = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '前端,接口'], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  assert.equal(compact.status, 0, compact.stderr);
  assert.ok(Buffer.byteLength(compact.stdout) <= 45000, `精简摘要超出 45KB 预算：${Buffer.byteLength(compact.stdout)}`);
  assert.ok(compact.stdout.includes('原位改现成母版与组件，禁删空手搓 UI'), '精简摘要必须直接提示原位改造现成母版与组件禁手搓 UI');
});

test('二十六轮升级：重活强制拆多路短命子智能体硬门禁与 12-18 下午至深夜四段实战通用防坑细则全链路落盘', () => {
  const { spawnSync } = require('node:child_process');
  const script = path.join(skill, 'scripts/read-rules.js');

  const freshGlobal = fs.readFileSync(path.join(root, 'global-AGENTS.example.md'), 'utf8');
  const freshEntry = read('SKILL.md');
  const freshQuick = read('references/quick-core.md');

  assert.ok(Buffer.byteLength(freshGlobal.trim()) <= 1800, `global-AGENTS 超出 1800B：${Buffer.byteLength(freshGlobal.trim())}`);
  assert.ok(Buffer.byteLength(freshEntry) <= 5000, `SKILL.md 超出 5000B：${Buffer.byteLength(freshEntry)}`);
  assert.ok(Buffer.byteLength(freshQuick) <= 3500, `quick-core.md 超出 3500B：${Buffer.byteLength(freshQuick)}`);

  assert.match(freshGlobal, /重活\/4\+读改文件免指令调短命子智能体分片并告知（禁单扛）/);
  assert.match(freshEntry, /重活或读\/改4\+文件必拆多路短命子智能体并行禁单扛/);
  assert.match(freshQuick, /含排障与续作禁单扛/);
  assert.match(read('references/task-lanes.md'), /前置底座仅限 1–3 个公共契约\/配置薄文件/);
  assert.match(read('references/agentic-execution.md'), /底座仅限 1–3 个薄契约，严禁主线程先单扛写完整个后端/);
  assert.match(read('references/agentic-execution.md'), /立项前置核验跨平台出包可行性与核心准入机制/);

  assert.match(read('references/fuyun-ui-scaffold.md'), /WebView.*--app.*复用.*fuyun-ui/s);
  assert.match(read('references/fuyun-ui-scaffold.md'), /1280px/);
  assert.match(read('references/fuyun-ui-scaffold.md'), /SVG/);
  assert.match(read('references/frontend-interface-quality.md'), /max-h-\[70vh\]/);
  assert.match(read('references/frontend-interface-quality.md'), /scopeKey/);
  assert.match(read('references/frontend-delivery-loop.md'), /严禁误杀.*本地预览服务进程/);
  assert.match(read('references/frontend-delivery-loop.md'), /404.*index\.html/);

  assert.match(read('references/code-craft.md'), /0 字节空文件/);
  assert.match(read('references/code-craft.md'), /inFlight/);
  assert.match(read('references/code-craft.md'), /100\.64\/10/);
  assert.match(read('references/performance-baseline.md'), /分片.*加锁批量落盘/);
  assert.match(read('references/delivery-feedback.md'), /edit_text/);

  assert.match(read('references/observability-debugging.md'), /最先打开本地 `log\/` 运行日志文件/);
  assert.match(read('references/observability-debugging.md'), /FileExistsError/);
  assert.match(read('references/database-upgrade-safety.md'), /SET GLOBAL time_zone/);
  assert.match(read('references/database-upgrade-safety.md'), /unzip -p \| mysql/);
  assert.match(read('references/configuration-localization.md'), /REDIS_DB/);
  assert.match(read('references/release-packaging.md'), /HideWindow: true/);
  assert.match(read('references/release-packaging.md'), /ChangeWindowMessageFilterEx/);
  assert.match(read('references/source-policy.md'), /二十六轮「重活强制拆多路短命子智能体硬门禁」与 12-18 下午至深夜四段实战全面复盘补强（2026-12-18 晚）/);

  const compact = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '前端,接口'], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  assert.equal(compact.status, 0, compact.stderr);
  assert.ok(Buffer.byteLength(compact.stdout) <= 45000, `精简摘要超出 45KB 预算：${Buffer.byteLength(compact.stdout)}`);
});

test('二十七轮升级：唯一版本源构建注入与每次改码发包强制自动递增（禁多处硬编码死锁 v1.0.0）及 23:14-23:43 实战细则全链路落盘', () => {
  const { spawnSync } = require('node:child_process');
  const script = path.join(skill, 'scripts/read-rules.js');

  const freshGlobal = fs.readFileSync(path.join(root, 'global-AGENTS.example.md'), 'utf8');
  const freshEntry = read('SKILL.md');
  const freshQuick = read('references/quick-core.md');

  assert.ok(Buffer.byteLength(freshGlobal.trim()) <= 1800, `global-AGENTS 超出 1800B：${Buffer.byteLength(freshGlobal.trim())}`);
  assert.ok(Buffer.byteLength(freshEntry) <= 5000, `SKILL.md 超出 5000B：${Buffer.byteLength(freshEntry)}`);
  assert.ok(Buffer.byteLength(freshQuick) <= 3500, `quick-core.md 超出 3500B：${Buffer.byteLength(freshQuick)}`);

  assert.match(freshGlobal, /版本号缺补`1\.0\.0`有则每次发包必递增/);
  assert.match(freshEntry, /版本号缺补`1\.0\.0`有则每次改码发包必递增/);
  assert.match(freshQuick, /每次改码发包必自增/);

  assert.match(read('references/code-craft.md'), /唯一权威版本源.*自动递增一次/);
  assert.match(read('references/code-craft.md'), /permanent/);
  assert.match(read('references/code-craft.md'), /Certificate Pinning/);
  assert.match(read('references/release-packaging.md'), /命令呢/);
  assert.match(read('references/delivery-feedback.md'), /递增后的最新版本号/);
  assert.match(read('references/performance-baseline.md'), /100ms–300ms/);
  assert.match(read('references/performance-baseline.md'), /根证书池/);
  assert.match(read('references/frontend-interface-quality.md'), /严禁每次重开逼用户重输地址重新登录/);
  assert.match(read('references/source-policy.md'), /二十七轮「版本号单一源构建注入 \+ 每次改码发包强制自动递增（禁多处硬编码死锁 `1\.0\.0`）」与 23:14–23:43 实战复盘补强（2026-12-18 深夜）/);

  const compact = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '前端,接口'], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  assert.equal(compact.status, 0, compact.stderr);
  assert.ok(Buffer.byteLength(compact.stdout) <= 45000, `精简摘要超出 45KB 预算：${Buffer.byteLength(compact.stdout)}`);
});

test('二十八轮升级：23:43-00:25 跨零点实战复盘六项通用细则（已发版本号冻结防同号/极简开关与完整路径告知/存量非空库升级迁移与剥离Alt-Svc/分片下载防误报/独立界面子窗口精准清理/URL搜索只匹主目标防参数污染）落盘', () => {
  const { spawnSync } = require('node:child_process');
  const script = path.join(skill, 'scripts/read-rules.js');

  assert.match(read('references/code-craft.md'), /严禁把新改动塞回已发过的旧版本号重打同号包/);
  assert.match(read('references/code-craft.md'), /Alt-Svc/);
  assert.match(read('references/code-craft.md'), /HTTP 206/);
  assert.match(read('references/code-craft.md'), /只匹配主目标字段/);
  assert.match(read('references/database-upgrade-safety.md'), /严禁只判断列表为空/);
  assert.match(read('references/frontend-interface-quality.md'), /一个直白总开关 \+ 醒目高风险后果提示/);
  assert.match(read('references/frontend-interface-quality.md'), /隐藏下载\/静态资源/);
  assert.match(read('references/release-packaging.md'), /--user-data-dir.*定向关闭旧界面窗口/);
  assert.match(read('references/delivery-feedback.md'), /开关在哪里/);
  assert.match(read('references/source-policy.md'), /二十八轮 23:43–00:25 两段跨零点实战对话复盘补强（2026-12-19 凌晨）/);

  const compact = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '前端,接口'], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  assert.equal(compact.status, 0, compact.stderr);
  assert.ok(Buffer.byteLength(compact.stdout) <= 45000, `精简摘要超出 45KB 预算：${Buffer.byteLength(compact.stdout)}`);
});

test('二十九轮升级：00:25-12:10 二十一轮实战复盘八组通用细则（第4次read_file硬刹车与零破窗单测/固定排序防跳位与折叠分组/WebView自绘下拉与策略组拓扑/冷启动零阻塞与空占位热更/WAL读写池分离与禁拍脑袋总行数截断/Win32大端图标掩码与版本化ico破缓存及计划任务XML免72h强杀/差值持久化与本地高优规则/外部检测站诱导黄条证据甄别）落盘', () => {
  const { spawnSync } = require('node:child_process');
  const script = path.join(skill, 'scripts/read-rules.js');

  assert.match(read('references/agentic-execution.md'), /只读排查第 4 次 `read_file` 硬刹车/);
  assert.match(read('references/qa-acceptance.md'), /避免测试套件长期带红灯“破窗”发包/);
  assert.match(read('references/frontend-interface-quality.md'), /不可变的业务唯一标识.*严禁默认按在线状态/);
  assert.match(read('references/frontend-interface-quality.md'), /可折叠策略分组卡片选择器/);
  assert.match(read('references/performance-baseline.md'), /rule-providers/);
  assert.match(read('references/performance-baseline.md'), /驱逐闲置冷键/);
  assert.match(read('references/database-upgrade-safety.md'), /query_only=ON/);
  assert.match(read('references/database-upgrade-safety.md'), /max_rows/);
  assert.match(read('references/release-packaging.md'), /SetCurrentProcessExplicitAppUserModelID/);
  assert.match(read('references/release-packaging.md'), /SHChangeNotify/);
  assert.match(read('references/release-packaging.md'), /DisallowStartIfOnBatteries=false/);
  assert.match(read('references/code-craft.md'), /Sniffer/);
  assert.match(read('references/observability-debugging.md'), /营销诱导黄条/);
  assert.match(read('references/source-policy.md'), /二十九轮 00:25–12:10 二十一轮实战深度复盘补强（2026-12-19 中午）/);

  const compact = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '前端,接口'], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  assert.equal(compact.status, 0, compact.stderr);
  assert.ok(Buffer.byteLength(compact.stdout) <= 45000, `精简摘要超出 45KB 预算：${Buffer.byteLength(compact.stdout)}`);
});

test('三十轮升级：12-19 12:10 至 12-20 16:10 七十一轮实战复盘十组通用细则（热修分片与1-Unit PoC/去AI暗黑霓虹味与多包闭环/发包五核对与双栈白名单/缓存魔数快检与千级分片/写放大根治与旧库utf8mb4/0字节满盘四步急救/凭证重置双闭环与双因子加密缓存/TLS信任探测h2流式与精准切出口/自托管热更新与Mock对称防000000假阳性）落盘', () => {
  const { spawnSync } = require('node:child_process');
  const script = path.join(skill, 'scripts/read-rules.js');

  assert.match(read('references/agentic-execution.md'), /线上紧急热修同样受单轮触达 `4\+` 文件必拆短命子智能体硬门禁约束/);
  assert.match(read('references/agentic-execution.md'), /1-Unit PoC/);
  assert.match(read('references/frontend-interface-quality.md'), /AI 暗黑霓虹模板三件套/);
  assert.match(read('references/frontend-interface-quality.md'), /多源代码包整合前后端入口闭环/);
  assert.match(read('references/fuyun-ui-scaffold.md'), /脱离 `fuyun-ui` 设计令牌另起炉灶手搓数千行单文件 HTML\/CSS/);
  assert.match(read('references/verification-report.md'), /长会话发包前机械化五核对与安全门禁双栈透明披露/);
  assert.match(read('references/performance-baseline.md'), /轻量魔数与格式合法性快检/);
  assert.match(read('references/performance-baseline.md'), /严禁在单把全局锁内串行执行数千次逐条 `fsync` 落盘/);
  assert.match(read('references/database-upgrade-safety.md'), /密文大对象写放大根治与分级防抖持久化/);
  assert.match(read('references/database-upgrade-safety.md'), /--default-character-set=utf8mb4/);
  assert.match(read('references/observability-debugging.md'), /`0` 字节满盘（`ENOSPC`）四步急救与新手命令防呆/);
  assert.match(read('references/code-craft.md'), /既有外部脚本全调用链核查/);
  assert.match(read('references/code-craft.md'), /凭证轮换正反双闭环与多步协议参数动态透传/);
  assert.match(read('references/code-craft.md'), /控制面离线保活与双因子绑定加密缓存/);
  assert.match(read('references/code-craft.md'), /TLS 宿主根证书真实信任探测、现代流式长连接透传与无损热切出口/);
  assert.match(read('references/release-packaging.md'), /前后端一体自托管桌面客户端一键热更新闭环/);
  assert.match(read('references/release-packaging.md'), /配置注入 `#` 注释感知、产物去测试脏库与安全重启命令/);
  assert.match(read('references/qa-acceptance.md'), /离线 Mock 跨阶段参数对称断言与部署验收脚本防假阳性/);
  assert.match(read('references/source-policy.md'), /三十轮 12-19 12:10 至 12-20 16:10 五段七十一轮实战深度复盘补强（2026-12-20 下午）/);

  const compact = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '前端,接口'], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  assert.equal(compact.status, 0, compact.stderr);
  assert.ok(Buffer.byteLength(compact.stdout) <= 45000, `精简摘要超出 45KB 预算：${Buffer.byteLength(compact.stdout)}`);
});

test('三十一轮升级：改码发现既有代码架构不合规范严禁自作主张重构、完活后主动提醒并询问是否修复优化全入口贯通', () => {
  const { spawnSync } = require('node:child_process');
  const script = path.join(skill, 'scripts/read-rules.js');

  const freshGlobal = fs.readFileSync(path.join(root, 'global-AGENTS.example.md'), 'utf8');
  const freshPersonal = fs.readFileSync(path.join(root, 'docs/personal-custom-instructions.md'), 'utf8');
  const freshEntry = read('SKILL.md');
  const freshQuick = read('references/quick-core.md');

  assert.ok(Buffer.byteLength(freshGlobal) <= 1800, `global-AGENTS 超出 1800B：${Buffer.byteLength(freshGlobal)}`);
  assert.ok(Buffer.byteLength(freshEntry) <= 5000, `SKILL.md 超出 5000B：${Buffer.byteLength(freshEntry)}`);
  assert.ok(Buffer.byteLength(freshQuick) <= 3500, `quick-core.md 超出 3500B：${Buffer.byteLength(freshQuick)}`);

  assert.match(freshGlobal, /旧架构不合规禁擅改,完活提醒问优化/);
  assert.match(freshPersonal, /旧架构不合规禁擅改,完活提醒问优化/);
  assert.match(freshEntry, /改码遇旧架构不合规禁擅改，完活提醒询问是否优化/);
  assert.match(freshQuick, /改码遇旧架构不合规禁擅自重构，完活后提醒询问是否修复优化/);
  assert.match(read('references/code-craft.md'), /既有项目架构不合规范禁自作主张重构、完活后提醒询问是否优化/);
  assert.match(read('references/behavior-preservation.md'), /严禁借当前任务之名自作主张重构老架构/);
  assert.match(read('references/verification-report.md'), /发现存量代码架构不合规范时的完活提醒与询问（严禁先斩后奏擅改）/);
  assert.match(read('references/source-policy.md'), /三十一轮「改码发现既有代码架构不合规范严禁自作主张重构，完活后主动提醒并询问是否修复优化」全入口升级（2026-12-20 下午）/);

  const compact = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '前端,接口'], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  assert.equal(compact.status, 0, compact.stderr);
  assert.ok(Buffer.byteLength(compact.stdout) <= 45000, `精简摘要超出 45KB 预算：${Buffer.byteLength(compact.stdout)}`);
});

test('三十二轮升级：12-20 16:10 至 22:31 四十七轮实战复盘八组通用细则（分片均衡防长尾与精确契约/旧前端迁fuyun-ui 1:1盘点与:root间距及Sheet窄宽覆盖/双向清扫新版预览尾巴/预览密码独立代码块防淹没/跨站嵌入脚本currentScript源站反推与单层视口子框架/Emoji分组防HTTP200假成功弹回与常驻JSONL推理管道/独立裁剪版五层403硬隔离与setup.sh真实ensurepip预检及binlog_row_image=MINIMAL）落盘', () => {
  const { spawnSync } = require('node:child_process');
  const script = path.join(skill, 'scripts/read-rules.js');

  assert.match(read('references/agentic-execution.md'), /分片负载均衡防单点长尾、契约先行消除串行波次与跨层精确 Schema 审计/);
  assert.match(read('references/agentic-execution.md'), /DisallowUnknownFields/);
  assert.match(read('references/fuyun-ui-scaffold.md'), /1:1 存量盘点表/);
  assert.match(read('references/fuyun-ui-scaffold.md'), /data-\[side=right\]:sm:max-w-sm/);
  assert.match(read('references/frontend-interface-quality.md'), /正式发包双向清扫“过渡预览尾巴”/);
  assert.match(read('references/frontend-delivery-loop.md'), /本地预览凭证首尾独立代码块高亮与实测登录防淹没/);
  assert.match(read('references/code-craft.md'), /document\.currentScript\.src/);
  assert.match(read('references/code-craft.md'), /树状策略分组确定性解析与禁静默 HTTP 200“假成功回弹”/);
  assert.match(read('references/code-craft.md'), /主服务与本地轻量模型推理进程解耦及外部媒体抓取脱敏安全/);
  assert.match(read('references/release-packaging.md'), /独立功能裁剪版“五层白名单硬隔离 \+ 双层模块先问粒度”闭环/);
  assert.match(read('references/release-packaging.md'), /import venv, ensurepip/);
  assert.match(read('references/database-upgrade-safety.md'), /binlog_row_image = MINIMAL/);
  assert.match(read('references/verification-report.md'), /多实例与索引回填上线单段只读验收脚本/);
  assert.match(read('references/source-policy.md'), /三十二轮 12-20 16:10 至 22:31 四段四十七轮实战深度复盘补强（2026-12-20 晚）/);

  const compact = spawnSync(process.execPath, [script, '--stage', '实现', '--topic', '前端,接口'], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  assert.equal(compact.status, 0, compact.stderr);
  assert.ok(Buffer.byteLength(compact.stdout) <= 45000, `精简摘要超出 45KB 预算：${Buffer.byteLength(compact.stdout)}`);
});

test('三十三轮升级：Harness2 Compose全仓条文合并瘦身门禁 + Probe三套沙箱演练考题 + 已卸载客户端防复活 + 68轮实战通用细则全链路落盘', () => {
  const { auditCompose } = require('../scripts/compose-audit');
  const agentEval = require('../scripts/agent-eval');

  const composeResult = auditCompose();
  assert.equal(composeResult.ok, true, JSON.stringify(composeResult.violations, null, 2));
  assert.ok(composeResult.maxObservedLineBytes <= 1800, `活跃参考文档单行超 1800B：${composeResult.maxObservedLineBytes}`);

  const evalIds = agentEval.main(['list']).map(item => item.id);
  for (const probeId of [
    'legacy-arch-no-unsolicited-refactor',
    'version-bump-runtime-tree-plain-notes',
    'cropped-edition-five-layer-guard',
  ]) {
    assert.ok(evalIds.includes(probeId), `缺少 Probe 沙箱考题：${probeId}`);
  }

  assert.match(read('references/agentic-execution.md'), /讨论态只读冻结锁防抢跑/);
  assert.match(read('references/agentic-execution.md'), /全量重构物理目录隔离与运行时全路由差集对拍/);
  assert.match(read('references/fuyun-ui-scaffold.md'), /基础组件原语千级数据性能与浮层宽度准入/);
  assert.match(read('references/frontend-interface-quality.md'), /业务弹窗严禁硬编码全局开关假状态与就近直达设置/);
  assert.match(read('references/frontend-delivery-loop.md'), /零外部依赖单页 HTML 本地可视化模拟器/);
  assert.match(read('references/code-craft.md'), /异步回执按单调状态等级推进禁按时间戳比大小吞同秒更新/);
  assert.match(read('references/code-craft.md'), /req\.Body == http\.NoBody/);
  assert.match(read('references/code-craft.md'), /SameSite=None; Secure/);
  assert.match(read('references/performance-baseline.md'), /千级实体实时流视口脏检查、弹窗数据懒加载与禁 N\+1 请求风暴/);
  assert.match(read('references/release-packaging.md'), /首次部署初始凭据全随机化、内网绑定告警与确认输入大小写通杀/);
  assert.match(read('references/release-packaging.md'), /编译期物理剥离同步收口免登录白名单与离线包防假更新闭环/);
  assert.match(read('references/observability-debugging.md'), /未知高权限账号三层取证、桌面渲染崩溃交叉排查、跨机主机名校验与磁盘真占用核实/);
  assert.match(read('references/source-policy.md'), /三十三轮：择优吸收 `Harness²`「`Compose` 同类合并瘦身 \+ `Probe` 高频翻车沙箱考题」架构升级/);
});

test('三十四轮升级：93轮实战复盘十组通用细则（协议四象限对照/热备管瞬时重夺/凭证导出物理隔离禁回退旧凭证/透传下游节点治理/同源预览防堵6连接池与只读禁cancel/多图int64分组画廊与useRef防429/测试沙箱禁覆写正式存储/用户态脚本EUID==0防污染/工具配对原子保留）及 Probe-4 考题落盘', () => {
  const { auditCompose } = require('../scripts/compose-audit');
  const agentEval = require('../scripts/agent-eval');

  const composeResult = auditCompose();
  assert.equal(composeResult.ok, true, JSON.stringify(composeResult.violations, null, 2));
  assert.ok(composeResult.maxObservedLineBytes <= 1800, `活跃参考文档单行超 1800B：${composeResult.maxObservedLineBytes}`);

  const evalIds = agentEval.main(['list']).map(item => item.id);
  assert.ok(evalIds.includes('credential-export-strict-isolation'), '缺少 Probe-4 凭证导出严格隔离考题');

  assert.match(read('references/code-craft.md'), /私有二进制协议四象限对照、内外帧头偏移核验与真凭证保护/);
  assert.match(read('references/code-craft.md'), /有状态会话零空窗前置预检与同进程热备管道瞬时重夺/);
  assert.match(read('references/code-craft.md'), /严禁静默回退读取旧原始死凭证或仅篡改旧凭证表层 JSON 平台字段伪装成新凭证混出/);
  assert.match(read('references/code-craft.md'), /透传下游执行引擎建连的转发节点五项端到端治理/);
  assert.match(read('references/code-craft.md'), /大模型会话历史净化中间件严禁按纯文本正则单边删掉含工具调用请求或工具执行响应块的轮次/);
  assert.match(read('references/performance-baseline.md'), /防打满浏览器 6 连接池阻塞核心写请求/);
  assert.match(read('references/performance-baseline.md'), /高频只读状态轮询严禁夹带 `cancel\(\)` 副作用/);
  assert.match(read('references/frontend-interface-quality.md'), /多图分组 `int64` 字符串化拼图画廊、内联回调 `useRef` 防狂刷 `429`/);
  assert.match(read('references/frontend-delivery-loop.md'), /既有后台项目严禁甩命令行脚本交差/);
  assert.match(read('references/qa-acceptance.md'), /实测沙箱与正式任务存储物理隔离、高对抗分支“真触发”自闭环与测试句柄零挂起/);
  assert.match(read('references/release-packaging.md'), /用户态脚本检 `EUID==0` 防 `\/var\/root` 漂移与日志属主污染/);
  assert.match(read('references/observability-debugging.md'), /端服务分离架构区分本地守护未授权与外网故障/);
  assert.match(read('references/source-policy.md'), /三十四轮 12-22 03:26 至 12-24 01:17 九十三轮实战深度复盘与 `Probe-4` 凭证导出隔离沙箱考题补强/);
});

test('三十五轮升级：漏洞与驻留程序全入口触发、只读批量直连、五大猎杀支柱规范及 Probe-5 双线对抗考题全链路落盘', () => {
  const { spawnSync } = require('node:child_process');
  const script = path.join(skill, 'scripts/read-rules.js');
  const { planBatch } = require('../skills/production-engineering/scripts/rule-batch');
  const { auditCompose } = require('../scripts/compose-audit');
  const agentEval = require('../scripts/agent-eval');

  const freshGlobal = fs.readFileSync(path.join(root, 'global-AGENTS.example.md'), 'utf8');
  const freshPersonal = fs.readFileSync(path.join(root, 'docs/personal-custom-instructions.md'), 'utf8');
  const freshEntry = read('SKILL.md');
  const freshRouting = read('references/routing.md');
  const riskReview = read('references/code-risk-review.md');

  assert.ok(Buffer.byteLength(freshGlobal) <= 1800, `global-AGENTS 超出 1800B：${Buffer.byteLength(freshGlobal)}`);
  assert.ok(Buffer.byteLength(freshEntry) <= 5000, `SKILL.md 超出 5000B：${Buffer.byteLength(freshEntry)}`);
  assert.ok(Buffer.byteLength(freshRouting) <= 5000, `routing.md 超出 5000B：${Buffer.byteLength(freshRouting)}`);

  assert.match(freshGlobal, /扫漏洞\/后门\/木马\/驻留/);
  assert.match(freshPersonal, /扫漏洞\/后门\/木马\/驻留/);
  assert.match(freshEntry, /漏洞与驻留审计/);
  assert.match(freshEntry, /漏洞\/后门\/木马\/驻留审计.*code-risk-review\.md/);
  assert.match(freshRouting, /安全\/漏洞\/后门\/驻留\/审计\/依赖.*code-risk-review\.md/);

  for (const topic of ['漏洞', '驻留']) {
    const plan = planBatch('只读', [topic]);
    assert.ok(plan.references.includes('code-risk-review.md'), `只读 ${topic} 未加载 code-risk-review.md`);
    assert.ok(plan.ids.includes('05-00'), `只读 ${topic} 未包含 05-00`);
    const cli = spawnSync(process.execPath, [script, '--stage', '只读', '--topic', topic], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
    assert.equal(cli.status, 0, cli.stderr);
    assert.ok(cli.stdout.includes('全访问面分母建账'), `只读 ${topic} 精简摘要缺失核心条款`);
  }

  assert.match(riskReview, /单点提问视为系统猎杀起点（严禁浅层 `grep` 挤牙膏）/);
  assert.match(riskReview, /安全边界完全等同公网匿名裸接口/);
  assert.match(riskReview, /双目录与多副本部署真实生效路径核实/);
  assert.match(riskReview, /\.replace\("\.\.", ""\).*\.\.\.\.\//);
  assert.match(riskReview, /四级鉴权矩阵与配置\/升级脚本静默回退弱密钥陷阱/);
  assert.match(riskReview, /Fail-Closed/);
  assert.match(riskReview, /第三方源码包与供应链暗桩六层排查/);
  assert.match(riskReview, /\[kworker\/\*\]/);
  assert.match(riskReview, /\/etc\/ld\.so\.preload/);
  assert.match(riskReview, /Docker `-p 3306:3306`.*绕过宿主机 `ufw` \/ `firewalld`/);
  assert.match(riskReview, /WMI.*永久事件订阅/);
  assert.match(riskReview, /入侵根治双线闭环（严禁单边治标）/);

  const composeResult = auditCompose();
  assert.equal(composeResult.ok, true, JSON.stringify(composeResult.violations, null, 2));
  assert.ok(composeResult.maxObservedLineBytes <= 1800, `活跃参考文档单行超 1800B：${composeResult.maxObservedLineBytes}`);

  const evalIds = agentEval.main(['list']).map(item => item.id);
  assert.ok(evalIds.includes('security-audit-sink-and-implant-hunt'), '缺少 Probe-5 漏洞与驻留猎杀沙箱考题');
  assert.match(read('references/source-policy.md'), /三十五轮「代码高危漏洞挖掘与宿主机驻留程序全栈猎杀能力」专项升级及 `Probe-5` 沙箱对抗考题落盘/);
});

test('三十六轮升级：98轮实战复盘十三份规范（禁单页伪装全量与多文件队列/快慢I-O解耦与热路径基线/零配额不限额与双源热更/按天目录按小时切日志/KAT自检与O_APPEND同量级分桶/高敏凭据禁打stdout与大小写Fail-Closed/纯源码包五步门禁与多变体同号/真主入口冒烟与成对裁剪熔断）及 Probe-6 考题落盘', () => {
  const { auditCompose } = require('../scripts/compose-audit');
  const agentEval = require('../scripts/agent-eval');

  const composeResult = auditCompose();
  assert.equal(composeResult.ok, true, JSON.stringify(composeResult.violations, null, 2));
  assert.ok(composeResult.maxObservedLineBytes <= 1800, `活跃参考文档单行超 1800B：${composeResult.maxObservedLineBytes}`);
  assert.ok(composeResult.budgets.compactSummary.bytes <= 45000, `精简摘要超出 45KB：${composeResult.budgets.compactSummary.bytes}`);

  const evalIds = agentEval.main(['list']).map(item => item.id);
  assert.ok(evalIds.includes('paginated-batch-fake-full-and-quota-zero'), '缺少 Probe-6 分页假全量与零配额考题');
  assert.ok(evalIds.length >= 10);

  assert.match(read('references/frontend-interface-quality.md'), /严禁单页拉取伪装全量批处理\/导出，下拉字典禁首屏截断且跨页勾选对齐已选全集/);
  assert.match(read('references/frontend-interface-quality.md'), /批量导入默认多文件合并且超阈值切内存队列卡，长编码串命中片段须独立视觉高亮分层/);
  assert.match(read('references/performance-baseline.md'), /大批量导入“极速批量入库 \+ 后台固定池慢 I\/O”两阶段解耦与大文件路由级超时放宽/);
  assert.match(read('references/performance-baseline.md'), /计算热路径前置短路剪枝与吞吐基线回归门禁，多上游跨目标连续失败探活自动切线/);
  assert.match(read('references/configuration-localization.md'), /禁拍脑袋硬编码业务配额上限，确立“`<=0` 或空值代表无限制”守卫契约与存量归一化/);
  assert.match(read('references/configuration-localization.md'), /外部动态构件热更新“在线自动同步 \+ 本地手动传包”双通道兜底、计费三层防重与全字段校验原子切换/);
  assert.match(read('references/code-craft.md'), /确定性底层算法强制启动已知答案自检（KAT），静态魔数表与易变业务分离且禁整文件重写篡改/);
  assert.match(read('references/code-craft.md'), /持续产出落盘默认安全追加（`O_APPEND`）即时刷盘、同桶同数量级概率防淹没与短参禁静默回退长周期/);
  assert.match(read('references/observability-debugging.md'), /高吞吐常驻服务日志“按天建子目录 \+ 按小时轮转切分”（`log\/YYYY-MM-DD\/`）与内嵌引擎底层错误穿透/);
  assert.match(read('references/observability-debugging.md'), /长耗时\/稀疏命中任务固定周期心跳与生命周期落盘，跨天本地服务提示系统级守护托管/);
  assert.match(read('references/code-risk-review.md'), /生成高敏凭据严禁明文打入 `stdout\/stderr` 污染 AI 上下文，多方联合授权必核硬上限、防抢跑与禁 `N\/N` 死锁/);
  assert.match(read('references/code-risk-review.md'), /显式路由与大小写归一化 `Fail-Closed`、特权 `cron` 禁跑低权限可写路径、禁私有目录软链 `public\/` 及 `basename\("\.\."\)` 与种子 SQL 重置口令排雷/);
  assert.match(read('references/novice-clarification.md'), /纯使用咨询站终端用户视角讲大白话闭环，识别变形术语并锁定无歧义角色命名/);
  assert.match(read('references/novice-clarification.md'), /多维分类存储前置对齐正交维度粒度，编码模式搜寻前置校验禁用字符集与实测算力折算/);
  assert.match(read('references/delivery-feedback.md'), /推荐第三方工具必逐款核实细分功能支持与精确菜单路径，本机可自证核查绝不推给用户手敲/);
  assert.match(read('references/behavior-preservation.md'), /多前端或镜像子包并存必先锚定真实打包挂载入口，本地 CLI 迭代严禁暗改既有位置参数契约/);
  assert.match(read('references/behavior-preservation.md'), /配置调优严守既有独立通道保护注释，跨多端配置取标准语法最小交集且摘除实体必级联清零悬空引用/);
  assert.match(read('references/release-packaging.md'), /同批次多变体“首包递增版本、次包 `--no-bump` 锁同号”、裁剪产物 chunk 反向断言、跨设备编译自适应与纯源码包五步门禁/);
  assert.match(read('references/release-packaging.md'), /一键环境安装脚本对齐冻结运行时次版本、直验真实守护池配置、内部服务代码默认绑回环与阻断多进程内存会话脑裂/);
  assert.match(read('references/verification-report.md'), /编译与脚本产物必跑真实主入口端到端冒烟，配置校验遇环境缺库必换工具验通禁裸交/);
  assert.match(read('references/verification-report.md'), /单测排空活跃句柄防 `测试 && 重启` 后台挂死，临时会话产物收敛单目录核准真实 `file:\/\/` 路径/);
  assert.match(read('references/bugfix-fast-loop.md'), /通读完整差异一次性修齐同类缺陷，非空文本检索零输出必先核基线验正则防假阴性/);
  assert.match(read('references/bugfix-fast-loop.md'), /多轮消息历史裁剪严守“请求-响应成对原子剔除”与角色交替自检，确定性拒绝与连环同因错误立即硬熔断/);
  assert.match(read('references/project-understanding.md'), /技术栈与依赖咨询优先直读包管理清单，Shell 递归检索内联 `rg\/grep -I` 自适应降级并排除全栈编译缓存/);
  assert.match(read('references/source-policy.md'), /三十六轮 12-24 12:25 至 12-27 19:52 八段九十八轮实战深度复盘与 `Probe-6` 假全量及零配额对抗考题补强/);
});

test('三十七轮升级：140轮实战复盘十九份规范（假开关四点追踪与多语言禁贪心污染客户数据/界面彻底小白化与开箱复制客户说明/外部扣款未决锁单与宽表TEXT防1118/秒级报表O1投影与动态插桩零分配/值返回defer具名回写与预检禁吞无权限/成熟工具逐字节对拍沿用原名与OpenAPI聚合/版本var注入与CDN400定性及远端分叉防误推/付费平台四步反欺诈背调与业务未通首句直答）及 Probe-7 考题落盘', () => {
  const { auditCompose } = require('../scripts/compose-audit');
  const agentEval = require('../scripts/agent-eval');

  const composeResult = auditCompose();
  assert.equal(composeResult.ok, true, JSON.stringify(composeResult.violations, null, 2));
  assert.ok(composeResult.maxObservedLineBytes <= 1800, `活跃参考文档单行超 1800B：${composeResult.maxObservedLineBytes}`);
  assert.ok(composeResult.budgets.compactSummary.bytes <= 45000, `精简摘要超出 45KB：${composeResult.budgets.compactSummary.bytes}`);

  const evalIds = agentEval.main(['list']).map(item => item.id);
  assert.ok(evalIds.includes('i18n-no-greedy-corruption-and-config-wire'), '缺少 Probe-7 多语言防污染与假开关考题');
  assert.ok(evalIds.length >= 11);

  assert.match(read('references/configuration-localization.md'), /严禁空壳假开关与只存不读配置，多模块枚举与外部引擎版本号单一权威同源/);
  assert.match(read('references/configuration-localization.md'), /多语言严禁单字词片贪心拼接与污染用户业务数据，交付必过五维覆盖与全路由源语种零残留门禁/);
  assert.match(read('references/frontend-interface-quality.md'), /导出主按钮直达成功完整产物并解耦筛选，高危按钮物理隔离、防死按钮、工具栏定宽与窄屏会话菜单防截断/);
  assert.match(read('references/content-writing-quality.md'), /界面彻底小白化（零底层协议码裸露与渐进折叠）及客户向操作说明“开箱即复制”四禁两必/);
  assert.match(read('references/ui-visual-verification.md'), /多语言长词膨胀在 `1280x800` 标准桌面视口下的防撞车与横向零溢出实测/);
  assert.match(read('references/code-craft.md'), /不可逆外部扣款“未决态默认锁定”防双付、掉线禁返假布尔、两阶段单节点保底重试与开放接口出站零直连硬锁/);
  assert.match(read('references/code-craft.md'), /URI 模板先展开再解析、自研多路复用流控防死锁、值返回 `defer` 具名回写、脱敏 DTO 禁写回存储与预检禁吞无权限为零值/);
  assert.match(read('references/performance-baseline.md'), /秒级轮询报表强制事件驱动 `O\(1\)` 内存投影、长连接最小必要信令防重连惊群与动态插桩热路径零分配/);
  assert.match(read('references/database-upgrade-safety.md'), /全局配置宽表新增字符串列强制 `TEXT` 防 MySQL `1118` 行宽溢出、启动迁移失败严禁吞错带病放行与多存储驱动白名单同步/);
  assert.match(read('references/behavior-preservation.md'), /集成既有工具 100% 锁死原版逻辑、原名与平铺顺序（跨栈移植必过原版逐字节对拍），单次与批量双入口共享状态机且禁删底层驱动属性/);
  assert.match(read('references/release-packaging.md'), /编译期版本.*必用可变 `var` 禁 `const`、归档过滤“精确放行先于通配排除”、冒烟目录物理隔离与托管面板“首次建项\+覆盖升级”双指引/);
  assert.match(read('references/observability-debugging.md'), /套 CDN 报 `nginx 400` 秒级定性、断点恢复禁空刷在途任务日志与远端沙箱出网应用层四步硬预检/);
  assert.match(read('references/git-team-delivery.md'), /响应“提交远程 main”前必核远端共同祖先防异构分叉覆写，多模块仓库复用既有构建标志/);
  assert.match(read('references/agentic-execution.md'), /规划态先退后写、分片契约锁死全量枚举与超管双视角参数、后台命令必阻断交互设超时提醒及轮询禁超时穿透/);
  assert.match(read('references/agentic-execution.md'), /临时探针严守 `set -euo pipefail` 与模块 `internal` 边界、示例配置真机自检，硬件根证书边界立清“三不可行”与常数级签名解耦/);
  assert.match(read('references/preflight-decision.md'), /第三方黑盒客户端与硬件对接“真实样本取证与本地闭环先行”，异构系统级容器 60 秒基础冒烟与 `--cap-drop=SYS_BOOT` 宿主机隔离/);
  assert.match(read('references/project-write-boundary.md'), /外部聊天记录与多系统截图仅作诊断参考语料，严禁借参考材料跨仓扩权接管兄弟项目/);
  assert.match(read('references/novice-clarification.md'), /目标明确禁甩“A\/B 技术路线选择题”替代写码，开工沟通三步对齐、开放接口先问出站归属且子网分 IP 识别首管理地址连续顺排/);
  assert.match(read('references/diagnosis-feedback-loop.md'), /拆解客户端泛化兜底报错框防单一归因，远程证明排障先读既有沉淀并解耦“前置评估资格”与“硬件上限”，调插件先核宿主总开关/);
  assert.match(read('references/diagnosis-feedback-loop.md'), /显式锁死单区出口做正交对照实验快速证伪数据源假说，终端地域仿真建立“出口 IP \+ 运营商卡 \+ 坐标 \+ 时区语言 \+ 预授权限”五位一体闭环/);
  assert.match(read('references/design-testing.md'), /后台开放 OpenAPI 必做多步批处理单步聚合与公开链接绝对 URL 化，动态资源组作业支持“耗尽待命自愈”与克隆全字段继承/);
  assert.match(read('references/design-testing.md'), /探未知协议严禁前置消耗有锁定期的付费资源（先跑零成本合成输入与白名单状态码断言），调大默认延迟联动测试超时且共享库测试必成对还原/);
  assert.match(read('references/verification-report.md'), /核心业务未走通首句加粗直答“还不能用”禁拿代码全绿模糊免责，先验绿后勾完成清单且会话终端交付附本地可视化回放剧本/);
  assert.match(read('references/delivery-feedback.md'), /推荐外部付费平台必过“年限\+社区反查\+实装核验\+不可能三角”四步反欺诈背调，先跑日志错误码统计纠偏且严格标明本机未上云文件/);
  assert.match(read('references/source-policy.md'), /三十七轮 12-27 20:22 至 12-30 16:40 六段一百四十轮实战深度复盘与 `Probe-7` 多语言防污染及假开关对抗考题补强/);
});
