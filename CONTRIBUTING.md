# 参与维护

## 发现问题

[提交 Issue](https://github.com/Change3333/HUEL-Computer-Organization-Final-Review/issues/new) 时，请写明题号或例号、所用条件和你认为正确的推导。界面问题可补充浏览器版本、屏幕宽度和最短复现步骤。截图前请遮挡姓名、学号、笔记等个人信息。不要上传进度备份、整份试卷、课件或教材文件。

例如，报告例 3.15 的结果时，注明阶码共 5 位、尾数共 7 位、各含两位符号，以及你从哪一步开始算出不同结果。便于区分位宽、舍入方法和程序实现的问题。

## 在哪里修改

| 文件 | 维护内容 |
| --- | --- |
| [src/data.json](src/data.json) | 章节、讲次、教材例题、练习、试卷选题、每日计划 |
| [src/index.html](src/index.html) 与 [src/styles.css](src/styles.css) | 页面模板、电脑和手机布局、深色主题 |
| [src/app.js](src/app.js) 与 [src/core.js](src/core.js) | 导航、搜索、进度、备份和本机教材关联 |
| [src/labs.js](src/labs.js)、[src/modes.js](src/modes.js)、[src/booklab.js](src/booklab.js) | 计算过程、互动实验和教材参数 |
| [src/review.js](src/review.js) | 课堂重点、寻址表、单总线路径、屏蔽字、模拟答题和分步给分 |
| [src/quiz.js](src/quiz.js) | 填空归一化、答案反馈和试卷计分 |
| [src/goals.js](src/goals.js) 与 [src/terms.js](src/terms.js) | 动手挑战与术语解释 |
| [tests/review.cjs](tests/review.cjs) | 课堂例题、六种中断顺序、模拟交卷、计分和旧记录兼容 |
| [build.py](build.py) 与 [tests/mathcheck.cjs](tests/mathcheck.cjs) | 数据校验、离线打包、公式和例题回归检查 |

### 修正练习

1. 在 `bank` 中按题号定位。检查 `stem`、`opts`、`a`、`why`，确保题干条件足以确定答案。判断题 A 表示对，B 表示错。
2. 保持已有题号与讲次 ID 稳定，防止旧进度指向别的题。遇到必须变更含义的情况，评估备份格式和本地存储版本是否需要同步迁移。
3. 单选题检查每个干扰项。计算题请用另一种方法复核，例如补码位运算后再用真值验算。位宽、符号、单位、取舍方式应写入题干。
4. 修改题量时同步检查 `build.py`、`src/app.js`、`src/quiz.js`、章节导航、题量说明与 README。只提交自己可以公开的内容。
5. 修改课堂卡时核对书上页码、图表与例题类别。把小节编号与章末题号分开检查。调整期末模拟时确认 10 道大题的每一步分值相加等于该题总分。改动评分规则或重排题目时先处理旧答卷兼容。

### 提交前检查

```sh
python build.py
python build.py --check
node tests/mathcheck.cjs
node tests/review.cjs
git diff --check
```

用浏览器打开 `docs/index.html`，试一遍修改涉及的讲次、对应实验、做错后重试、刷新后恢复。计算模型有变化时请补充边界值测试。检查手机窄屏和深色主题。源文件变更与重新生成的 `docs/index.html` 一并提交，`dist/` 留作本地发布产物。

请使用与你的代码和自编内容相容的 [MIT 许可](LICENSE)。
