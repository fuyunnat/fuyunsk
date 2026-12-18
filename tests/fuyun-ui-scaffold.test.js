'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const skill = path.resolve(__dirname, '../skills/production-engineering');
const read = file => fs.readFileSync(path.join(skill, file), 'utf8');
const { planBatch } = require(path.join(skill, 'scripts/rule-batch'));

test('无前端用 fuyun-ui 当脚手架，已有前端沿用自身框架与视觉', () => {
  const scaffold = read('references/fuyun-ui-scaffold.md');
  for (const s of ['https://github.com/fuyunnat/fuyun-ui', '没有任何前端', '沿用该项目自己的框架', '不并存第二套组件库', '目标目录已存在且非空时停止']) {
    assert.ok(scaffold.includes(s), s);
  }
  const stack = read('references/frontend-stack.md');
  assert.match(stack, /没有前端的项目用 fuyun-ui 当脚手架/);
  assert.match(stack, /已有前端且不是 fuyun-ui 时继续沿用该项目自己的框架/);
});

test('fuyun-ui 脚手架保持 TypeScript 与内置双图标引擎，其余新设计仍用 Morphicons', () => {
  const scaffold = read('references/fuyun-ui-scaffold.md');
  for (const s of ['TypeScript', '`AppIcon`', '`pulsoicon-react`', '`@coolicons/react`', '不转 JavaScript', '不把图标换成 Morphicons']) {
    assert.ok(scaffold.includes(s), s);
  }
  const stack = read('references/frontend-stack.md');
  assert.match(stack, /fuyun-ui 的项目沿用其内置图标体系/);
  assert.match(stack, /Morphicons 官网/);
});

test('脚手架裁剪演示业务、替换默认品牌并接真实数据，不把演示逻辑当生产', () => {
  const scaffold = read('references/fuyun-ui-scaffold.md');
  for (const s of ['mockData', '演示登录', '替换 Fuyun UI 默认名称', '数据服务层', '严禁把前端演示登录当成生产鉴权', '记录提交 SHA', '不使用 npm 上的任何同名包']) {
    assert.ok(scaffold.includes(s), s);
  }
});

test('fuyun-ui 上游版本锁定，不在普通任务中自动追踪 main', () => {
  const scaffold = read('references/fuyun-ui-scaffold.md');
  for (const s of ['记录提交 SHA', 'main` 会继续变化', '不在每次任务中自动拉取更新', '只在明确要求时同步', '选择性合并', '禁止把上游目录整份覆盖']) {
    assert.ok(scaffold.includes(s), s);
  }
  assert.match(read('references/frontend-stack.md'), /来源提交要锁定并记录，后续不自动追踪 `main`/);
});

test('设计基线写明 fuyun-ui 的 6 套色板、紧凑密度、双层表壳与组件体系', () => {
  const scaffold = read('references/fuyun-ui-scaffold.md');
  for (const s of ['6 套语义色板预设', 'data-surface="oled"', 'data-density="compact"', '--table-shell', '--primary: #000000', 'StatusDot', 'data-table', 'd4b7c7b', '已有前端只作参考']) {
    assert.ok(scaffold.includes(s), s);
  }
});

test('已有非 fuyun-ui 前端借鉴结构但继承原项目配色', () => {
  const scaffold = read('references/fuyun-ui-scaffold.md');
  for (const s of ['借鉴它的页面层次', '不直接搬它的颜色', 'appearance-palettes.css', '先从现有项目提取一份简短映射', '没有对应 token 时', '参考 fuyun-ui”不等于换成 fuyun-ui 的黑白主按钮']) {
    assert.ok(scaffold.includes(s), s);
  }
  assert.match(read('references/frontend-stack.md'), /先做原项目 token 映射/);
});

test('私有仓库授权与许可证保留有明确记录', () => {
  assert.match(read('references/source-policy.md'), /fuyunnat\/fuyun-ui/);
  assert.match(read('references/fuyun-ui-scaffold.md'), /private/);
  assert.match(read('references/fuyun-ui-scaffold.md'), /public\/licenses\/pulsoicon\.txt/);
});

test('前端读取自动带上 fuyun-ui 专项，单纯前端故障修复不额外加载', () => {
  assert.ok(planBatch('实现', ['前端']).references.includes('fuyun-ui-scaffold.md'));
  assert.ok(!planBatch('小改', ['前端', '故障修复']).references.includes('fuyun-ui-scaffold.md'));
  assert.ok(!planBatch('实现', ['后端']).references.includes('fuyun-ui-scaffold.md'));
  assert.ok(read('SKILL.md').includes('fuyun-ui-scaffold.md'));
  assert.ok(read('references/routing.md').includes('fuyun-ui-scaffold.md'));
});

test('明确授权的独立新模板是已有前端不并存默认的例外', () => {
  assert.ok(planBatch('实现', ['前端']).references.includes('fuyun-ui-scaffold.md'));
  const scaffold = read('references/fuyun-ui-scaffold.md');
  const independent = scaffold.split(/\n\s*\n/).filter(p => /独立.{0,25}(?:新模板|新前端)|新模板|新前端/.test(p)).join('\n');
  assert.ok(independent, '应在选路时明确独立新模板的授权例外');
  assert.ok(/明确|授权|用户指定/.test(independent), '例外必须来自用户明确的新模板要求');
  assert.ok(/例外|不适用|不能.{0,20}(?:一律|禁止)|允许/.test(independent), '不能让已有前端默认禁止覆盖独立模板授权');
  assert.ok(/fuyun-ui|Fuyun UI/.test(independent) && /布局|样式|视觉|组件/.test(independent), '独立模板采用明确指定的设计参考');
  assert.ok(/业务|功能/.test(independent) && /API|接口/.test(independent), '继续复用旧业务契约');
  assert.ok(/旧模板|原模板|旧前端/.test(independent) && /保留|隔离|不动|不改/.test(independent), '旧模板应保留');
  assert.ok(scaffold.includes('不并存第二套组件库'), '普通已有前端参考的默认保护继续保留');
});

test('从零写前端强制使用 fuyun-ui 模板与内置成品组件及母版页，严禁删空或起空白工程手搓 UI', () => {
  const scaffold = read('references/fuyun-ui-scaffold.md');
  for (const s of [
    '强制用 fuyun-ui 当脚手架模板起前端',
    '严禁一上来删光 `src/pages/`',
    '`LoginPage.tsx`',
    '`OverviewPage.tsx`',
    '`UsersPage.tsx`',
    '`SettingsPage.tsx`',
    '`DataTable`',
    '`Sheet`',
    '严禁绕开这些现成组件去手搓裸 `<table>`',
  ]) {
    assert.ok(scaffold.includes(s), `脚手架规范缺少现成母版/组件强制复用要求：${s}`);
  }
  const stack = read('references/frontend-stack.md');
  assert.match(stack, /从零写前端一律强制用该模板起步，严禁自作聪明起空白项目手搓 UI/);
  assert.match(read('references/ui-design-workflow.md'), /严禁起空白工程自作聪明手搓 UI/);
});
