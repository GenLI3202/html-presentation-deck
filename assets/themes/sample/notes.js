/* Notes and sources, one entry per slide in slide order. Mark each entry with a comment of the form  N · Title  (build.py counts them).
   Writing rules: ASD-STE100. Short sentences (max 20 words). Active voice. One idea per sentence. Plain text only.
   Entry: say = opening line, cue = points and click cues, land = closing line, limits = [tag, text],
          src = keys of T, figs = keys of F.
   Click cues: start the first cue with "Clicks: …" on a slide with builds, zoom details or a tour.
   Figure kinds: tpl (hidden <template id>, made by figs_gen.py), clone (copy of a figure on the slide),
                 embed (full-size interactive page; the key must be in deck.config.json "embeds"). */
(function () {
  "use strict";

  /* Evidence tags: same codes as the .ev chips in the slide footers. n = internal document. */
  const TAG = { p: "Primary", a: "Academic", m: "Media / claim", i: "Inference", v: "To verify", n: "Internal" };

  /* Sources: key -> [tag, title, publisher and date, url]. No url = no public link. */
  const T = {
    sample: ["i", "Sample talk with fake content", "Theme sample of the html-presentation-deck skill"]
  };

  /* Reference figures: none in the sample. */
  const F = {};

  const N = [
    /* 1 · Title */
    { say: "This is a sample talk with fake content. It shows each part of the theme.", cue: [], land: "", limits: [["i", "Sample content: the numbers are not from a real study."]], src: ["sample"], figs: [] },
    /* 2 · Outline */
    { say: "Four parts. Each part has one claim.", cue: ["Clicks: the main line comes in last."], land: "Keep the main line in mind.", limits: [["i", "Sample content: the numbers are not from a real study."]], src: ["sample"], figs: [] },
    /* 3 · Part II · The model */
    { say: "We now go to the model.", cue: ["The section page shows the parts that are done, the part that starts and the parts that come."], land: "", limits: [["i", "Sample content: the numbers are not from a real study."]], src: ["sample"], figs: [] },
    /* 4 · Notation */
    { say: "Three kinds of symbols.", cue: ["Blue boxes are inputs. Red boxes are decisions. Grey boxes are derived quantities."], land: "", limits: [["i", "Sample content: the numbers are not from a real study."]], src: ["sample"], figs: [] },
    /* 5 · Constraints */
    { say: "Four constraints, one row at a time.", cue: ["Clicks: rows C1 to C4 come in one by one, then the key point."], land: "Only C2 connects the hours.", limits: [["i", "Sample content: the numbers are not from a real study."]], src: ["sample"], figs: [] },
    /* 6 · Objective */
    { say: "The cost of one day, with a penalty for missing heat.", cue: ["The strip at the bottom gives the size of the problem."], land: "", limits: [["i", "Sample content: the numbers are not from a real study."]], src: ["sample"], figs: [] },
    /* 7 · One day in detail */
    { say: "One winter day, panel by panel.", cue: ["Clicks: price, power, store. Then the key point."], land: "Most of the power moves to the night.", limits: [["i", "Sample content: the numbers are not from a real study."]], src: ["sample"], figs: [] },
    /* 8 · Cost of three methods */
    { say: "Three methods on the same week.", cue: ["Clicks: the key point comes in last."], land: "", limits: [["i", "Sample content: the numbers are not from a real study."]], src: ["sample"], figs: [] },
    /* 9 · Next steps */
    { say: "Three findings and the decisions.", cue: ["Clicks: one card at a time, then the next step."], land: "Ask for the forecast data.", limits: [["i", "Sample content: the numbers are not from a real study."]], src: ["sample"], figs: [] }
  ];

  /* Resolve keys once, so the deck code reads plain objects. An unknown key is an error. */
  const out = N.map(function (n) {
    return {
      say: n.say, cue: n.cue || [], land: n.land || "", limits: n.limits || [],
      src: (n.src || []).map(function (k) { const s = T[k]; if (!s) throw new Error("Unknown source " + k); return { tag: s[0], title: s[1], meta: s[2], url: s[3] || "" }; }),
      figs: (n.figs || []).map(function (k) { const f = F[k]; if (!f) throw new Error("Unknown figure " + k); return Object.assign({ key: k }, f); })
    };
  });

  /* Other languages (src/notes_<lang>.js sets window.NOTES_TR[lang]): same slide order; say, cue, land, the limit
     texts, tag names and figure names. Sources keep their original titles. A missing field falls back to the source.
     Every language gets its own arrays, so an edit in one language cannot change another. */
  const langs = {};
  const tr = window.NOTES_TR || {};
  Object.keys(tr).forEach(function (lang) {
    const Z = tr[lang] || {};
    langs[lang] = {
      tags: Object.assign({}, TAG, Z.tags || {}),
      slides: out.map(function (o, i) {
        const z = (Z.slides || [])[i] || {};
        return Object.assign({}, o, {
          say: z.say != null ? z.say : o.say,
          cue: o.cue.map(function (c, k) { return (z.cue || [])[k] != null ? z.cue[k] : c; }),
          land: z.land != null ? z.land : o.land,
          limits: o.limits.map(function (l, k) { return [l[0], (z.limits || [])[k] != null ? z.limits[k] : l[1]]; }),
          figs: o.figs.map(function (f) { const t = (Z.figs || {})[f.key]; return t ? Object.assign({}, f, { n: t[0], d: t[1] }) : f; })
        });
      })
    };
  });
  const SRC = (window.I18N_DATA && window.I18N_DATA.source) || "en";
  langs[SRC] = { slides: out, tags: TAG };
  window.NOTES = { slides: out, tags: TAG, langs: langs };
})();
