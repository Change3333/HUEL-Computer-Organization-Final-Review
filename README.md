# 河南财经政法大学《计算机组成原理》期末复习

**[打开互动课堂](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/)**　·　**[下载单文件离线版](https://github.com/Change3333/HUEL-Computer-Organization-Final-Review/releases/latest/download/HUEL-CO-Review.html)**　·　[44 个课堂重点](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide)　·　[15 道点名例题](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#examples/priority)　·　[期末模拟 A / B](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#exam)

学生自编的非官方复习工具。按谭志虎《计算机组成原理（微课版）》第 2 版编排，覆盖 9 章、40 讲。每个课堂重点给出教材位置、通俗解释、分步解法和一道小测。手机和电脑都能用，公开版的记录保存在当前浏览器。

<p>
  <a href="https://change3333.github.io/HUEL-Computer-Organization-Final-Review/"><img src="docs/images/desktop.png" alt="电脑端首页，8 位寄存器将同一串数字分别解释为 243 和负 13" width="75%"></a>
  <a href="https://change3333.github.io/HUEL-Computer-Organization-Final-Review/"><img src="docs/images/mobile.png" alt="手机端首页，下方可切换课程、计划、实验室、练习和学习记录" width="23%"></a>
</p>

## 第一次用，先拿出一张草稿纸

1. 从[五大部件](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/1/mark11)开始，画出程序从内存到 CPU 的路径。遇到不熟悉的缩写，打开对应讲次和术语速查。
2. 打开[例 1.1](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/1/mark13)，先遮住答案。把指令总数设为 100，算出每一类用了多少拍，再求平均 CPI。主频提高一倍而 CPI 不变时，MIPS 怎样变？
3. 做完小测再展开步骤。做错的题可以在[待回做](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/retry)中重练。如果第 1 章已经掌握，直接看[15 道例题](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#examples/priority)。
4. 准备上考场前，按题型做[模拟 A](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#exam/A/part1)和[模拟 B](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#exam/B/part1)。先写过程再交卷，给自己留时间订正。

## 12 月 23 日课堂校订

[九章范围表](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#focus)列出不讲的正文、保留的章末题和重点例题。小节、例题、章末习题分别编号。跳过正文 3.4 时仍要看习 3.4，跳过正文 8.3 时仍要做 8.2 里的例 8.3。

| 章 | 不讲的正文 | 这一轮先做 |
| --- | --- | --- |
| 1 | 无明确排除项 | 认识五大部件和软件分类，按比例和条数分别做例 1.1、1.3 |
| 2 | 2.2.4、2.3、2.4.4 | 习 2.4 的八个小数、补码截短、单精度分类与校验 |
| 3 | 第 63 页第 4 项、3.3.5、3.4 | 两个进位与溢出、乘法符号、[例 3.14](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/3/mark35) 的附加位和例 3.15 的阶溢出 |
| 4 | 4.2.4 | **4.2 其余部分只看概念**。扩展、Cache、页表另练。比较[例 4.3](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/4/mark45)与[习 4.12](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/4/mark49)的编址单位 |
| 5 | 5.7、5.8 | 例 5.1 和[六行寻址练习](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/5/mark53)，分开写有效地址与操作数 |
| 6 | 6.3.3、6.4、6.5、6.6.3、6.6.4、6.7 | 看图 6.8，按拍走完[五条指令](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/6/mark62)。另练老师点名的[习 6.2（13）](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/6/mark64) |
| 7 | 7.1 以外所有小节 | 对照时间并行和空间并行，辨别部件级流水线 |
| 8 | 8.3、8.4 | 突发传送，例 8.3 的单向与全双工带宽，仲裁和互锁 |
| 9 | 从 9.5.2 开始，含该节 | 例 9.1 的轮询占用率，例 9.3 的[屏蔽字与嵌套轨迹](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#guide/9/mark92)。读完图 9.14，在 9.5.2 标题前停下 |

## 哪一步看不懂，就在哪一步停下来

| 章节 | 可以亲手做什么 |
| --- | --- |
| [1 · 计算机系统概述](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#chapter/1) | 调整主频和指令开销，比较 CPI、MIPS 与运行时间 |
| [2 · 数据和信息的表示](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#chapter/2) | 翻转符号位，拆装 [IEEE 754](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#lab/float)，观察相邻浮点数的间距 |
| [3 · 运算方法与运算器](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#chapter/3) | 连全加器，比较进位和溢出，逐轮填写[原码乘法](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#lab/signmul)和 [Booth 乘法](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#lab/booth)的 P、Q |
| [4 · 存储系统](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#chapter/4) | 辨认 [SRAM、DRAM 和 ROM](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#lab/ram)，比较 [Cache 映射](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#lab/cache)和[页表翻译](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#lab/pages) |
| [5 · 指令系统](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#chapter/5) | 给[扩展操作码](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#lab/format)分配前缀，计算 [PC 相对位移](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#lab/pc)和有效地址 |
| [6 · 中央处理器](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#chapter/6) | 沿单总线走完[取指四拍](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#lab/fetch)，对照[读写九拍](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#lab/buspath)，跟算[例 6.1](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#lab/average/m6-1) |
| [7 · 流水线](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#chapter/7) | 点[时空图](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#lab/pipe/m7-4)中的格子，核对某一拍各条指令的位置 |
| [8 · 总线](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#chapter/8) | 改位宽、编码效率、传输次数，试三种[总线仲裁](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#lab/arbiter) |
| [9 · 输入与输出](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#chapter/9) | 比较[端口编址](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#lab/portaddr)、[查询开销](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#lab/poll)和[中断嵌套](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#lab/irq) |

![流水线五段实验，第四条指令已经进入译码阶段，第一条在第五拍写回](docs/images/pipeline.png)

用 **Ctrl + K** 或页面右上角的搜索按钮查概念、例号、习题号和练习编号，例如 `例 3.11`、`习 3.4`、`S13`。编号中的「例」指教材正文例题，「习」指章末习题，两者分开索引。

## 每日安排与计分

[15 天计划](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#plan/1)每天 3 小时必做，另有 1 小时选练。只剩一周可直接用[7 天冲刺](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#sprint)，两条路线共用课堂小测记录。

| 时间 | 当天先做什么 | 合上书时试一试 |
| --- | --- | --- |
| [第 1～3 天](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#plan/1) | 整机与性能、定点数、浮点分类和校验 | 由指令比例反推 CPI，给出机器码和截短后的真值 |
| [第 4～6 天](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#plan/4) | 补码减法、一位乘法和浮点加减 | 用两种方法判断溢出，保留附加位完成规格化和舍入 |
| [第 7～8 天](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#plan/7) | 存储、Cache、页表、操作码与寻址 | 画地址字段，区分两种未命中计时条件，填寻址表 |
| [第 9～10 天](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#plan/9) | 单总线、微程序基础、并行 | 画出每拍数据流，区分 addi 和 add 的写回寄存器 |
| [第 11～12 天](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#plan/11) | 总线、轮询与中断 | 算带宽和 CPU 占用率，按优先级写出屏蔽字并画轨迹 |
| [第 13～14 天](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#plan/13) | 每天一套期末模拟 | 建议用 120 分钟作答、60 分钟订正。考试时长以正式通知为准 |
| [第 15 天](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#plan/15) | 回做错题、默画三张图、考前十二问 | 离开提示，独立改正两套卷里重复丢分的步骤 |

**期末模拟**　每套 30 题，单选 10×2 分、判断 10×2 分、计算 6×5 分、应用 2×5 分、综合 2×10 分。题型和分值依据课堂说明。试题和分步评分均为自编练习。交卷后自动批改客观题，另外 60 分对照步骤自评。可中途离开再续做，也可单独重做其中一卷。

**其他练习**　44 道课堂小测和两套期末模拟单独计分。原有 312 道练习包括每讲的预测、随堂选择和手算填空共 120 道，基础卷 70 道，专项 73 道，教材考点变式 25 道，其他变式 24 道。基础卷、综合卷各有 70 道客观题，适合加练。[教材例题速查](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#examples)另列 46 道例题和 1 道读图题。

**从 12 月 21 日版升级**　原有讲次、题号、笔记和答题记录保留。15 天的任务顺序和内容变了，按新版计划重新打勾。迁移前可在学习记录里导出一份备份。

## 离线使用和数据

- **离线**　从 [Releases](https://github.com/Change3333/HUEL-Computer-Organization-Final-Review/releases/latest) 下载 `HUEL-CO-Review.html`，放在固定目录里，用 Edge、Chrome 等现代浏览器打开。手机文件预览器可能禁用脚本，建议直接访问[在线版](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/)。
- **备份**　在[学习记录](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#report)中导出 JSON。更换设备、改名或清理浏览器前先备份。导入会替换当前记录。在线与离线进度可用同一公开版本的备份手动迁移。
- **教材**　页码对应谭志虎《计算机组成原理（微课版）》第 2 版。可在页脚关联自己的 PDF。若书上第 1 页在文件第 14 页，在「资料与说明」填偏移量 13。仅在本次打开时有效。
- **隐私**　无需账户，无第三方统计脚本。应用不会上传所选 PDF、答题记录或个人笔记。在线访问由 GitHub Pages 提供静态网页。

## 本地构建

只想学习可直接打开 [在线版](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/) 或下载 HTML。修改项目时需 Python 3，数学与实验测试另用 Node.js，均只使用标准库。

```sh
git clone https://github.com/Change3333/HUEL-Computer-Organization-Final-Review.git
cd HUEL-Computer-Organization-Final-Review
python build.py
python build.py --check
node tests/mathcheck.cjs
node tests/review.cjs
```

构建生成的 `docs/index.html` 和 `dist/HUEL-CO-Review.html` 内容相同。GitHub Pages 使用 `main` 分支的 `/docs`。请在 [src](src) 内修改课程和界面，详见[贡献说明](CONTRIBUTING.md)。

## 参考与许可

知识点与章节定位参考谭志虎《计算机组成原理（微课版）》第 2 版。互动设计借鉴了[数据库课程学习项目](https://gitee.com/yaojianfeng/shujuku-2026)的随文实验与即时练习方式。仓库不收录教材原文件、课程课件、原始试卷、个人答题记录或参考项目源码。

程序和自编内容按 [MIT 许可](LICENSE) 开放。学校名称仅用于说明学习场景，项目由学生独立整理。
