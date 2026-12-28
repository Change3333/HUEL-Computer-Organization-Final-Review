# 维护章节课堂

## 内容与演示

- `src/lessons.json` 存放课堂范围内 44 个知识点的正文、通俗解释、讲解段落、教材位置和第二道练习。请先解释术语，再写清数值的来源、计算过程和检查方式。
- `src/data.json` 保留纸质例题的定位、第一道小测、模拟卷和历史记录映射。`build.py` 按稳定的知识点编号合并课文，对提交给浏览器的数据做裁剪和校验。旧项目中未列入构建的页面与实验文件仅供兼容回归参考。
- `src/scenes.js` 生成互动步骤。每步有标题、当前计算、说明和图形。调整参数时，图、文字、位宽和计算须对应。同一图上标清量纲、符号位、初始值与舍入规则。
- `src/reader.js` 负责目录、教材页、播放器、练习、搜索和记录。`src/reader.css` 与 `src/index.html` 提供样式和文档骨架。`src/core.js` 和 `src/records.js` 处理本地存储、备份及模拟卷。
- 题目、选项顺序和记录键相互关联。已有题号的正确选项若需调整，先迁移旧记录。仅查看解法不应记分。保留旧的 `#guide/3/mark35` 等链接。
- 书内页和 PDF 页须分别核验。不要上传 PDF、课件、原始录音、私人练习或个人备份。`src/editions.json` 仅记录可识别版本的文件长度、摘要和显示名。

## 提交前验证

```sh
python build.py
python build.py --check
node tests/chapters.cjs
node tests/mathcheck.cjs
node tests/review.cjs
git diff --check
```

`tests/chapters.cjs` 核验本版课文、演示和数值边界。后两个测试保留历史计算模型和答卷兼容检查。

浏览器回归测试另需本地安装 Playwright 及 Chromium，运行 `node tests/reader.cjs`。有 Microsoft Edge 时可设置环境变量 `EDGE_BROWSER=1` 使用它。测试只用新建的临时浏览器上下文，覆盖 320、390、810、1366 像素宽度，逐节检查目录、控制、练习和刷新后的记录。

人工复查手机目录键、浅色与深色阅读、习题答案、例题直达、键盘搜索以及备份导入。请同时提交源文件和重建的 `docs/index.html`，`dist/` 用于发行附件。
