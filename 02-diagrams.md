---
title: "02. 流程图与时序图"
description: "实测 Cobalt 0.20.4 下 engarde + Syntect 对 mermaid 围栏类名的剥离行为与本地 mermaid@12.3.0 零外链渲染。"
templated: false
data:
  templated_off: true
---

# 02. 流程图与时序图（Cobalt `Syntect` 围栏行为 + 本地 Mermaid 12.3）

在 Cobalt `0.20.4` 中启用 `syntax_highlight.enabled: true` 后，实测发现一个与 Zola / Jekyll 截然不同的底层机制：Cobalt 的 `engarde` 高亮装饰器会拦截**所有**围栏代码块（包括 ```` ```mermaid ````），因 Syntect 未找到 `mermaid` 语法定义而回退为纯文本内联样式 `<pre style="background-color:#ffffff;"><code>...</code></pre>`，**并一并抹除了标准 HTML 的 `class="language-mermaid"` 属性**（对比 Zola 输出 `data-lang="mermaid"`、Jekyll 输出 `.language-mermaid`）。

通过在 Frontmatter 声明 `templated: false` 并在本地 `assets/js/site.js` 对 `<pre><code>` 文本首行执行 Mermaid 语法关键字嗅探（`flowchart` / `sequenceDiagram` / `stateDiagram-v2`），下方三组母版代码块得以**零行改动**原样渲染，并随深浅色主题切换实时重绘 SVG：

## 1. 复杂子图与架构流程图（`flowchart TD`）

测试中文节点标签、子图嵌套（`subgraph`）、虚线边与条件分支：

```mermaid
flowchart TD
    subgraph MainRepo["主仓库 page2401.github.io"]
        Master["母版 docs/*.md (Pure GFM)"]
        SubPtr["Git Submodule 指针 (sites/*)"]
        Workbench["对比工作台源码 (main)"]
    end

    subgraph SubRepo["各独立派生子仓库 (sites/<id>)"]
        SrcBranch["main 分支: 框架配置 + 派生适配版 *.md"]
        Actions{"GitHub Actions 构建"}
        PageBranch["page 孤儿分支: 纯静态产物 + .nojekyll"]
        SrcBranch --> Actions
        Actions -->|"自动构建发布"| PageBranch
    end

    Master -.->|"按各框架方言派生"| SrcBranch
    SubPtr -.->|"跟踪 main 分支"| SrcBranch
    Workbench -->|"对比母版与各派生版差异"| Portal["https://page.2401.xyz/"]
    PageBranch -->|"GitHub Organization Pages"| SubSite["https://page.2401.xyz/<id>/"]
```

## 2. 编译管线交互时序图（`sequenceDiagram`）

测试多参与者生命线、`alt` 分支块及激活框（`activate`/`deactivate`）：

```mermaid
sequenceDiagram
    autonumber
    actor Author as 文档作者
    participant Master as 主仓母版 docs/*.md
    participant SubGit as 子模块 main 分支
    participant CI as GitHub Actions (Node 22)
    participant Pages as GitHub Pages (page 分支)

    Author->>Master: 编写标准 GFM 基准母版
    Master->>SubGit: 派生适配特定 SSG 版本语法
    SubGit->>CI: 触发 deploy-page.yml 工作流
    activate CI
    alt 编译型 SSG (VitePress / VuePress / Starlight)
        CI->>CI: 预编译静态 HTML + 公式 + 图表挂载点
    else 运行时引擎 (Docsify v4 / v5)
        CI->>CI: 组装原始 *.md + _sidebar.md + 锁定版本 vendor
    end
    CI->>Pages: force_orphan 推送至孤儿分支 page
    deactivate CI
    Pages-->>Author: 同源子路径 /<id>/ 即刻生效
```

## 3. 子模块同步状态机（`stateDiagram-v2`）

测试状态机语法与状态迁移说明标签：

```mermaid
stateDiagram-v2
    [*] --> MasterEdited: 更新主仓母版 docs/*.md
    MasterEdited --> SubmoduleDerived: 同步派生适配至各子模块 *.md
    SubmoduleDerived --> SubmodulePushed: 子模块 commit & push origin main
    SubmodulePushed --> PageDeploying: 子仓库 Actions 自动更新 page 分支
    SubmodulePushed --> MainRepoUpdated: 主仓库更新子模块指针并构建对比数据
    PageDeploying --> LiveSynced: 线上渲染与母版源码差异视图全部就绪
    MainRepoUpdated --> LiveSynced: 计算相对母版改动行数完成
    LiveSynced --> [*]
```
