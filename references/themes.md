# Themes: house, beamer, paper

A theme changes the look of a deck. It does not change the markup, the engine or the motion. Three themes exist:

| Theme | Look | Use it for |
|---|---|---|
| `house` (default) | IBM Plex, cards, chips, Barlow numbers, the take on light red | insight reports, positioning talks, talks to managers |
| `beamer` | classic LaTeX Beamer: Computer Modern Sans, structure blue, a navigation bar on top, a three-part footline, blocks with a title bar, the take as an alert block | research talks to people who know Beamer; group meetings |
| `paper` | a journal paper: Computer Modern Roman for text and formulas, a running head, equation numbers, the take as a theorem, booktabs tables, a book-style table of contents | research talks with much mathematics; conference talks |

Ask the user at the storyline gate. Show `assets/gallery/themes/beamer.html` and `assets/gallery/themes/paper.html`:
the same nine sample slides in each theme, with every component and the three motions (line walk, region frame,
section page). The house look is the motion gallery `assets/gallery/preview.html`.

## Set a theme

```bash
python3 $SK/scripts/init_deck.py <deck> --title "…" --theme paper     # a new deck
python3 $SK/scripts/set_theme.py <deck> beamer                         # an existing deck; then rebuild
python3 <deck>/src/build.py
```

`set_theme.py` writes `src/css/theme.css` (the research components of `assets/themes/research.css`, then the theme
rules of `assets/themes/<name>/theme.css`), puts the theme's `fonts` and `tokens` into `deck.config.json` and records
`"theme"`. `house` removes `theme.css` and the theme's tokens. `build.py` loads `theme.css` after `motion.css` and
before `custom.css`, so deck-specific rules in `custom.css` win. Never edit `theme.css`: the next call writes it again.
To change a colour, change the token in `deck.config.json` after you set the theme.

Theme tokens: `--paper --ink --ink2 --ink3 --rule --tint --tint2 --accent --accent-soft --amber --amber-soft --ok
--d1…--d4 --sans --mono --num`. Beamer also has the footline strings `--foot-l` (author · group), `--foot-c` (short
title; the deck title at first) and `--foot-r` (date). Write them as CSS strings: `"\"Author · Group\""`.

Fonts: both themes set their text in a KaTeX font (`KaTeX_SansSerif`, `KaTeX_Main`). `build.py` then inlines the
KaTeX CSS with its fonts (about 265 KB) also when no slide has a formula. Computer Modern Sans has one weight only:
headings in beamer are regular, and bold text is synthesised. For `--lang zh`, `set_theme.py` adds Chinese fallback
fonts and Chinese words for the labels that the theme writes itself (tokens `--t-abstract`, `--t-finding`,
`--t-insight`, `--t-decision`).

## What a theme restyles

Both themes restyle the house components (title slide, kick, story tracker, title, sub, blocks and columns, take,
`.take.tr`, footer sources and evidence tags, conclusion cards, insight box, figure captions, text panels, spotlight
and region frames, build dots, page number) and add the research components below. Components that only the house
look has (agenda, break cards, timeline, KPI tiles) keep their shapes but take the theme's fonts and colours: in a
themed deck use the Outline instead of the agenda.

## Research components (beamer and paper)

The full markup is in `assets/themes/sample/slides.html`. Copy from it.

**Formula rows** (`.mx`): one grid for the slide, tag and formula left, the reading right, a rule between rows.

```html
<div class="mx" style="--mxs:30px">
  <div class="mx-row" data-spot="1">
    <div class="mx-f"><span class="mx-tag"><b>C1</b>power limit</span><span class="tx d" data-tex="0\le\cx{power}{p_t}\le\cb{limit}{\overline P}">…</span><!--/tx--></div>
    <div class="mx-x">The heat pump runs between zero and its limit.<small>An optional second line.</small></div>
  </div>
</div>
```

- `\cx{label}{math}` (decision variable, red box), `\cb` (given input, blue), `\cg` (derived quantity, grey) are
  macros in `figs_gen.py`. Put the legend `.lg` in the footer: `<div class="lg" style="margin-left:auto"><span><i class="p"></i>given input</span>…`.
- `--mxs` sets the formula size (default 34 px). Lower it until the longest formula stays left of the reading column;
  `check_deck.cjs` reports an overlap. Keep the labels under the boxes short (about 14 characters).
