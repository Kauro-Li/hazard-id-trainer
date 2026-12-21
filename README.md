# 危险源辨识练习器 · Hazard ID Trainer

[![CI](https://github.com/Kauro-Li/hazard-id-trainer/actions/workflows/ci.yml/badge.svg)](https://github.com/Kauro-Li/hazard-id-trainer/actions/workflows/ci.yml)

把《安全原理》第一章的**危险源分类**做成可练习的小工具：给出一个作业场景，
判断每条隐患属于**第一类危险源**还是**第二类危险源**，即时给解析。

零依赖、纯前端，浏览器直接打开 `index.html` 即可使用。

## 界面截图

![开始页](docs/screenshots/01-start.jpeg)

![答题反馈](docs/screenshots/02-feedback.jpeg)

![正确率与错题回顾](docs/screenshots/03-result.jpeg)

## 它练的是什么

| 类型             | 是什么                                                                          | 决定                   |
| ---------------- | ------------------------------------------------------------------------------- | ---------------------- |
| **第一类危险源** | 系统中存在的**能量或危险物质本身**（势能、动能、热能、电能、有毒/易燃物质……）   | 事故后果的**严重程度** |
| **第二类危险源** | 导致能量或危险物质的**约束/限制措施失效**的因素（人的失误、物的故障、环境因素） | 事故发生的**可能性**   |

**判据一句话**：这条隐患是"能量/物质本身"，还是"让能量失去约束的那个原因"？

## 用法

```
下载或 Clone 后双击 index.html 即可使用
```

或用任意静态服务器：

```bash
python -m http.server 8000
# 浏览器打开 http://127.0.0.1:8000
```

> 数据放在 `data/scenarios.js`（赋给 `window.SCENARIOS`），而不是 JSON 文件——
> 这样 `file://` 直接打开也能读到数据，不会被浏览器的 fetch 跨域策略拦住。

## 本地校验

```bash
node --check app.js
node scripts/check-scenarios.mjs
```

## 功能

- 9 个场景，共 50 条隐患（受限空间、高处作业、动火、起重、粉尘、电气、危化品、叉车）
- 每条答完立刻给对错 + **为什么**
- 右上「知识卡」可随时看第一类 / 第二类的定义与判据
- 结束后显示正确率 + 错题回顾，可重练
- GitHub Actions CI：push 后自动检查 JS 语法与场景数据，README 顶部有状态徽章

## 题库

`data/scenarios.js`，每个场景：

```js
{
  id: "confined-space",
  title: "污水井清淤（有限空间作业）",
  context: "两名工人下井清淤，井口无人监护；未检测气体……",
  hazards: [
    { text: "井内积聚的硫化氢、甲烷等有毒有害气体", type: 1, why: "……" },
    { text: "未检测气体就下井作业", type: 2, why: "……" }
  ]
}
```

**加题**：往 `window.SCENARIOS` 里再加一个场景对象即可，无需改代码。

## 目录

```
index.html                     界面（内联样式）
app.js                         判题与渲染逻辑
data/scenarios.js              场景库
scripts/check-scenarios.mjs    场景数据校验
.github/workflows/ci.yml       CI 配置
```

## 内容依据

《安全原理》（隋鹏程、陈宝智、隋旭 编，化学工业出版社）第一章「安全总论」的危险源分类。

## 许可

MIT，见 [LICENSE](LICENSE)。
