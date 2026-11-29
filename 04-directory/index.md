---
title: "04. 目录结构与路由取舍"
description: "实测 Cobalt 0.20.4 的根目录平铺模型、pages.default.permalink Clean URLs 模板与 Zola content/_index.md 对比。"
permalink: "/04-directory/index.html"
templated: false
data:
  templated_off: true
---

# 04. 目录结构与路由取舍（Cobalt `permalink` Clean URLs vs Zola `_index.md`）

本章节在 `04-directory/` 下建立了一个标准的多级嵌套子目录 `nested/`，用于直观对比同为 Rust 单体二进制的 **Cobalt `0.20.4`** 与 **Zola `0.23.6`**、以及鼻祖 **Jekyll `4.4.1`** 在目录契约上的取舍：

1. **根目录平铺 + `ignore` 黑名单（继承自 Jekyll）**：
   - **Zola** 强制将所有文档迁入 `content/` 子目录，并在每个中间层级强制放置 `_index.md`（Branch Section）；
   - **Cobalt** 默认以项目根目录 `.` 作为源目录（自动忽略 `.*`、`_*`、`_layouts`、`_includes`、`_data`、`_syntaxes`、`_site`），仅需在 `_cobalt.yml` 的 `ignore` 列表显式排除工程文件 `README.md`、`ssg-lock.json` 与 `scripts/**`，文档目录树即可与主仓母版保持 1:1 同构，无需改写为 `_index.md`。
2. **干净目录路由（Clean URLs）双刃剑**：
   - Cobalt 默认 `permalink` 模板为 `/{{parent}}/{{name}}{{ext}}`（即输出 `01-annotations.html`）；
   - 要让 `01-annotations.md` 输出 `_site/01-annotations/index.html`、`04-directory/nested/01-order-and-url.md` 输出 `_site/04-directory/nested/01-order-and-url/index.html`，需在 `_cobalt.yml` 配置 `pages.default.permalink: "/{{parent}}/{{name}}/index.html"`，同时为目录入口文件 `index.md` 与 `04-directory/index.md` 显式声明 `permalink` 以避免生成冗余的 `/index/index.html`！
3. **侧边栏维护模型**：Cobalt `PageCollection` 不向模板暴露树状目录自动索引（`collections` 仅含 `posts`），因此最地道的工程实践是在 `_data/nav.yml` 集中维护多级章节树，由 `_layouts/default.liquid` 统一渲染。

## 嵌套子文档入口

- [进入子文档 A：排序前缀与 URL 纯净度权衡](./nested/01-order-and-url/)
- [进入子文档 B：多级子目录与侧边栏同步机制](./nested/02-sidebar-sync/)
