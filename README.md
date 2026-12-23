# 水镜手记 · Shuijing

> 网络潮流中的一浮萍

![水镜手记的山水题图](./landscape.webp)

这里收着随笔和一些可以在浏览器里把玩的小作品。博客始于 2022 年 12 月 21 日。新版保留了当年的首页、文章、字体和目录，在顶部点「旧博客」就能回去。

## 阅读

从仓库的 **Deployments → github-pages** 打开最新发布的站点。下面的路径都从博客首页算起。

| 入口 | 路径 | 内容 |
| --- | --- | --- |
| 归档 | `archive/` | 按年份浏览新文章与作品 |
| 旧博客 | `old/` | Hugo 与 Tokiwa 主题的旧站，含唯我学社和独立页面 |
| 跨年烟花 | `fireworks.html` | 点击夜空放烟花，也可以暂停 |
| RSS | `index.xml` | 订阅新文章与作品 |

按 `/` 或点击放大镜，同时搜索新旧文章。按 `Esc` 关闭搜索。右上角可以切换浅色和深色。

## 写一篇新文章

在 `main` 分支根目录新建 `YYYY-MM-DD-slug.md`，末尾的短名使用小写英文字母、数字和连字符，不要与已发布文章重复。可参考 [写在重启时](./2026-12-23-reopening.md)。

```markdown
# 文章标题

2026-12-23 · 随笔

用一句话介绍这篇文章，这一行也会显示在首页。

从这里接着写正文。
```

文件名决定日期和文章地址。标题、日期与分类、正文之间各留一个空行。提交后，GitHub Actions 会更新首页、归档、搜索索引、RSS 和站点地图。

## 发布与留档

- [build.py](./build.py) 负责生成新站。[style.css](./style.css) 和 [journal.js](./journal.js) 控制排版、搜索和配色。
- [archive.py](./archive.py) 从固定版本的旧站生成 `old/`，修正站内链接，保留原文署名，停用旧统计、评论与外部跳转脚本。
- [发布流程](./.github/workflows/pages.yml) 只部署生成的静态文件。旧站原始版本保留在 `master`，日常发文只需编辑 `main`。
- 修改自定义域名后，手动运行一次 **Actions → Publish Shuijing → Run workflow**，让页面路径和订阅链接同步更新。

旧站的原创内容沿用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.zh-hans) 许可。转载文章、字体和第三方资源的权利归原作者所有。
