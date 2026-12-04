"""Set the look of a deck: house (the default), beamer or paper.

    python3 set_theme.py <deck folder> house|beamer|paper

beamer and paper write src/css/theme.css (assets/themes/research.css, then the theme rules) and merge the theme's
fonts and tokens into deck.config.json. house removes src/css/theme.css and the theme's tokens. The deck records the
theme as "theme" in deck.config.json, so a later call can remove the tokens of the old theme.
Do not edit src/css/theme.css: a new call writes it again. Put deck-specific style in src/css/custom.css (it comes after).
Rebuild after a change: python3 <deck>/src/build.py
"""
import argparse
import json
import os
import sys

SKILL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
THEMES = os.path.join(SKILL, "assets", "themes")
TEMPLATE_CONFIG = os.path.join(SKILL, "assets", "template", "deck.config.json")
CJK_SANS = '"IBM Plex Sans","PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif'   # same as init_deck.py


def names() -> list:
    return sorted(d for d in os.listdir(THEMES) if os.path.isfile(os.path.join(THEMES, d, "theme.json")))


def load(name: str) -> dict:
    with open(os.path.join(THEMES, name, "theme.json"), encoding="utf8") as f:
        return json.load(f)


def css_string(text: str) -> str:
    return '"' + text.replace("\\", "\\\\").replace('"', '\\"') + '"'


def apply(deck: str, name: str) -> None:
    if name != "house" and name not in names():
        sys.exit(f"set_theme: no theme {name}. Themes: house, " + ", ".join(names()))
    cfg_path = os.path.join(deck, "deck.config.json")
    with open(cfg_path, encoding="utf8") as f:
        cfg = json.load(f)
    tokens = cfg.setdefault("tokens", {})
    zh = cfg.get("lang", "en") == "zh"        # the theme writes some words itself (tokens --t-*): in the source language
    old = cfg.get("theme", "house")
    if old in names():                        # remove the tokens of the old theme; the footline strings stay
        t = load(old)
        for key in list(t["tokens"]) + list(t.get("tokens_zh", {})):
            tokens.pop(key, None)
    theme_css = os.path.join(deck, "src", "css", "theme.css")
    if name == "house":
        with open(TEMPLATE_CONFIG, encoding="utf8") as f:
            base = json.load(f)
        if os.path.exists(theme_css):
            os.remove(theme_css)
        cfg["fonts"] = base["fonts"]
        for key, value in base["tokens"].items():
            tokens.setdefault(key, value)
        if zh:
            tokens["--sans"] = CJK_SANS
    else:
        t = load(name)
        with open(os.path.join(THEMES, "research.css"), encoding="utf8") as f:
            research = f.read()
        with open(os.path.join(THEMES, name, "theme.css"), encoding="utf8") as f:
            rules = f.read()
        with open(theme_css, "w", encoding="utf8") as f:
            f.write(f"/* Written by set_theme.py ({name}). Do not edit: put deck-specific style in custom.css. */\n\n")
            f.write(research + "\n" + rules)
        cfg["fonts"] = t["fonts"]
        tokens.update(t["tokens"])
        if zh:
            tokens.update(t.get("tokens_zh", {}))
        for key, value in t.get("defaults", {}).items():
            tokens.setdefault(key, css_string(value.replace("{title}", cfg.get("title", ""))))
    cfg["theme"] = name
    with open(cfg_path, "w", encoding="utf8") as f:
        json.dump(cfg, f, indent=2, ensure_ascii=False)
        f.write("\n")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("deck")
    ap.add_argument("theme", help="house, " + ", ".join(names()))
    a = ap.parse_args()
    deck = os.path.abspath(a.deck)
    if not os.path.isfile(os.path.join(deck, "deck.config.json")):
        sys.exit(f"set_theme: {deck} has no deck.config.json")
    apply(deck, a.theme)
    print(f"theme: {a.theme}. Rebuild: python3 {os.path.join(deck, 'src', 'build.py')}")


if __name__ == "__main__":
    main()
