---
title: "嵌套子页 B：多级子目录与侧边栏同步机制"
description: "实测 Cobalt 多级子目录文档与 _data/nav.yml 侧边栏配置同步维护机制。"
templated: false
data:
  templated_off: true
---

# 嵌套子页 B：多级子目录与侧边栏同步机制

在纯 Markdown 母版仓库中，新增一篇子目录文档无需修改任何外部配置文件；而在 Cobalt `0.20.4` 中，由于独立页面集合（`PageCollection`）不会像 `posts` 那样自动注入 `collections` 全局导航树，新增 `nested/02-sidebar-sync.md` 后需同步在 `_data/nav.yml` 与 `_data/search.yml` 登记路由条目，从而换取完全可控的中文分组标题与精确排序，彻底杜绝英文文件夹名裸露或孤岛页问题。

- [返回上一篇：《嵌套子页 A：排序前缀与 URL 纯净度权衡》](../01-order-and-url/)
- [返回上级：《04. 目录结构与路由取舍》](../../)
