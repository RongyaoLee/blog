# 谱点 · 把五线谱读给你听

2026-12-27 · 工具

我做了一个给盲人音乐学习者用的小工具。它能把五线谱转成音乐盲文，也能逐小节读出音名和时值。全部功能免费。

[打开谱点中文版](https://shuijing.win/tools/scorebraille/?lang=zh-CN&v=0.3.2) · [Open ScoreBraille in English](https://shuijing.win/tools/scorebraille/?lang=en&v=0.3.2)

## 试试从第二小节开始

练琴时，一句没弹顺，往往只想把那一小节再听一遍。做谱点时，我想让这件事尽量简单。打开网页版就有一份两小节的练习，不用注册，也不用先找一张谱子。

1. 打开页面上的第一个按钮「盲人模式」，选择「跳至听读」。
2. 按「下一小节」。第二小节的第一个音是 B4，时值是四分音符。
3. 按「朗读本小节」再听一遍。想慢慢练，就用「上一音」和「下一音」。遇到需要反复练的地方，可以「记住此音」，稍后再「返回标记」。

如果你已经在用 TalkBack、VoiceOver 或 NVDA，可以让读屏软件来读，避免两路声音重叠。想让谱点在每次切换音符时开口，再勾选「自动语音播报」。听不到应用的声音时，可以先检查设备上有没有安装对应语言的离线语音包。

## 换行和读点

选「三行示例」，接连按两次「下一行」，就能从第一行跳到第三行的第五小节。选「进阶示例」，再按「朗读概况」，可以听到四个八分音符的统计。

想核对盲文，可以展开「逐方读点」，一方一方听点号。也可以把结果导出成 Unicode 盲文文本或 BRF 文件。**退出前请先导出要保留的内容**，谱点不会自动保存这次练习的修改。

## 拿自己的乐谱来试

导入图片时，谱点会在设备上比较原图和增强后的结果。拍照尽量让镜头正对纸面，保留五条完整的谱线。识别后先听一遍行数和小节数，再核对谱号、拍号和时值。漏了整行时，播报的总行数也会偏少。

图片识别目前适合分成多行的单旋律。把钢琴左右手或交响乐总谱拍在一起，程序可能把同时演奏的声部读成前后两行。有老师或制谱软件提供的 MusicXML 或 MXL 文件时，优先导入文件，分声部、分谱表练习。**自动生成的盲谱是试读稿，用于教学、排练或刻印前，请让熟悉音乐盲文的人校对。**

## 下载正式版 v0.3.2

- [安卓 APK 安装包](https://shuijing.win/downloads/scorebraille/v0.3.2/ScoreBraille-release.apk)。从 v0.3.1 或更早的测试版升级时，先导出并确认文件已保存，再卸载旧版、安装新版。这次换用了正式签名。
- [Windows 10 或 11 的 64 位便携版 ZIP](https://shuijing.win/downloads/scorebraille/v0.3.2/ScoreBraille-win-x64.zip)。完整解压后打开 ScoreBraille.exe。这个程序尚未做 Windows 代码签名。
- [离线网页版 ZIP](https://shuijing.win/downloads/scorebraille/v0.3.2/ScoreBraille-web.zip)。解压后在浏览器中打开 index.html，macOS 和 Linux 也可以使用。

[下载文件的 SHA-256 校验值](https://shuijing.win/downloads/scorebraille/v0.3.2/SHA256SUMS.txt) · [GitHub 最新版](https://github.com/RongyaoLee/ScoreBraille/releases/latest) · [项目源码](https://github.com/RongyaoLee/ScoreBraille) · [中文读屏指南](https://github.com/RongyaoLee/ScoreBraille/blob/main/docs/start.md) · [English guide](https://github.com/RongyaoLee/ScoreBraille/blob/main/docs/guide.en.md)

如果你用读屏软件试过，我最想知道的是，能不能自己找到第二小节，再回到刚才练的那个音？欢迎在下面留言，或者[在 GitHub 反馈](https://github.com/RongyaoLee/ScoreBraille/issues/new/choose)。告诉我用的设备、读屏软件和卡在哪一步就好，不用公开自己的乐谱。
