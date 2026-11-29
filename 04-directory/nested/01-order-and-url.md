---
title: "嵌套子页 A：排序前缀与 URL 纯净度权衡"
description: "实测 Cobalt 04-directory/nested/01-order-and-url.md 在 Clean URLs 下的目录展开与前缀保留表现。"
templated: false
data:
  templated_off: true
---

# 嵌套子页 A：排序前缀与 URL 纯净度权衡

在 `_cobalt.yml` 配置 `pages.default.permalink: "/{{parent}}/{{name}}/index.html"` 后，`04-directory/nested/01-order-and-url.md` 会被精确编译至 `_site/04-directory/nested/01-order-and-url/index.html`（对应子站干净路由 `/cobalt/04-directory/nested/01-order-and-url/`）。保留 `01-` 文件名前缀能够让 Git 仓库与代码编辑器按阅读先后顺序直观排列，但序号也会原样进入线上 URL（除非逐篇手写 `slug` 或 `permalink` 覆盖）。

- [返回上级：《04. 目录结构与路由取舍》](../../)
- [下一篇：《嵌套子页 B：多级子目录与侧边栏同步机制》](../02-sidebar-sync/)
