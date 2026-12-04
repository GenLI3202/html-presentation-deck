# html-presentation-deck

[简体中文](README.zh-CN.md)

A Claude Code skill that turns research material you already have (reports, interactive HTML pages, charts, data) into a talk delivered as an **interactive HTML presentation**: one offline file, full screen on the projector, presenter view on your laptop.

![Morph and push between the parts of a talk](docs/images/motion-morph-push.gif)

*Pictures on this page are recorded from the repository's own decks (the starter template and the motion gallery, both with placeholder content) by [`docs/make-gifs.cjs`](docs/make-gifs.cjs).*

**Tired of agent-made slides that scream "AI": bullet soup, random gradients, text spilling off the edge?**
**Want a live map, a simulator or a draggable chart in your talk, and PowerPoint just says no?**
**Spent the night before the talk fixing one word in 30 slides?**

This skill builds the deck the way a careful analyst would: from **your** material, one finding per slide, a quiet house style, sources and evidence tags on every page. It stops and asks you at each step instead of guessing. Your existing interactive HTML pages go straight onto the slides, live. And you present it like PowerPoint, from **one offline file**.

> Real material in. A talk you are not embarrassed to give out.

## See it work

### Your interactive pages, live on the slide

Reuse the page you already have: a map, a simulator, a chart with a slider. It is **embedded, not rebuilt**, and it stays live in the talk. Here the slider is inside the embedded page; the slide does not turn when you click in it.

![An embedded interactive chart: moving its slider on the slide](docs/images/embed-live.gif)

How it works (details in [`references/embeds.md`](references/embeds.md)):

```json
"embeds": {
  "map":     { "url": "embed/map_en.html", "scale": 1.25, "css": ".hint,.caption{display:none!important} body{padding:0!important}" },
  "mapfull": { "url": "embed/map_en.html", "scale": 1.0 }
}
```

```html
<div class="body"><div class="frame" data-embed="map" data-title="Accessible name"></div></div>
```

- **Inlined into the single file**: the page, its fonts and its CDN scripts are inlined, so it plays with no network.
- **Injected CSS** hides the page's own title and captions that the slide already has; `scale` enlarges a page designed for a smaller screen.
- **Keys keep working** inside the page (← → P R F), the right-click opens the deck menu, and a left click never turns the slide: the page keeps its own clicks.
- **The same page serves twice**: on the slide, and as a full-size reference figure (R).
- **Print-safe**: the PDF pipeline replaces each embed with a captured image and can add pages for other states of the page.

### Motion that matches the content

Seven content situations, each with the transition that fits it: morph between a question list and its detail, push for the next item of a series, a gentle zoom into a part of a picture, a progress strip, fade. Open [`assets/gallery/preview.html`](assets/gallery/preview.html) to try them.

![Zoom into a part of a picture and back](docs/images/motion-zoom.gif)

### Three looks: house, beamer, paper

The house look suits reports and positioning talks. For research talks with formulas there are two LaTeX-style themes with the same engine and motion: **beamer** (classic Beamer: navigation bar, footline, blocks with title bars) and **paper** (set like a journal paper: Computer Modern Roman, equation numbers, the key point as a theorem). Both add formula rows with a line walk, notation groups, booktabs tables, an outline and a section page before each part. Choose with `--theme`; open [`assets/gallery/themes/beamer.html`](assets/gallery/themes/beamer.html) and [`paper.html`](assets/gallery/themes/paper.html) to try them (fake content).

![The nine sample slides in the beamer theme](docs/images/theme-beamer.jpg)

![The nine sample slides in the paper theme](docs/images/theme-paper.jpg)

### Builds: one step at a time

← → moves the next build step first, then the next slide. The conclusion callout comes in as its own last step. A process can add one step per press, with a step counter.

| A slide's own steps | A five-step process |
|---|---|
| ![Builds on a slide](docs/images/builds.gif) | ![Steps with a step counter](docs/images/motion-steps.gif) |

### Overview and a quick menu

**O** opens the overview of all slides, click to jump. Right-click opens a quick menu (previous, overview, notes, presenter, full screen). **?** lists every shortcut.

![Overview, then the right-click menu](docs/images/overview.gif)

### Notes, sources and reference figures

**N** shows the speaker notes and the sources in the same window; **R** opens the slide's reference figures, the depth that does not belong on the slide itself. Evidence tags (primary, academic, media claim, inference, to verify, internal) sit on every page.

