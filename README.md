# AI Memory Cookbook

[阅读手册](https://pepperjj.github.io/ai-memory-cookbook/) · [通用思考卡](https://pepperjj.github.io/ai-memory-cookbook/#083) · [评测集实战](https://pepperjj.github.io/ai-memory-cookbook/#077) · [插件实战](https://pepperjj.github.io/ai-memory-cookbook/#069) · [选择实验](https://pepperjj.github.io/ai-memory-cookbook/#074) · [检索实验](https://pepperjj.github.io/ai-memory-cookbook/#075) · [任务复盘](https://pepperjj.github.io/ai-memory-cookbook/#076)

用虚构的 Atlas 项目追踪一条记忆从写入到执行的过程。检索实验使用本站公开文章与手工编写的问题，浏览器本地计算，不调用模型。个人笔记保存在当前浏览器，换设备前可以导出 JSON。导入会替换现有记录。

## 更新内容

点击「编辑本页」修改 Markdown，或「新增专题」使用下一编号。第一行用 # 写标题，空一行后写正文。支持 Markdown 表格、代码块和现有示例中的简单流程图语法。用 [插件实战](https://pepperjj.github.io/ai-memory-cookbook/#069) 这样的链接跳转，站内可简写为 `[插件实战](#069)`。

记录按原有章节顺序保存。只在末尾追加，下一篇用 084.md，保留编号空缺。保存到 main 或合并修改后，GitHub Actions 自动部署。发布内容和提交历史公开，请使用虚构案例、公开资料和脱敏结果。

## 本地构建

安装 Python 3、Graphviz 和 Markdown 3.8.2。运行 `python3 build.py`，打开 `public/index.html`。网页无需 Node.js，命令行回放另需 Node.js。

<a id="replay"></a>

## Replay

在包含完整历史的仓库根目录，运行以下命令重建第 75 课的旧版实验。题目和检索函数在当前版本的 search.js 中。三个结果依次为 4/12、11/12、10/12。

```sh
snapshot=$(mktemp -d)
git archive c8924e8 | tar -x -C "$snapshot"
(cd "$snapshot" && python3 build.py)
node replay.cjs "$snapshot/public/index.html"
```

运行 `python3 build.py` 和 `node replay.cjs` 则复测修改后的旧课，与第 75 课的实时表格使用同一范围。新增实战章节含题目原文，不纳入回放。
