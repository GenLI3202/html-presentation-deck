# html-presentation-deck

[English](README.md)

一个 Claude Code skill：把已有的研究成果（报告、交互网页、图表、数据）汇编成一场**可交互的 HTML 演讲**——只靠一个离线文件，投影屏全屏，笔记本上看演讲者视图。

![演讲各部分之间的形变与推入](docs/images/motion-morph-push.gif)

*本页的图都是用仓库自带的两套演示稿（起始模板和动效图库，内容都是占位的）录的，脚本见 [`docs/make-gifs.cjs`](docs/make-gifs.cjs)。*

**受够了 agent 做出来 AI 味十足、满屏要点、渐变乱用、字溢出边框的 PPT？**
**想在演讲里放一张能点的地图、一个能拖的仿真图，PPT 却根本不支持？**
**演讲前一晚还在 30 页里来回改一个词？**

这个 skill 像一位细心的分析师那样做演讲：只用**你自己的**素材，一页一个结论，克制统一的版式，每页都有来源和证据标签；每一步都先停下来问你，不瞎猜。你已有的交互网页直接嵌进幻灯片，现场就能点、能拖。演讲时像 PPT 一样，全部只靠**一个离线文件**。

> 素材进去，出来的是一场你敢站上台讲的演讲。

## 效果

### 你自己的交互网页，现场就在幻灯片上

复用你已有的页面：地图、仿真、带滑块的图表。它是**嵌入的，不是重做的**，演讲时保持可交互。下图里的滑块在嵌入页面里；在里面点击不会翻页。

![嵌入的交互图表：在幻灯片上拖动滑块](docs/images/embed-live.gif)

怎么做（详见 [`references/embeds.md`](references/embeds.md)）：

```json
"embeds": {
  "map":     { "url": "embed/map_en.html", "scale": 1.25, "css": ".hint,.caption{display:none!important} body{padding:0!important}" },
  "mapfull": { "url": "embed/map_en.html", "scale": 1.0 }
}
```

```html
<div class="body"><div class="frame" data-embed="map" data-title="无障碍名称"></div></div>
```

- **内联进单个文件**：页面、字体和 CDN 脚本都被内联，没有网络也能播放。
- **注入 CSS**：隐藏页面自己的标题和说明（幻灯片上已经有了）；`scale` 把为小屏设计的页面放大。
- **按键照常用**：页面里 ← → P R F 仍然有效，右键打开演讲稿菜单，左键单击从不翻页：页面保留自己的点击。
- **同一个页面用两次**：放在幻灯片上，也作为整页参考图（R）。
- **打印安全**：PDF 流程把每个嵌入页换成截取的图片，还可以为页面的其他状态加页。

### 按内容选择的动效

七种内容场景，各配一种合适的转场：问题列表与细节之间的形变、系列条目的推入、对图中某一部分的轻柔放大、进度条、淡入。打开 [`assets/gallery/preview.html`](assets/gallery/preview.html) 就能试。

![放大图中的一部分，再退回](docs/images/motion-zoom.gif)

### 三种外观：house、beamer、paper

默认的 house 外观适合报告和定位类演讲。带公式的科研演讲可以用两套 LaTeX 风格的主题，引擎和动效不变：**beamer**（经典 Beamer：顶部导航条、底部三段脚线、带标题条的块）和 **paper**（论文排版：Computer Modern 衬线字体、公式编号、结论写成定理）。两套都带逐行聚焦的公式行、符号表、三线表、提纲页和每一部分之前的过渡页。用 `--theme` 选择；打开 [`assets/gallery/themes/beamer.html`](assets/gallery/themes/beamer.html) 和 [`paper.html`](assets/gallery/themes/paper.html) 就能试（内容是虚构的）。

![beamer 主题下的九页样例](docs/images/theme-beamer.jpg)

![paper 主题下的九页样例](docs/images/theme-paper.jpg)

### 逐步展开

← → 先走下一个展开步骤，再走下一页。结论框作为最后一步单独出现。流程可以每按一次加一步，并带步数标记。

| 一页自己的步骤 | 五步流程 |
|---|---|
| ![一页上的展开](docs/images/builds.gif) | ![带步数标记的步骤](docs/images/motion-steps.gif) |

### 概览与快捷菜单

按 **O** 打开所有幻灯片的概览，点一下跳转。右键打开快捷菜单（上一页、概览、备注、演讲者、全屏）。**?** 列出所有快捷键。

![概览，然后右键菜单](docs/images/overview.gif)

### 备注、来源与参考图

**N** 在同一窗口里显示讲稿和来源；**R** 打开这一页的参考图，也就是不该塞进幻灯片本身的细节。每页都有证据标签（一手、学术、媒体声明、推断、待核实、内部）。

![备注和来源，然后一张参考图](docs/images/notes.gif)

### 像 PPT 一样演示：第二屏上的演讲者视图

