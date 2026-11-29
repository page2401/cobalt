---
title: "01. 专属标注与元数据"
description: "实测 Cobalt 0.20.4 的 Serde 严格 YAML Frontmatter、liquid-rust 全文预求值边界、Shopify 标准冒号 include 组件与 GFM Alerts 退化。"
---

# 01. 专属标注与元数据（Cobalt `liquid-rust` 严格预求值实测）

不同静态网站生成器对“提示框 / 标注（Callouts / Admonitions）”和页面元数据的语法约定存在显著分歧。本文件由原始 GFM 母版派生适配至 **`Cobalt v0.20.4`（`liquid-rust@0.26.9` + `pulldown-cmark@0.12.2`）**，实测揭示了三项极易踩坑的底层行为。

## 1. Frontmatter 严格 Serde 校验与 `templated: false` 开关

虽然 Cobalt 外观酷似 Jekyll（同样使用 `---` YAML 头信息与 `_layouts/default.liquid`），但底层由 Rust `serde` 强类型反序列化（启用 `#[serde(deny_unknown_fields)]`）：

- **受控顶层字段白名单**：仅允许 `permalink`、`slug`、`title`、`description`、`excerpt`、`categories`、`tags`、`excerpt_separator`、`published_date`、`format`、`templated`、`layout`、`is_draft`、`weight`、`data`、`pagination` 共 16 个字段；任何自定义业务键值必须放入 `data:` 映射下（在模板中通过 `page.data.*` 读取），这与 **Zola 强制要求放入 `[extra]`** 异曲同工！
- **关键勘误（`templated: false` 而非 `is_liquid: false`）**：在 Cobalt 默认管线中，**每一篇 `.md` 都会先交给 `liquid-rust` 求值，再送入 `pulldown-cmark`**！如果正文、代码块或 LaTeX 矩阵中含有 `{% raw %}{{ ... }}{% endraw %}` 或 `{% raw %}{% ... %}{% endraw %}`，`liquid-rust` 会立即抛出语法编译错误。早期社区资料常误传 `is_liquid: false`，实测在 Cobalt `0.20.4` 中写入 `is_liquid: false` 会直接触发 `unknown field is_liquid` 退出——**真正的原生关闭开关是 `templated: false`**（见第 02、03、05 章头部配置），而在开启 Liquid 的本章中则须用 `{{ "{%" }} raw {{ "%}" }}...{{ "{%" }} endraw {{ "%}" }}`（注意 `raw` 块不可直接自嵌套，展示 `endraw` 本身须用字符串插值拼接！）逃逸字面量花括号。

## 2. 标准提示语义块（`_includes/callout.liquid` 与冒号键值语法）

与 Zola `0.23` 采用 Tera v2 组件 `{% raw %}{% <callout type="warning"> %}{% endraw %}`、以及 Jekyll 采用无引号等号语法 `{% raw %}{% include callout.html type="warning" %}{% endraw %}` 不同，Cobalt 内置的 `liquid-rust@0.26.9` 严格遵循 **Shopify 标准 Liquid 语法**——局部模板路径必须加引号，参数赋值**必须使用冒号 `:` 并以逗号分隔**（若写成 `type="warning"` 会直接报错 `expected ":" to be used for the assignment`），且局部模板内部直接读取 `{% raw %}{{ type }}{% endraw %}` 而非 `include.type`：

{% include "callout.liquid" type: "note", title: "NOTE · 双分支隔离约定", body: "默认信息提示块：静态站点对比平台的每个子模块均独立维护 main（源码）与 page（构建产物）双分支，互不污染提交历史。" %}

{% include "callout.liquid" type: "tip", title: "性能优化建议（Shopify Liquid 局部模板传参）", body: "在 Cobalt 0.20 中调用 _includes/callout.liquid 时，所有参数在单次 Rust 编译期静态注入 HTML，无需任何客户端运行时渲染脚本。" %}

{% include "callout.liquid" type: "warning", title: "Cobalt liquid-rust 预处理器边界注意", body: "默认 templated: true 模式下，正文中任何未包裹 raw 标签的双花括号或百分号指令都会触发严格编译中断；纯技术代码或重度 LaTeX 页面推荐在 Frontmatter 声明 templated: false 一步彻底隔离！" %}

{% include "callout.liquid" type: "caution", title: "不可逆分支覆盖警告", body: "自动化流水线在向 page 分支推送构建产物时会启用 force_orphan: true，切勿在 page 分支直接手工修改代码！" %}

## 3. 可折叠详情容器（标准 HTML `<details>`）

Cobalt 的 `pulldown-cmark` 允许直接内嵌原生 HTML `<details>` 与 `<summary>` 标签（`<summary>` 后空一行即可正常解析内部 Markdown 代码块与行内数学公式，且代码块若展示 Liquid 语法需加 `raw` 保护）：

<details>
<summary>点击展开查看 Cobalt Liquid Include 折叠容器源码结构</summary>

{% raw %}
```liquid
{% include "callout.liquid"
  type: "warning",
  title: "Shopify 标准冒号传参",
  body: "对比 Zola 的 {{ shortcode() }} / {% <callout> %} 与 Jekyll 的 type=\"warning\"！"
%}
```
{% endraw %}

除了代码块，折叠容器内同样支持列表、表格与数学公式 $f(x) = x^2 + 1$。

</details>

## 4. GitHub 风格引用警报（GFM Alerts）跨框架直通测试

以下三段**保持母版原文一字不改**！实测发现一个极有意思的底层细节：尽管 Cobalt `0.20.4` 编译进二进制的 `pulldown-cmark@0.12.2` 库已经包含 `markdown-alert-note` 等渲染分支，但 **Cobalt 上层封装尚未开启 `Options::ENABLE_GFM` 标志位**，因此下方警报会退化为普通 `<blockquote>` 并原样露出 `[!NOTE]` / `[!IMPORTANT]` / `[!CAUTION]` 字符串（与显式提供 `github_alerts = true` 的 Zola 0.23 形成鲜明对比）：

> [!NOTE]
> 这是一段标准的 GitHub Flavored Markdown `[!NOTE]` 警报文本，用于检验各生成器对母版语法的零改造直通能力。

> [!IMPORTANT]
> 跨平台迁移 Markdown 文档时，是否原生兼容 `> [!IMPORTANT]` 与 `> [!WARNING]` 直接决定了母版文档的派生改造成本。

> [!CAUTION]
> 若目标生成器未内置 GFM Alert 解析器（如 VuePress v1、Starlight / SveltePress / Vocs 默认配置、MkDocs Material 未开扩展、Docsify v4 旧插件），上方标记会退化为普通引用块并原样露出 `[!CAUTION]` 字符串。
