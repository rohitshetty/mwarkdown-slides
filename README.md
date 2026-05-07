# mwarkdown-slides

A markdown-to-slides tool built for Claude Code and [Pi](https://github.com/badlogic/pi). Write your content in markdown, style it with a theme file, and build a self-contained HTML presentation.

## Quick start

```
/slides    # write your slide content → slides.md
/theme     # generate a matching visual theme → theme.md
/deck      # build the presentation → index.html
```

In Pi, use `/skill:slides`, `/skill:theme`, and `/skill:deck` instead.

Open `index.html` in any browser. That's it.

## Manual build

```bash
node .claude/skills/deck/deck.js [slides.md] [theme.md] [index.html]
```

All three arguments are optional and default to the values shown. Works the same from any agent or terminal.

All three arguments are optional and default to the values shown.

## Writing slides

Separate slides with `---` on its own line. Use `#` for the deck title (slide 1) and `##` for slide titles.

```markdown
# Talk Title

Subtitle or date

- Agenda item one
- Agenda item two

---

## First Slide

- Keep bullets **short**
- One idea per slide

---

## Second Slide

1. Ordered lists for sequences
2. Tables for comparisons
3. Code blocks for code
```

### Fragment reveals

Reveal content incrementally with `<!-- pause -->`:

```markdown
## Why this matters

- Visible immediately

<!-- pause -->

- Appears on next click

<!-- pause -->

- Appears after that
```

### Speaker notes

Add presenter-only notes (visible when you press **P**):

```markdown
## Slide Title

Content the audience sees.

<!-- note: Your private notes here. -->
```

## Theming

Themes live in `theme.md` as YAML frontmatter. Run `/theme` to generate one, or write your own:

```yaml
---
name: My Theme
font_family: Inter
font_weights: 400;500;600;700
mono_font: JetBrains Mono
mono_font_weights: 400;500
color_bg: "#fafaf9"
color_text: "#18181b"
color_accent: "#0f766e"
color_accent_light: "#f0fdfa"
color_muted: "#71717a"
color_surface: "#f4f4f5"
color_border: "#d4d4d8"
dark_color_bg: "#18181b"
dark_color_text: "#fafaf9"
dark_color_accent: "#2dd4bf"
dark_color_accent_light: "#042f2e"
dark_color_muted: "#a1a1aa"
dark_color_surface: "#27272a"
dark_color_border: "#3f3f46"
---
```

All tokens have defaults, so you only need to specify what you want to change. See [`.claude/skills/theme/reference.md`](.claude/skills/theme/reference.md) for the full token list.

## Keyboard shortcuts

| Key | Action |
|---|---|
| `→` / `Space` | Next slide or fragment |
| `←` | Previous slide or fragment |
| `Home` / `End` | First / last slide |
| `G` | Grid overview |
| `D` | Toggle dark mode |
| `Z` | Spotlight mode |
| `P` | Presenter view |
| `?` | Help overlay |
| `Esc` | Close any overlay |

## Example

[**View the live example deck**](https://raw.githack.com/rohitshetty/mwarkdown-slides/main/example/index.html)

An example presentation lives in [`example/`](example/). Open `example/index.html` in a browser, or click the link above.

Here's the actual session used to create it:

---

**You:** Help me create an example presentation inside example/ — it's a presentation on the usefulness and capabilities of this tool

**Claude:** asks a few clarifying questions

> **Who is the target audience?**
> - Developers
> - General users
> - Both
>
> **What tone should the presentation have?**
> - Casual & fun
> - Professional
> - Tutorial-style
>
> **Should the deck showcase all features as a living demo?**
> - Yes, show everything
> - Keep it tasteful
>
> **Should I also generate a theme, or just slides?**
> - Yes, full package
> - Just slides

**You:** Developers, Casual & fun, Yes show everything, Yes full package

**Claude:** creates `example/slides.md` with 19 slides covering the problem, workflow, and every feature — then writes `example/theme.md` with a violet "Electric Slate" theme using Space Grotesk — then builds it

```
Built example/index.html — 19 slides
```

**You:** open the deck, click through it, notice something off

**You:** "that's it, that's the whole idea" is invisible in the presentation for some reason

**Claude:** finds the bug — a `<!-- pause -->` inside a markdown code block was being parsed as a real fragment marker, breaking the slide — restructures the slide and rebuilds

**You:** looks good now. Can you make the theme warmer?

**Claude:** `/theme` — updates the palette and rebuilds

---

The whole flow is: describe what you want, answer a few questions, get a deck. Iterate from there.
