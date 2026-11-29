---
title: "00. 概览与版本档案 (Cobalt.rs v0.20)"
description: "Rust 静态网站生成器先驱 Cobalt v0.20.4 (liquid-rust + pulldown-cmark + Syntect) 派生适配总览与 Zola / Jekyll 横向对比。"
permalink: "/index.html"
---

# Cobalt.rs v0.20 基准实测子站（Rust + Liquid 单体二进制先驱）

本子站（`page2401/cobalt`）由主仓库 `page2401.github.io/docs/` 的**标准 GitHub Flavored Markdown（GFM）母版**派生适配而来，用于实测 Rust 生态最早诞生的 Jekyll 风格单体二进制静态网站生成器 **`Cobalt v0.20.4`**（内置 **`liquid-rust 0.26.9`**、**`pulldown-cmark 0.12.2`** 与 **`syntect 5.2.0`**）的构建性能、严格模板契约与方言边界。

## 锁定版本与技术栈档案（`ssg-lock.json`）

| 模块 / 组件 | 锁定版本 | 角色与实测说明 |
| :--- | :--- | :--- |
| `cobalt` | `0.20.4` | Rust 单体二进制 SSG（`cobalt-org/cobalt.rs`，始于 2014 年，配置收敛于 `_cobalt.yml`） |
| `pulldown-cmark` | `0.12.2` | CommonMark + 表格/脚注解析器（注：Cobalt 0.20.4 尚未挂载 `ENABLE_GFM` 警报与 `ENABLE_MATH` 选项） |
| `liquid` (`liquid-rust`) | `0.26.9` | 纯 Rust 实现的 **Shopify 标准严格 Liquid 引擎**（默认在 Markdown 解析前预求值全文！） |
| `syntect` | `5.2.0` | Sublime Text 词法高亮引擎（启用 `InspiredGitHub` 主题 + `_syntaxes/` 扩展 TypeScript 语法） |
| `katex` | `0.19.1` | 本地静态托管于 `assets/vendor/`（含 20 个 `.woff2` 字体文件，严格 `strictZeroCdn: true`） |
| `mermaid` | `12.3.0` | 本地托管于 `assets/vendor/mermaid.min.js`，嗅探被 Syntect 剥离类名的图表代码块并随深浅色重绘 |

## 同源双雄与跨语言鼻祖三方实测对照：`Cobalt` ↔ `Zola` ↔ `Jekyll`

同样定位于“零 Node.js 依赖、单体编译期直出”，**Cobalt（Rust + Liquid）** 与 **Zola（Rust + Tera）**、**Jekyll（Ruby + Liquid）** 在真实工程派生中展现出极具代表性的架构分野：

| 对比维度 | **Cobalt `0.20.4` (Rust + Liquid)** | **Zola `0.23.6` (Rust + Tera v2)** | **Jekyll `4.4.1` (Ruby + Liquid)** |
| :--- | :--- | :--- | :--- |
| **核心配置与头信息** | `_cobalt.yml` + `---` YAML（`serde` `deny_unknown_fields` 强校验，扩展字段须入 `data:`） | `config.toml` + `+++` TOML（强校验，扩展字段须入 `[extra]`） | `_config.yml` + `---` YAML（宽松自由键值，无 Schema 报错） |
| **正文模板预求值陷阱** | 默认对所有 `.md` 先跑 `liquid-rust`！遇花括号须包 `{{ "{%" }} raw {{ "%}" }}...{{ "{%" }} endraw {{ "%}" }}` 或设 **`templated: false`**（注：`is_liquid` 非法） | 默认先跑 Tera v2！展示模板标签须包 `{{ "{%" }} raw {{ "%}" }}` | 默认先跑 Ruby Liquid，遇 `{% raw %}{{ }}{% endraw %}` 同样须包 `raw` 块 |
| **组件 / 提示块调用语法** | Shopify 标准冒号传参：`{% raw %}{% include "callout.liquid" type: "warning", title: "..." %}{% endraw %}` | Tera v2 卫生组件：`{% raw %}{% <callout type="warning"> %}...{% </callout> %}{% endraw %}` | Jekyll 等号传参：`{% raw %}{% include callout.html type="warning" %}{% endraw %}` + Kramdown `{: .callout}` |
| **GFM `> [!NOTE]` 直通** | ❌ 未开启 `pulldown-cmark` `ENABLE_GFM`，退化为普通 `<blockquote>` | ✅ `config.toml` 开启 `github_alerts = true` 原生直出 | ❌ `kramdown-parser-gfm` 早于 2023 规范，退化为普通引用 |
| **代码高亮与 Mermaid 围栏** | `Syntect 5.2`（需 `_syntaxes/` 补齐 `ts`，且会吞掉 `language-mermaid` 类名） | `Giallo`（内置全量 TextMate 语法，输出 `data-lang="mermaid"`） | `Rouge 4.7`（输出 `.highlighter-rouge` 与 `.language-mermaid`） |
| **集合暴露与静态检索** | `collections` 仅暴露 `posts`（不含 `pages`），由 `_data/search.yml` + `search_index.liquid` 生成索引 | 可选内置 `elasticlunr-rs` 或外接 Pagefind | 需通过 Liquid 遍历 `site.pages` 生成 JSON |

## 六大基准章节导航入口

| 章节路径 | 测试维度 | `Cobalt 0.20.4` 关键实测发现 |
| :--- | :--- | :--- |
| [`01-annotations.md`](./01-annotations/) | 专属标注与元数据 | `templated` vs `is_liquid` 严格 Serde 校验、Shopify 冒号语法 `include "callout.liquid"`、`raw` 逃逸与 GFM Alerts 退化 |
| [`02-diagrams.md`](./02-diagrams/) | 流程图与时序图 | `templated: false` 纯净直通；揭秘 `engarde` + `Syntect` 剥离 `language-mermaid` 类名与语法头嗅探方案 |
| [`03-math.md`](./03-math/) | 数学公式排版 | `templated: false` 保护 LaTeX 花括号 + 双反斜杠绕过 `pulldown-cmark` 转义吞噬 + 本地 KaTeX WOFF2 |
| [`04-directory/`](./04-directory/) | 目录结构与路由取舍 | `pages.default.permalink: "/{% raw %}{{parent}}/{{name}}{% endraw %}/index.html"` 实现嵌套目录 Clean URLs |
| [`05-code-blocks.md`](./05-code-blocks/) | 高阶代码块与语法高亮 | `InspiredGitHub` 静态着色、`_syntaxes/TypeScript.sublime-syntax` 扩展、行高亮、Diff 与四语言代码切换组 |
