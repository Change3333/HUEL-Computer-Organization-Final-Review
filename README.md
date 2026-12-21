# 河南财经政法大学《计算机组成原理》期末复习

**[在线打开互动课堂](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/)**　·　**[下载离线版 HTML](https://github.com/Change3333/HUEL-Computer-Organization-Final-Review/releases/latest/download/HUEL-CO-Review.html)**　·　[15 天复习计划](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#plan/1)　·　[教材例题速查](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#examples)

学生自编的非官方复习工具。9 章 40 讲，含 **40 个互动实验、312 道练习和两套 100 分自测卷**。电脑和手机都能用。无需登录，答题记录和笔记保存在当前浏览器。

<p>
  <a href="https://change3333.github.io/HUEL-Computer-Organization-Final-Review/"><img src="docs/images/desktop.png" alt="电脑端首页，8 位寄存器将同一串数字分别解释为 243 和负 13" width="75%"></a>
  <a href="https://change3333.github.io/HUEL-Computer-Organization-Final-Review/"><img src="docs/images/mobile.png" alt="手机端首页，下方可切换课程、计划、实验室、练习和学习记录" width="23%"></a>
</p>

## 复习范围 · 12 月 21 日修订

[打开九章范围表](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#focus) 查看每章保留内容、跳过的小节和对应例题。范围按本课程的“不讲内容”整理。选入课堂的知识点用于复习，考试题型、分值和具体考点以任课教师的通知为准。

| 章 | 不讲的正文 | 本轮复习方法 |
| --- | --- | --- |
| 1 | 未列出排除项 | 认识部件，做例 1.1～1.3 |
| 2 | 2.2.4、2.3、2.4.4 | 先学整数编码和浮点数，再看类型转换、奇偶校验和海明码 |
| 3 | 第 63 页第 4 项、3.3.5、3.4 | 从半加器、全加器练到加减与一位乘法，浮点优先加减 |
| 4 | 4.2.4 | **4.2 其余部分只看基础概念，不练大题**。4.3～4.6 的存储扩展、交叉、Cache 与虚存另练 |
| 5 | 5.7、5.8 | 读 5.1～5.6，跟算例 5.1～5.4 |
| 6 | 6.3.3、6.4、6.5、6.6.3、6.6.4、6.7 | 看 6.1、6.2、6.3.1～6.3.2、6.6.1～6.6.2。先读表 6.3、6.4，再做例 6.1 |
| 7 | 7.1 以外所有小节 | 只读 7.1，画图 7.4 |
| 8 | 8.3、8.4 | 只学 8.1～8.2，例 8.1～8.4 都在这两节内 |
| 9 | 从 9.5.2 开始，含该节 | 做例 9.1～9.3。读完例 9.3 的图解，在 9.5.2 标题前停下 |

正文、例题和章末习题分别编号。例如第 3 章正文 3.4 是定点除法，习 3.4 仍是复习范围内的补码加法。第 63 页第 4 项的教材标题为“先行进位加法器”。

**旧进度**　保留的题目沿用原编号。替换题另编新号。题目已变的基础卷、综合卷和第 4、5、6、9 章自测重新计分。建议在更新前先从“学习记录”导出备份，单独保留旧卷记录。

## 第一次用，先花 20 分钟

1. 打开[首页](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/)。最左边的开关从 1 改成 0 前，先猜一下哪一个十进制读数会变大。再算一遍为什么两个读数都变成 115。
2. 看[从十进制到一排开关](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#lesson/bits)，把 13 写成 8 位二进制。再在纸上写出 −13 的原码、反码、补码和偏置为 128 的移码，到[四种编码实验](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#lab/codes)核对。
3. 在[例 2.4](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#examples/2/m2-4)试试从补码反推真值。点「先看提示」只看第一步，算完再点「核对解法」。想换一道同类题，点「动手验证」改参数。
4. 已经学过一遍的同学可以先做[九章热身](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#bank/quick)。答错的题会进入[错题本](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#bank/wrong)。自己标记的难题在[再练清单](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#examples/repeat)。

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

## 按 15 天安排复习

每天约 3 小时，另有 1 小时可选加练。时间表里的题号和实验可以直接点击。

| 天数 | 任务 | 合书时能做到 |
| --- | --- | --- |
| [第 1～2 天](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#plan/1) | 进制、四种编码、浮点数 | 能双向转换整数和单精度机器码 |
| [第 3～5 天](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#plan/3) | 整数加减、移位、乘法、浮点加减 | 能判溢出、写乘法表并解释对阶与规格化 |
| [第 6～7 天](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#plan/6) | 存储层次、整机性能和指令格式 | 会拆 Cache 地址、计算 CPI 和分配扩展操作码 |
| [第 8～10 天](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#plan/8) | 寻址、单总线、微程序基础与流水线 | 画取指和读写过程，辨认控存，从时空图读完成时刻 |
| [第 11～12 天](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#plan/11) | 总线与 I/O | 能区分峰值和有效带宽，写出中断服务与返回顺序 |
| [第 13 天](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#plan/13) | [基础卷](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#test/mid)与手算 A | 找出编码、运算、存储方法中的薄弱点 |
| [第 14 天](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#plan/14) | [综合卷](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#test/mix)与手算 B | 跨九章独立答题，再查错误原因 |
| [第 15 天](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#plan/15) | 考前 12 问、错题、例题回做 | 在没有提示的情况下讲清最常错的步骤 |

### 题量和计分

312 道练习包括每讲的预测、随堂选择和手算填空共 120 道，基础卷 70 道，专项练习 73 道，教材考点变式 25 道，其他变式 24 道。综合卷与基础卷的题号互不重复，综合卷、短练和章节自测复用题库内容。两套卷各含 30 道单选、40 道判断，每题分别计 2 分、1 分。

[教材例题速查](https://change3333.github.io/HUEL-Computer-Organization-Final-Review/#examples)另列 46 道例题和 1 道读图题，支持带入题目条件做实验。例题自评、动手挑战、纸笔卷均不计入 312 道练习的统计。学习建议与自测成绩仅供复习，具体考试范围以任课教师通知为准。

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
```

构建生成的 `docs/index.html` 和 `dist/HUEL-CO-Review.html` 内容相同。GitHub Pages 使用 `main` 分支的 `/docs`。请在 [src](src) 内修改课程和界面，详见[贡献说明](CONTRIBUTING.md)。

## 参考与许可

知识点与章节定位参考谭志虎《计算机组成原理（微课版）》第 2 版。互动设计借鉴了[数据库课程学习项目](https://gitee.com/yaojianfeng/shujuku-2026)的随文实验与即时练习方式。仓库不收录教材原文件、课程课件、原始试卷、个人答题记录或参考项目源码。

程序和自编内容按 [MIT 许可](LICENSE) 开放。学校名称仅用于说明学习场景，项目由学生独立整理。