![Notes and sources, then a reference figure](docs/images/notes.gif)

### Present like PowerPoint: a presenter view on a second screen

Press **F** for full screen on the projector, then **P** to open the presenter window on your laptop, like the presenter view in PowerPoint or Keynote. The two windows stay in sync, and ← → in either window drives the deck.

![Presenter window](docs/presenter.png)

- **Notes:** Say, Points (with click cues) and End with, in large type (A− / A+); limits and sources folded, for questions.
- **Now and next:** the current slide with its build step ("build 2 of 4") and a preview of the next step or slide.
- **Timers:** this slide against its time budget, and the whole talk against the plan; amber near the limit, red over it.
- Works from the offline file and on a claude.ai Artifact. If the browser blocks pop-ups, N shows the notes in the same window.

### Edit the wording in the page

**E** turns on edit mode: click any text and type, right on the slide. The edits are kept in the browser and can be merged back into the sources (`apply_edits.py`), so fixing one word in 30 slides is no longer a night's work.

![Editing a slide title in the page](docs/images/edit.gif)

### And also

- Note boxes on a slide for notes typed during the meeting; sentence focus, line walk and region frame for content explained part by part.
- Optional language switch (**L**), for example English and Chinese, without edit conflicts.
- Optional: a claude.ai Artifact, a PDF handout (interactive slides storyboarded into pages), an A4 speaker script.
- Optional: illustrations drawn by Codex in the deck's own colours (no text in the picture; labels and spotlights are added on top). It needs the separate `codex-imagegen` skill and the [Codex CLI](https://github.com/openai/codex) signed in with a ChatGPT plan; without it, the agent writes the prompt for you to paste into ChatGPT. See [`references/illustrations.md`](references/illustrations.md).

## The workflow: you decide at each gate

The skill works with you at fixed gates: materials, storyline, slide text (ASD-STE100 English by default), motion, deliverables and PDF contents. It does not add pages or extras without asking. Details in [`SKILL.md`](SKILL.md) and [`references/workflow.md`](references/workflow.md).

## Install: send this to your agent

Paste this message to Claude Code (or Codex, or any agent that reads skills):

```text
Install the skill from https://github.com/GenLI3202/html-presentation-deck : clone it into ~/.claude/skills/html-presentation-deck (for Codex also link it into ~/.agents/skills/html-presentation-deck), then tell me to restart the session. If the folder exists, run git pull in it instead.
```

Or install it yourself:

```bash
git clone https://github.com/GenLI3202/html-presentation-deck ~/.claude/skills/html-presentation-deck
```

Restart the session. Then ask, for example: "Use html-presentation-deck to make a 20-minute talk from the reports in ./research", or type `/html-presentation-deck`. Update later with `git -C ~/.claude/skills/html-presentation-deck pull`.

**Needs:** Python 3, Google Chrome, and Node.js for the checks and the PDF (the skill installs `puppeteer-core` in a scratch folder when it needs it). The first build downloads the fonts once.

## Try it

Open `assets/gallery/preview.html` in a browser and press →: seven content situations, each with the transition that fits it (fake content). Or start a deck of your own:

```bash
python3 scripts/init_deck.py my-talk --title "My talk"    # copies the starter and builds it once
python3 scripts/init_deck.py my-talk --title "My talk" --theme paper    # the same in the paper look
```

## Layout

- `SKILL.md`: the workflow and the gates.
- `references/`: workflow, writing rules, deck anatomy, embeds, notes and figures, motion, delivery, languages, PDF storyboard, pitfalls.
- `assets/template/`: the engine and starter slides; `scripts/init_deck.py` copies it into a new deck.
- `scripts/check_deck.cjs`: overflow, overlap, errors, network and contact-sheet check.
- `assets/gallery/`: the motion gallery deck; `assets/gallery/themes/`: the sample slides in the beamer and paper themes.
- `assets/themes/`: the beamer and paper themes, their shared research components and the sample slides; `scripts/set_theme.py` applies one to a deck.
- `docs/make-gifs.cjs`: records the pictures above from the real decks (needs `puppeteer-core`, Chrome and ffmpeg).

## License

MIT, see [LICENSE](LICENSE). Third-party files keep their own licences: KaTeX ([`assets/template/src/katex/LICENSE`](assets/template/src/katex/LICENSE)), and the fonts the decks use (IBM Plex Sans, IBM Plex Mono and Barlow Condensed, under the SIL Open Font License).
