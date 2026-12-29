# 河南财经政法大学《计算机组成原理》期末复习

**[打开第一章](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/1/mark11)**　·　[进入课堂](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/)　·　[下载单文件离线版](https://github.com/Change3333/HUEL-Computer-Organization-Final-Review/releases/latest/download/HUEL-CO-Review.html)

按谭志虎《计算机组成原理（微课版）》第 2 版的章节顺序，整理课堂划出的 **9 章、44 个重点**。每节先讲概念，再用可操作的图解和逐步计算把一个完整问题做完，最后有两道计分练习和四道带解析的自测题。手机点左上角「目录」切换章节。

[![从键盘输入 3 和 5，逐步观察控制器、运算器和存储器的分工。](docs/images/desktop.png)](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/1/mark11)

## 挑一节开始

| 教材章节 | 知识点 |
| --- | --- |
| 1　计算机系统概述 | [五大部件](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/1/mark11) · [软件分类](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/1/mark12) · [平均 CPI 与 MIPS](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/1/mark13) · [CPU 执行时间](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/1/mark14) |
| 2　数据信息的表示 | [原码与大小比较](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/2/mark21) · [反码法求补码](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/2/mark22) · [双符号补码](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/2/mark23) · [单精度浮点数](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/2/mark24) · [整数截短](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/2/mark28) · [奇偶校验](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/2/mark25) · [海明校验](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/2/mark26) · [定点小数三种码](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/2/mark27) |
| 3　运算方法与运算器 | [补码减法与溢出](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/3/mark31) · [双符号位判溢出](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/3/mark32) · [两种一位乘法](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/3/mark33) · [浮点加减五步](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/3/mark34) · [例 3.14　左规](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/3/mark35) · [例 3.15　右规](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/3/mark36) · [ALU 状态标志](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/3/mark37) |
| 4　存储系统 | [存储器技术指标](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/4/mark41) · [存储层次与器件](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/4/mark42) · [字扩展与位扩展](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/4/mark43) · [Cache 缺失与调块](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/4/mark44) · [直接映射与地址](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/4/mark45) · [命中率与平均时间](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/4/mark46) · [虚拟页与物理页](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/4/mark47) · [快表 TLB](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/4/mark48) · [四路组相联](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/4/mark49) |
| 5　指令系统 | [扩展操作码](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/5/mark51) · [六种寻址方式](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/5/mark52) · [寻址方式举例](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/5/mark53) |
| 6　中央处理器 | [单总线与控制信号](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/6/mark61) · [lw、sw 与 beq](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/6/mark62) · [addi 与 add](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/6/mark63) · [微程序下址位数](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/6/mark64) |
| 7　指令流水线 | [时间并行与空间并行](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/7/mark71) |
| 8　总线系统 | [突发传送](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/8/mark81) · [并行与串行](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/8/mark82) · [例 8.3　带宽计算](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/8/mark83) · [总线仲裁](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/8/mark84) · [三种异步互锁](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/8/mark85) |
| 9　输入/输出系统 | [轮询与 CPU 占用率](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/9/mark91) · [中断屏蔽字](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/9/mark92) · [中断嵌套与返回](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/9/mark93) |

## 怎样跟着图解学

<img align="right" src="docs/images/mobile.png" width="240" alt="例 3.14 的对阶和尾数相加过程">

- **初次接触**　先读开头的概念和通俗解释。切换一组条件看看结果怎么变，再读「知识点详解」。在分步演示中点播放，或点某一行步骤。图形、公式和下方说明会一起变化。左右方向键也能切换，空格播放或暂停。
- **跟算例题**　在[例 3.14](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/3/mark35)看负尾数怎样右移，括号里的附加位怎样回到保留区。在[例 4.3](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/4/mark46)切换未命中总时间和额外代价，看两个公式为什么不同。
- **找教材**　按 `Ctrl K` 或 `⌘ K` 搜索概念、章节、例题号、正文或 PDF 页码，例如「第三章」「例 4.3」「教材 134 页」。除 15 道重点例题，还按页码补充了例 3.10、3.11 和 4.4 的计算，另有习题、图表和课堂补例。
- **手边有书**　页码按书内正文标注，本版 PDF 页序比正文多 13。可选择匹配的 PDF 在浏览器本地核对并跳页。刷新或关闭后需要重新选择。使用不同排版的书可按小节和例题号查找。
- **配套练习**　共 88 道计分题，另有 176 道可展开的自测题。可以直接看解法，查看解法不记为作答。答错后能重做。两道计分题都答对会自动标记已学，也可以自己调整。自测题随时展开，不计分。
- **学到最后一章**　在[例 9.1](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/9/mark91)比较按扇区与按字节的轮询开销。在[例 9.3](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/9/mark93)切换屏蔽表和请求到达次序，跟着时间轴看暂停与恢复。
- **继续上次进度**　用「练习记录」找错题、笔记和标记回做的内容，也能进入[模拟 A、B 卷](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#exam)。每套卷的客观题自动评分，计算、应用和综合题按解题过程自评。

<br clear="right">

## 本地使用与数据

公开版免登录。进度留在当前浏览器。同一浏览器里的在线页面和本地文件通常分开保存。换设备、移动离线文件或清理浏览器前，先在「练习记录」中导出进度 JSON。导入公开版备份会替换当前记录。旧版重点题、模拟卷和关联笔记沿用原来的标识，已移出课程目录的历史练习记录仍可导出。

下载 `HUEL-CO-Review.html` 后，用支持 JavaScript 的浏览器打开即可离线使用。若手机文件预览没有运行脚本，请从浏览器打开[在线版](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/)。

## 构建和验证

使用 Python 3.10 或更高版本的标准库即可生成课堂。可用 Node.js 运行演示计算测试。

```sh
python build.py
python build.py --check
node tests/chapters.cjs
node tests/calculations.cjs
```

安装 Playwright 和 Chromium 后，还可以用 `node tests/tutorial.cjs` 逐节验证讲解、页码和自测题。`node tests/reader.cjs` 检查计分和刷新恢复，`node tests/hardware.cjs` 检查第一节的部件交互。

`docs/index.html` 和 `dist/HUEL-CO-Review.html` 是相同的单文件。GitHub Pages 从 `main` 分支的 `/docs` 发布。内容、演示和浏览器测试见[贡献说明](CONTRIBUTING.md)。

## 来源与许可

这是学生整理的非官方学习资料。教材页码、章节和例题编号用于定位。参考了[数据库课程学习项目](https://gitee.com/yaojianfeng/shujuku-2026)的随文讲解与练习，以及 [AlgoViz 示例](http://101.201.114.128/algoviz/chapters/ch01/logic-storage)的目录和分步演示方式。图解与代码在本项目独立实现。仓库不收录课本、课件、课堂录音、个人题图和答题记录。

程序和自编内容采用 [MIT 许可](LICENSE)。
