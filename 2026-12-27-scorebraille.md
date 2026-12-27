# 谱点 · 把五线谱读给你听

2026-12-27 · 工具

谱点面向盲人音乐学习者，全部功能免费。可以逐小节听读五线谱，也可以导出音乐盲文。

[打开谱点中文版](https://shuijing.win/tools/scorebraille/v0.3.4.html?lang=zh-CN&v=0.3.4) · [Open ScoreBraille in English](https://shuijing.win/tools/scorebraille/v0.3.4.html?lang=en&v=0.3.4)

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

导入图片时，谱点会在设备上比较原图和增强后的结果。拍照尽量让镜头正对纸面，保留五条完整的谱线。识别后先听一遍行数和小节数，再核对谱号、拍号、调号和时值。漏了整行时，播报的总行数也会偏少。

这一版会尝试逐行校正歪斜的照片，也改进了八分和十六分音符的区分。点「朗读概况」会听到当前设置。如果听到「可能是 2 个降号，9/8」，先对照原谱，确认后按「按建议重新识别」，再听一遍小节数。没有建议时也能手动设置调号和拍号。先确定这些设置，再逐音校对，因为重新识别会清除手动修改。

## 单独练一行声部

图片默认按同一条旋律从上往下读。遇到钢琴双谱表，可以先试试「双谱表示例」。按「下一行」会从第 1 行直接跳到第 3 行。想听下面的谱表，按「跳至谱表选择」，选「双谱表 · 只读下行」，核对谱号，再按「重新识别」。这时会按第 2 行、第 4 行的顺序听读。导出也只保留选中的谱行。

如果一张总谱每组都有 8 行，想练的乐器总在第 5 行，可以选「总谱 · 选取固定行」，把「每组几行」设为 8，「每组读第几行」设为 5。这样能依次听第 5 行和第 13 行。谱点按位置选行，无法自动判断乐器。遇到漏行、换谱号或中途改变编制，请先核对声部有没有错位。

## 快速找到需要核对的音

如果两次识别结果有分歧，盲人模式会出现「跳至待核对音符」。可以逐音听原因，也可以跳到「下一个待核对小节」。按「标为已核对」只清除提醒，乐谱内容保持原样。连读时默认不逐音插播分歧，有需要再开启「连读时逐音播报分歧」。

在[四段印刷谱抽查](https://github.com/RongyaoLee/ScoreBraille/blob/main/docs/recognition-034.md)中，苏萨进行曲这一段共有 58 个符头，音高和时值都读对的从 35 个增至 46 个。舒伯特交响曲里的独立符尾、跳音和附点仍容易错。两次识别也可能读出同一个错误，所以没有提示的地方仍需核对。

有老师或制谱软件提供的 MusicXML 或 MXL 文件时，优先导入文件，分声部、分谱表练习。**自动生成的盲谱是试读稿，用于教学、排练或刻印前，请让熟悉音乐盲文的人校对。**

## 下载正式版 v0.3.4

- [安卓 APK 安装包](https://shuijing.win/downloads/scorebraille/v0.3.4/ScoreBraille-release.apk)。v0.3.2 和 v0.3.3 正式版可以直接覆盖安装。从 v0.3.1 或更早的测试版升级时，先导出并确认文件已保存，再卸载旧版、安装新版。
- [Windows 10 或 11 的 64 位便携版 ZIP](https://shuijing.win/downloads/scorebraille/v0.3.4/ScoreBraille-win-x64.zip)。完整解压后打开 ScoreBraille.exe。这个程序尚未做 Windows 代码签名。
- [离线网页版 ZIP](https://shuijing.win/downloads/scorebraille/v0.3.4/ScoreBraille-web.zip)。解压后在浏览器中打开 index.html，macOS 和 Linux 也可以使用。

[下载文件的 SHA-256 校验值](https://shuijing.win/downloads/scorebraille/v0.3.4/SHA256SUMS.txt) · [GitHub 最新版](https://github.com/RongyaoLee/ScoreBraille/releases/latest) · [项目源码](https://github.com/RongyaoLee/ScoreBraille) · [中文读屏指南](https://github.com/RongyaoLee/ScoreBraille/blob/main/docs/start.md) · [English guide](https://github.com/RongyaoLee/ScoreBraille/blob/main/docs/guide.en.md)

如果你用读屏软件试过，我最想知道的是，能不能自己找到第二小节，再回到刚才练的那个音？欢迎在下面留言，或者[在 GitHub 反馈](https://github.com/RongyaoLee/ScoreBraille/issues/new/choose)。告诉我用的设备、读屏软件和卡在哪一步就好，不用公开自己的乐谱。