- Paper numbers each row (n) at the right of the formula column; the count starts again on each slide.
- `.mxwrap` holds `.mx` and a strip of short facts `.mx-foot` (one `div` per fact, `b` first as its label).
- Line walk: `data-spot="n"` on each `.mx-row` (or on its two cells). Step n lights row n and dims the others;
  give the take (or the `.mx-foot`) the next step, so the complete slide shows nothing dimmed.

**Notation groups** (`.nt` > `.nt-g`, classes `p` given inputs, `v` decision variables, `d` derived): `h3` with
`small`, then a `dl` of symbol and meaning. Set the columns on `.nt` (`grid-template-columns`).

**Tables** (`table.pt`, small `.s`, wide `.w` with column groups `.gs`): `td.k` row label, `td.n` number,
`.hot` highlighted cell, `.mut` muted. Status chips: `.st.pub` pass, `.st.prx` near a limit, `.st.inf` inferred,
`.st.asm` assumed.

**Figures**: `.fig` with an `img` and a `.figcap`; `.fig.box` adds a frame. Diagrams: `svg.dg` with the classes of
research.css (`.b` box, `.b.our`, `.w` wire, `text.h` heading). Lists: `ul.u-list`. A part that is not ready: `.pend`
with a `b` label.

**Region frames on a figure**: `.fig > .figspot` holds the `img` or an inline `svg` and one `<i class="fs" data-at="n">`
per region (`left`, `top`, `width`, `height` in % of the figure). In a theme the figure keeps its own size, so the
frames stay on their regions; give the figure column a fixed width that fits the slide height. Text panels
`.bubs > .bub[data-at]` beside it follow the frames; `data-at="0"` is the hint before the first step.

## Outline and section pages

The outline replaces the agenda (slide 2). A section page comes before each part: it lists all parts, greys the parts
already given, lights the part that starts with its sections and minutes, and shows the parts to come as plain rows.

```html
<section class="slide outline" data-title="Outline" …>
  <div class="kick">Opening</div><h2 class="ttl">Outline</h2>
  <div class="body with-take"><ol class="toc full">
    <li><b>I</b><span class="toc-t">The question</span><em>5 min</em><p class="toc-c">Claim of the part.</p><ul><li>Section</li>…</ul></li>
    …
  </ol></div>
  <div class="take" data-b="1" data-fx="fade">…</div>
</section>

<section class="slide sec" data-title="Part II · The model" data-act="II · The model" data-time="0.3" data-enter="fade">
  <div class="sec-hd"><div class="sec-no">Part II of IV</div><h2 class="sec-t">The model</h2><p class="sec-q">One line on the part.</p></div>
  <ol class="toc">
    <li class="done"><b>I</b><span class="toc-t">The question</span><em>5 min</em></li>
    <li class="now"><b>II</b><span class="toc-t">The model</span><em>8 min</em><ul><li>Notation</li><li>Constraints</li></ul></li>
    <li><b>III</b><span class="toc-t">Results</span><em>6 min</em></li>
  </ol>
</section>
```

A section page has no title, footer or builds. The theme animates its entry in less than 0.6 s (no motion with
reduced-motion settings and in print). Beamer shows the outline as a 2 × 2 grid of blocks (best with four parts);
paper shows a book table of contents with dotted leaders. The house look has no styles for `.toc` and `.sec`.

## Figures for a themed deck

Draw result figures on white. For paper, use a serif font in the figures (Times or Computer Modern), so that they
match the text; for beamer a sans-serif font. Use the theme colours for the series that the talk is about.

## Maintain the gallery

After a change to `research.css`, a theme or the sample, build the sample in each theme and copy its `preview.html`:

```bash
python3 $SK/scripts/init_deck.py /tmp/ts-paper --title "Can a hot-water store move the load of a heat pump?" --theme paper
cp $SK/assets/themes/sample/slides.html $SK/assets/themes/sample/notes.js /tmp/ts-paper/src/
python3 /tmp/ts-paper/src/tex_fill.py && python3 /tmp/ts-paper/src/build.py
node $SK/scripts/check_deck.cjs /tmp/ts-paper /tmp/ts-paper/shots     # must report no issues
cp /tmp/ts-paper/preview.html $SK/assets/gallery/themes/paper.html
```
