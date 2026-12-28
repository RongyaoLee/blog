# 水镜手记 · Shuijing

这里收着随笔和一些可以在浏览器里把玩的小作品。博客始于 2022 年 12 月 21 日。新版保留了当年的首页、文章、字体和目录，点「旧博客」就能回去。

## 阅读

[水镜手记](https://shuijing.win/) · [旧博客](https://shuijing.win/old/) · [RSS 订阅](https://shuijing.win/index.xml)

下面的路径都从博客首页算起。

| 入口 | 路径 | 内容 |
| --- | --- | --- |
| 归档 | `archive/` | 按年份浏览新旧文章与作品 |
| [工具](https://shuijing.win/tools/) | `tools/` | [像素课栈](https://shuijing.win/tools/studyinn/)、[像素余量](https://shuijing.win/tools/pixelmeter/)、[QuickType · 快速打字](https://shuijing.win/tools/quicktype/) 和 [知序 · 人工智能概论学生版](https://shuijing.win/tools/zhixu/) |
| 旧博客 | `old/` | Hugo 与 Tokiwa 主题的旧站，含唯我学社和独立页面 |
| [共享像素画板](https://shuijing.win/pixel/) | `pixel/` | 选色绘制、双指缩放、自动保存、下载整幅 PNG |
| [圣诞许愿树](https://shuijing.win/christmas/) | `christmas/` | 拖动树冠，点彩蛋读祝福，点星星让灯光散开 |
| 跨年烟花 | `fireworks.html` | 点击夜空放烟花，也可以暂停 |
| [订阅更新](https://shuijing.win/subscribe/) | `subscribe/` | 自定义 AI 提醒时间、复制提示词或获取 RSS 地址 |
| RSS | `index.xml` | 订阅新文章、工具与互动作品 |

按 `/` 或点击放大镜可搜索新旧文章。搜索索引在第一次打开搜索框时加载。按 `Esc` 关闭搜索。导航栏可切换浅色和深色。首页的分类按钮可以筛选随笔、工具和互动作品。

首页选中分类后，刷新和返回时都会保留选择。点「查看全部工具」等入口会带着分类进入[归档](https://shuijing.win/archive/)。在归档中用空格组合标题、年份和学科，例如「2022 物理」。限定年份后找不到文章时，如果其他年份有匹配项，可以一键跨年份查找。搜索词只记在当前浏览历史项中，不会加进分享网址。

点书签收藏，再从[本机收藏](https://shuijing.win/archive/?saved=1)查看。文章和工具页顶部提供收藏与复制链接按钮。长文按内容显示章节目录或插图索引，手机上往回滚动一段即可打开浮动目录。放大图片后切到另一张，关闭预览会定位到刚看的图片。读到一半离开，下次打开可选择继续阅读。收藏和阅读位置只保存在当前浏览器，清除网站数据后会丢失。

首页分类和主题切换、搜索弹窗与手机菜单支持短过渡。系统开启“减少动态效果”时会简化切换。列表页会跳过文章专用的图片手势、进度和点赞脚本。

## 访问量

「总访问」记录全站累计浏览次数，「今日」按北京时间零点换日。随笔和工具详情还显示本页阅读次数。互动作品与旧博客也计入总访问，旧站的页面合并统计。数字从 2026 年 12 月 24 日启用统计时开始累计，不代表独立访客数。

页面可见后，[views.js](./views.js) 向同域接口发送一次请求。同一标签页在 30 秒内重新打开同一个统计项只读取数据。时间戳保存在当前标签页，浏览器禁用会话存储时可能重复计数。脚本不发送 Cookie，跳过常见爬虫和预加载。统计服务不可用时，页面自动隐藏数字。

[访问量接口](./comments/views.mjs) 使用现有的 D1 数据库，`journal_views` 只存页面标识、累计次数、日期和当日次数。GET `/api/comments?views=home` 只读，POST 同时增加全站和对应页面的次数。独立的 `VISIT_LIMIT` 对每个来源临时限流，不使用评论额度。新增随笔会在 Worker 构建时自动登记，新增独立工具或互动页时请在接口的页面列表中加入路径。

点击「总访问」「今日」或文章阅读量可打开[访问足迹](https://shuijing.win/visits/)。世界图显示各国家和地区的累计次数，中国图按省级区域分组，点击区域可查看城市列表。城市来自 Cloudflare 提供的大致 IP 归属地。地图圆点使用公开的城市代表点，详见[底图与城市数据来源](./map-credits.md)。

在地区列表中输入省市名、城市原名或国家代码可筛选当前范围的记录。点选城市可查看归属区域，有坐标时会高亮地图上的位置。检索在浏览器本地完成，历史快照只能按原有精度查询。

独立的 `journal_view_places` 表只保存国家或地区代码、省区代码、城市和累计次数。读取 `/api/comments?views=map` 不增加浏览次数。旧计数里没有地区的部分保留在「地区未知」。历史快照单独展示 Cloudflare 在 2026 年 12 月 23 日 00:00 至 24 日 18:25（北京时间）记录的 925 次页面浏览，不并入当前计数，历史内地访问没有省市明细。

## 共享像素画板

[画板](https://shuijing.win/pixel/) 为 1024 × 768。中间的四宫辉夜和藤原千花保存在 `board.png`，画板只保存访客改动的像素。橡皮擦恢复底图，白色画笔可覆盖底图。拖动连画，滚轮或双指缩放，按住空格或选手掌平移。撤销和重做只处理本次页面中的笔画。请等「已同步」后再离开。

前端用 `board-sync.js` 合并笔画，每批最多 128 格。同一标签页有短期草稿，正在显示时约每 20 秒读取一次其他人的更新。后端使用现有 Worker 的 `/api/comments?board=1`，在 D1 的 `board_tiles` 中按 16 × 16 分块保存，以修订号增量同步。同一格以后写入的颜色为准。`board_writes` 用 24 小时的请求记录避免断线重试覆盖他人新画的内容。画板使用独立的 `BOARD_LIMIT`，不占用留言频率配额。

`node comments/board.test.mjs` 和 `node board-sync.test.cjs` 在本地测试读写、断线恢复和并发。公开画板的发布检查只读数据，不会添加测试涂鸦。

## 订阅更新

[订阅页](https://shuijing.win/subscribe/) 可以生成一段提示词，默认让助手每天北京时间 09:00 检查更新。是否能定时检查取决于助手的联网、定时任务和记忆能力。读者只在自己的助手里创建任务，博客不会获得聊天权限。

[RSS](https://shuijing.win/index.xml) 与 [纯文本更新列表](https://shuijing.win/updates.txt) 来自同一份文章和作品清单，均不收录评论或旧站存档。RSS 以原文链接去重，纯文本列表展示最新 50 条。新内容可用带时区的 `published` 标记首次发布时间，重新构建时不要改动已发布项目的链接和时间。

## 工具下载

[像素课栈](https://shuijing.win/tools/studyinn/) 同步 B 站网课进度，结合倍速、暂停和回看记录估算剩余时间。可在网页试算，或[下载 Windows 版](https://shuijing.win/downloads/PixelStudyInn-1.2.0-Windows.zip)。1.2.0 在普通浮窗和单行浮窗都加入了大屏按钮。

[像素余量](https://shuijing.win/tools/pixelmeter/) 在 Windows 任务栏旁显示 Codex、Antigravity 额度和重置时间，以及 DeepSeek 余额。可以在页面里试试三个像素角色的动作，或[下载 Windows 版](https://shuijing.win/downloads/PixelMeter-1.5.0-Windows.zip)。解压包内含 Harness 插件和使用说明。

[QuickType](https://shuijing.win/tools/quicktype/) 是一个在 Windows 光标处逐字输入草稿的小工具。[查看 GitHub 源码](https://github.com/RongyaoLee/QuickType)，或下载 [ZIP](https://shuijing.win/downloads/QuickType.zip) 或 [原版 RAR](https://shuijing.win/downloads/QuickType.rar)，解压后双击 `QuickType.bat`。把文字放进输入框，点击「开始输入」后，在默认的 3 秒内点进目标输入框。按 `Ctrl + Alt + X` 可停止。

「知序」学生版 1.0 包含九章共 380 道人工智能复习题。访客可直接下载 [Windows 学生版压缩包](https://shuijing.win/downloads/zhixu-student.zip)，解压后按「首次使用.txt」操作。激活码请私信站主获取，勿将申请码或激活码贴在公开留言中。

构建脚本只发布列入清单的下载文件。更新下载包时，同步更新工具页与发布流程的 SHA-256 校验值。授权管理器和签发密钥不属于站点内容。

## 个人资料

头像原图保存在 `avatar.png`，页面显示透明的 `avatar.webp`，添加到手机主屏幕时使用 `touch.png`。全站标签页使用同一张头像的 `favicon.png`（64 像素）和 `favicon.ico`（16、32、48 像素）版本。更换头像时请同步更新这些文件。简介写在 [build.py](./build.py) 的 `profile` 区域。桌面左侧为静态透明头像、简介与导航，右侧是新文章和旧博客精选。手机上个人资料移至顶部。

侧栏的 GitHub 图标链接到仓库所有者的主页。[pixels.js](./pixels.js) 绘制首页像素动画。QuickType 的键盘、窗边的电脑、校园烟花和圣诞树等场景分别对应各自的内容。离开屏幕时暂停播放，开启系统的“减少动态效果”后显示静帧。为新文章自定义封面时，在 `pixels.js` 中添加场景，并在 `build.py` 的 `illustration()` 中关联文章路径。

## 写一篇新文章

在 `main` 分支根目录新建 `YYYY-MM-DD-slug.md`，末尾的短名使用小写英文字母、数字和连字符，不要与已发布文章重复。可参考 [写在重启时](./2026-12-23-reopening.md)。

~~~markdown
# 文章标题

2026-12-23 · 随笔

用一句话介绍这篇文章，这一行也会显示在首页。

从这里接着写正文。
~~~

文件名决定日期和文章地址。标题、日期与分类、正文之间各留一个空行。提交后，GitHub Actions 会更新首页、归档、搜索索引、RSS 和站点地图。

## 圣诞许愿树

首页的像素预览由 `pixels.js` 绘制。进入独立页面后才会载入 3D 树、夜空和许愿卡。`wishes.js` 内有 31 条标明「来自小站」的预置祝福。访客可以挑选六种彩蛋之一，留下 80 字以内的祝福。近期祝福优先出现在树上，「随机读一颗」可抽取最近 60 条公开祝福和小站祝福。

祝福和文章评论通过不同的主题隔离。管理时可在 D1 的 `comments` 表筛选 `topic` 为 `christmas/2026` 的记录，将需要隐藏的记录设为 `hidden=1`。祝福不保存地区或浏览器信息。

## 评论

旧博客只读，保留文章与原有排版。[首页留言板](https://shuijing.win/#comments)、每篇新文章和每个工具详情页的评论相互独立。工具使用 `notes/tool-<slug>` 保存留言，请为文章保留不同的路径。匿名留言不需要登录，昵称选填，打开评论区时头像随机生成，点头像会随机更换，点「选头像」可以指定一张。「精选、动漫、人物、猫咪、动物」五组共 52 个静态像素头像。`portraits.webp` 和 `extras.webp` 为 4×4 图集，`anime.webp` 为 3×3，`special.webp` 为 2×2。奶龙的头像沿用原来的编号，图案已切换到 `special.webp` 第一格。更新时请保持原顺序。每次发表成功后，下一条评论会分配一个新头像。未发出的正文暂存在当前标签页的会话存储中，成功后清空，断线时不会自动重发。「表情」可在光标处插入 Emoji、符号和颜文字，最近使用的选择只保存在当前浏览器。留言公开显示浏览器主版本和 IP 属地。Chrome、Edge、微信、Safari、QQ 浏览器、Firefox、Opera 和 Samsung Internet 使用内嵌 SVG 小图标。数据库不保存 IP、完整浏览器标识或邮箱。

[评论服务](./comments/) 使用 Cloudflare Worker 和 D1。将 Workers 项目的根目录设为 `comments`，启用 D1 绑定 `DB` 和限流绑定 `POST_LIMIT`，`SITE_ORIGIN` 已限定为 `https://shuijing.win`（只含协议和主机，多个来源以英文逗号隔开）。在 Cloudflare 的构建设置中配置加密变量 `D1_ID`，构建命令为 `node bind.mjs`，部署命令为 `npx wrangler deploy`。第一次读取时自动建表。`comments-edge` 是 Cloudflare Pages 的备用入口，它通过服务绑定调用同一个 Worker，不保留另一份评论。主域名通过 Cloudflare 代理，将 `https://shuijing.win/api/comments*` 路由到评论 Worker。仓库根目录的 `comments-api.txt` 使用 `/api/comments`，评论与圣诞祝福优先访问同域接口。读取失败时尝试备用入口，写入只发送到已选中的服务，不自动重发。留空会隐藏整个表单，不会删除历史留言。

留言板接近屏幕时才加载组件。直接打开评论链接会立即加载，点留言旁的链接图标可复制指向该条留言的地址。旧留言按编号定位，无需手动翻页。

点「回复」，输入框会移到对应留言下方。回复按发表时间排在原留言下面，可以继续回复。取消回复会保留草稿。跨页时会补齐可见的上级留言，已删除的留言不会显示昵称或正文。

**GitHub 登录（可选）**  点击「GitHub 登录」，复制本页刚生成的设备码，在 GitHub 授权后回到原标签页。不要使用他人提供的设备码。评论默认使用 GitHub 用户名，显示昵称可修改，公开账号链接和头像会随评论展示。如果 GitHub 头像加载失败，会显示本地像素头像。要匿名发言，请先点「退出登录」。

Worker 使用 GitHub Device Flow 验证身份，公开客户端 ID 配在 `GITHUB_CLIENT_ID`。不额外请求邮箱或仓库权限，不保存 GitHub 访问令牌。浏览器只保存有效期为七天的本站会话凭证。服务器保存凭证摘要，普通登录用户的会话和评论还记录 GitHub 数字 ID 和用户名。登录、匿名发言和管理员权限由服务端区分。

**站主管理**  同一登录入口会按 GitHub 数字账号 ID 自动识别站主。站主发言固定为 **shuijing**，显示「站主」标志与专属的 `owner.webp` 像素头像。点留言或回复下的「删除」再点「确认删除」，即可隐藏留言和引用原文，其余回复保留。表单下方会显示 15 秒的「撤销删除」。历史留言不会因昵称相同获得站主标志。圣诞树祝福独立管理。

评论按文章路径区分。更换域名时也要更新允许的 `SITE_ORIGIN`。管理员可在 D1 的 `comments` 表中将指定记录的 `hidden` 设为 1 来隐藏留言。在 Node 22.13 或更新版本中执行 `node comments/test.mjs`、`node comments/owner.test.mjs` 和 `node comments/ui.test.cjs` 可运行本地测试。

## 发布与留档

- [build.py](./build.py) 负责生成新站。[style.css](./style.css) 和 [journal.js](./journal.js) 控制排版、搜索和配色。
- [archive.py](./archive.py) 从固定版本的旧站生成 `old/`，修正站内链接，保留原文署名，停用旧统计、旧版 Waline 与外部跳转脚本。
- [旧站资源优化](./trim-archive.py) 仅处理构建副本，保留页面实际用到的样式和字体字符。新旧站都限制外部脚本和嵌入框架，部署后校验手机 Safari 请求收到的页面和静态资源。
- [发布流程](./.github/workflows/pages.yml) 只部署生成的静态文件。「唯我学社」原页面没有填写日期，按最早可查的页面提交记录 `0bd76655` 显示为 2023 年 1 月 18 日。旧站原始版本保留在 `master`，日常发文只需编辑 `main`。
- 修改自定义域名后，手动运行一次 **Actions → Publish Shuijing → Run workflow**，让页面路径和订阅链接同步更新。

旧站的原创内容沿用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.zh-hans) 许可。转载文章、字体和第三方资源的权利归原作者所有。
