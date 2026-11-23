/* Records the README's GIFs from real decks: the starter template (built fresh with init_deck.py) and the motion
   gallery (assets/gallery/preview.html). A headless Chrome plays each deck, a loop takes screenshots while keys
   are pressed, and ffmpeg turns the frames into GIFs.

   Run:  NODE_PATH=<dir with puppeteer-core> node docs/make-gifs.cjs
   Needs puppeteer-core (npm i --prefix <scratch> puppeteer-core@23.11.1), Google Chrome, ffmpeg and python3.
   The first build of the starter deck downloads the fonts once. */
const puppeteer = require("puppeteer-core");
const fs = require("fs"), path = require("path"), cp = require("child_process"), os = require("os");
const SKILL = path.resolve(__dirname, "..");
const OUT = path.join(__dirname, "images");
const TMP = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), "deck-gifs-"));
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const sleep = ms => new Promise(r => setTimeout(r, ms));
const W = 1280, H = 720;
const ONLY = (process.env.ONLY || "").split(",").filter(Boolean);   // ONLY=embed-live,edit records just those
const want = name => ONLY.length === 0 || ONLY.includes(name);

async function open(browser, file) {
  const p = await browser.newPage();
  await p.setViewport({ width: W, height: H });
  p.on("pageerror", e => console.log("pageerror:", e.message));
  await p.goto("file://" + file);
  await sleep(1500);
  return p;
}
const title = p => p.evaluate(() => (document.querySelector(".slide.on") || {}).dataset.title || "");
async function press(p, key, wait = 900) { await p.keyboard.press(key); await sleep(wait); }
/** Press → until the shown slide's title contains `part`. */
async function goTo(p, part, max = 60) {
  for (let i = 0; i < max && !(await title(p)).includes(part); i++) await press(p, "ArrowRight", 250);
  await sleep(1200);
}

/** Take screenshots while `act` runs, then make <name>.gif. `width` is the GIF's width in pixels. */
async function record(p, name, act, { width = 800, fps = 8, tail = 600 } = {}) {
  const dir = path.join(TMP, name); fs.mkdirSync(dir, { recursive: true });
  let on = true, n = 0;
  const t0 = Date.now();
  const loop = (async () => {
    while (on) {
      const t = Date.now();
      fs.writeFileSync(path.join(dir, String(n++).padStart(4, "0") + ".jpg"), await p.screenshot({ type: "jpeg", quality: 72 }));
      const left = 1000 / fps - (Date.now() - t);
      if (left > 0) await sleep(left);
    }
  })();
  await act();
  await sleep(tail);
  on = false; await loop;
  const real = n / ((Date.now() - t0) / 1000);
  cp.execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-framerate", real.toFixed(2), "-i", path.join(dir, "%04d.jpg"),
    "-vf", `scale=${width}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle`,
    "-loop", "0", path.join(OUT, name + ".gif")]);
  console.log(name, n, "frames", real.toFixed(1), "fps");
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  // The starter deck, built fresh.
  const deck = path.join(TMP, "deck");
  cp.execFileSync("python3", [path.join(SKILL, "scripts", "init_deck.py"), deck, "--title", "Sample talk"], { stdio: "ignore" });
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--no-sandbox", "--user-data-dir=" + path.join(TMP, "prof")] });

  // 1. An existing interactive page, embedded live: move the slider inside the slide; the chart answers at once.
  let p;
  if (want("embed-live")) {
    p = await open(browser, path.join(deck, "preview.html"));
    await goTo(p, "embedded");
    await sleep(1500);
    const frame = p.frames().find(f => f !== p.mainFrame());
    const setK = v => frame.evaluate(v => { const k = document.getElementById("k"); k.value = v; k.dispatchEvent(new Event("input", { bubbles: true })); }, v);
    await record(p, "embed-live", async () => {
      await sleep(700);
      for (let v = 40; v <= 95; v += 5) { await setK(v); await sleep(110); }
      await sleep(900);
      for (let v = 95; v >= 5; v -= 6) { await setK(v); await sleep(110); }
      await sleep(900);
      for (let v = 5; v <= 40; v += 7) { await setK(v); await sleep(110); }
      await sleep(500);
    }, { fps: 10 });
    await p.close();
  }

  // 2. Builds: the slide's own steps, one → at a time.
  if (want("builds")) {
  p = await open(browser, path.join(deck, "preview.html"));
  await goTo(p, "step by step");
  await record(p, "builds", async () => {
    for (let i = 0; i < 4; i++) await press(p, "ArrowRight", 1100);
  }, { fps: 8 });
  await p.close();
  }

  // 3. Overview and the quick menu.
  if (want("overview")) {
  p = await open(browser, path.join(deck, "preview.html"));
  await goTo(p, "Blocks");
  await record(p, "overview", async () => {
    await press(p, "o", 1400);
    await press(p, "Escape", 900);
    await p.mouse.click(W / 2, H / 2, { button: "right" });
    await sleep(1300);
    await press(p, "Escape", 600);
  }, { fps: 8 });
  await p.close();
  }

  // 4. Notes and sources in the same window, reference figures.
  if (want("notes")) {
  p = await open(browser, path.join(deck, "preview.html"));
  await goTo(p, "embedded");
  await record(p, "notes", async () => {
    await press(p, "n", 1800);
    await press(p, "Escape", 900);
    await press(p, "r", 1800);
    await press(p, "Escape", 600);
  }, { fps: 8 });
  await p.close();
  }

  // 4b. Edit the wording in the page.
  if (want("edit")) {
    p = await open(browser, path.join(deck, "preview.html"));
    await goTo(p, "One argument");
    await record(p, "edit", async () => {
      await press(p, "e", 1200);
      await p.click(".slide.on h2, .slide.on .title, .slide.on h1");
      await sleep(400);
      await p.keyboard.press("End");
      await p.keyboard.type(" (and edit it right here)", { delay: 70 });
      await sleep(1000);
    }, { fps: 8 });
    await p.close();
  }

  // 5. Motion, from the gallery: morph and push between parts, then a zoom into a detail.
  const gallery = path.join(SKILL, "assets", "gallery", "preview.html");
  p = await open(browser, gallery);
  await goTo(p, "Three research questions");
  await record(p, "motion-morph-push", async () => {
    for (let i = 0; i < 4; i++) await press(p, "ArrowRight", 2300);
  }, { fps: 10, tail: 400 });
  await goTo(p, "The power path");
  await record(p, "motion-zoom", async () => {
    await press(p, "ArrowRight", 3200);
    await press(p, "ArrowLeft", 3000);
  }, { fps: 10, tail: 300 });
  // 6. Steps with a progress strip: commissioning in five steps.
  await goTo(p, "Commissioning");
  await record(p, "motion-steps", async () => {
    for (let i = 0; i < 6; i++) await press(p, "ArrowRight", 1300);
  }, { fps: 8 });
  await p.close();

  await browser.close();
  fs.rmSync(TMP, { recursive: true, force: true });
})().catch(e => { console.error(e); process.exit(1); });