投影屏按 **F** 全屏，再按 **P**，在自己的笔记本上打开演讲者窗口，就像 PowerPoint 或 Keynote 的演讲者视图。两个窗口同步翻页，在哪个窗口按 ← → 都行。

![演讲者窗口](docs/presenter.png)

- **讲稿：** 开场、要点（含点击提示）和收尾，大字显示（A− / A+ 调字号）；局限与来源折叠起来，供答问时用。
- **当前和下一步：** 当前页及其展开步骤（“第 2 / 4 步”），以及下一步或下一页的预览。
- **计时：** 本页对照时间预算，全场对照计划；接近超时变黄，超时变红。
- 离线文件和 claude.ai Artifact 都能用。浏览器拦截弹窗时，按 N 在同一窗口里看讲稿。

### 在页面里直接改字

按 **E** 进入编辑模式：点任意文字，直接在幻灯片上改。修改保存在浏览器里，可以合并回源文件（`apply_edits.py`）。在 30 页里改一个词，不再是一晚上的事。

![直接在页面里改幻灯片标题](docs/images/edit.gif)

### 还有

- 幻灯片上的备注框，用来记会议中现场写下的笔记；逐句聚焦、逐行走读和区域框，适合分段讲解的内容。
- 可选的语言切换（**L**），比如中英文，不会产生编辑冲突。
- 可选：claude.ai Artifact、PDF 讲义（把交互式幻灯片分镜成页面）、A4 讲稿。
- 可选：由 Codex 画的插图，用演讲稿自己的配色（图里没有文字，标注和聚光框叠在上面）。需要单独的 `codex-imagegen` skill 和已用 ChatGPT 账号登录的 [Codex CLI](https://github.com/openai/codex)；没有的话，agent 会写好提示词让你贴到 ChatGPT。见 [`references/illustrations.md`](references/illustrations.md)。

## 流程：每个节点都由你拍板

skill 会在素材、故事线、幻灯片文字（默认 ASD-STE100 英文）、动效、交付物、PDF 内容这几个节点停下来和你确认，不会擅自加页或加额外内容。详见 [`SKILL.md`](SKILL.md) 和 [`references/workflow.md`](references/workflow.md)。

## 安装：把下面这段话发给你的 agent

发给 Claude Code（或 Codex 等读 skill 的 agent）：

```text
请安装 skill：https://github.com/GenLI3202/html-presentation-deck 。把它 clone 到 ~/.claude/skills/html-presentation-deck（Codex 用户再链接到 ~/.agents/skills/html-presentation-deck），完成后提醒我重启会话。如果目录已存在，就在里面执行 git pull 更新。
```

或者自己装：

```bash
git clone https://github.com/GenLI3202/html-presentation-deck ~/.claude/skills/html-presentation-deck
```

重启会话后，说“用 html-presentation-deck 把 ./research 里的报告做成一个 20 分钟的演讲”，或输入 `/html-presentation-deck`。之后更新用 `git -C ~/.claude/skills/html-presentation-deck pull`。

**需要：** Python 3、Google Chrome，以及做检查和 PDF 用的 Node.js（需要时 skill 会在临时文件夹里安装 `puppeteer-core`）。第一次构建会下载一次字体。

## 试看

用浏览器打开 `assets/gallery/preview.html`，按 → 浏览七种场景与对应动效（内容是虚构的）。或者直接开一个自己的演讲稿：

```bash
python3 scripts/init_deck.py my-talk --title "我的演讲"    # 复制起始模板并构建一次
python3 scripts/init_deck.py my-talk --title "我的演讲" --lang zh --theme paper    # 用 paper 外观
```

## 目录

- `SKILL.md`：流程和各个节点。
- `references/`：流程、写作规则、演讲稿结构、嵌入、备注与参考图、动效、交付、语言、PDF 分镜、常见坑。
- `assets/template/`：引擎和起始幻灯片；`scripts/init_deck.py` 把它复制成新的演讲稿。
- `scripts/check_deck.cjs`：检查溢出、重叠、报错、联网，并生成总览图。
- `assets/gallery/`：动效图库演讲稿；`assets/gallery/themes/`：beamer 和 paper 主题下的样例页。
- `assets/themes/`：beamer、paper 两套主题、它们共用的科研组件和样例页；`scripts/set_theme.py` 把主题套到演讲稿上。
- `docs/make-gifs.cjs`：用真实的演讲稿录制上面的图（需要 `puppeteer-core`、Chrome 和 ffmpeg）。

## 许可

MIT，见 [LICENSE](LICENSE)。第三方文件保留各自的许可：KaTeX（[`assets/template/src/katex/LICENSE`](assets/template/src/katex/LICENSE)），以及演讲稿用到的字体（IBM Plex Sans、IBM Plex Mono、Barlow Condensed，SIL 开放字体许可）。
