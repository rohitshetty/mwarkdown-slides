# mwarkdown-slides

Your markdown. Your slides. Zero fuss.

- What it is and why it exists
- The workflow: three commands, done
- Every feature, live on stage
- Go build something

---

## The problem with slides

- You open PowerPoint and **immediately hate your life**
- Drag a text box 2px to the left... then 2px back
- Spend 40 minutes picking a font you'll change tomorrow
- Version control? What's that?

<!-- pause -->

- Meanwhile, your **actual content** sits neglected in a Google Doc

<!-- note: This slide uses fragment reveals (pause markers) to build up the punchline. The audience sees the first four bullets, then the kicker appears on click. -->

---

## What if slides were just... markdown?

```markdown
## My brilliant point

- First thing the audience sees
- **Bold** the important bit
- Keep it short
```

<!-- pause -->

That's it. That's the whole idea. Write markdown, get slides.

<!-- note: We're showing a code block here to demonstrate syntax highlighting AND using a pause to land the punchline after the code. Meta! -->

---

## How it works

---

## Three skills, one workflow

1. **`/slides`** -- brainstorm and write your content
2. **`/theme`** -- generate a visual identity that matches
3. **`/deck`** -- build a self-contained HTML file

<!-- pause -->

Open `index.html` in any browser. Done.

<!-- note: The ordered list here shows the three-step process. Each skill is a Claude Code slash command. Mention that the output is a single HTML file with zero dependencies. -->

---

## What you write

A plain `slides.md` file:

```markdown
---
marp: true
theme: default
paginate: true
---

# Talk Title

Subtitle or date

- Agenda item one
- Agenda item two

---

## Next Slide

Content goes here.
```

No build tools. No `node_modules`. No existential dread.

---

## Features

---

## Fragment reveals

Reveal content **one piece at a time** using pause markers:

<!-- pause -->

- First, the audience sees this

<!-- pause -->

- Then this appears

<!-- pause -->

- And finally this lands

<!-- pause -->

Perfect for **building tension** or walking through a sequence.

<!-- note: This slide IS the demo. Each bullet reveals on click, showing exactly how pause markers work in practice. Press the right arrow to step through. -->

---

## Speaker notes

Everything after `<!-- note: ... -->` is **presenter-only**.

The audience never sees it. You do -- in presenter view.

### How to use presenter view

1. Press **P** to open the presenter window
2. See your **current slide**, **next slide**, and **notes**
3. A running **timer** keeps you on track

<!-- note: Hey, you found the notes! This is what presenter view looks like. You get the current slide, a preview of the next one, your notes, and a timer. Pretty handy for not going over your allotted time. -->

---

## Syntax highlighting

JavaScript:

```javascript
const slides = fs.readFileSync('slides.md', 'utf-8');
const theme = parseYaml(themeFile);
const html = buildDeck(slides, theme);
fs.writeFileSync('index.html', html);
```

Python:

```python
def fibonacci(n):
    a, b = 0, 1
    for _ in range(n):
        yield a
        a, b = b, a + b
```

Multi-language support, no plugins required.

---

## Tables

| Feature | PowerPoint | Google Slides | mwarkdown-slides |
|---|---|---|---|
| Version control | ~~lol~~ | ~~nope~~ | **git native** |
| Authoring speed | Slow | Medium | **Fast** |
| Dark mode | Manual | No | **One keypress** |
| Presenter view | Yes | Yes | **Yes** |
| File size | 50 MB | Cloud-only | **~30 KB** |

<!-- note: This table demonstrates several features at once: tables with alignment, strikethrough text, bold emphasis, and a comparison format that's way easier to read than bullet points. -->

---

## Keyboard shortcuts

| Key | Action |
|---|---|
| `->` / `Space` | Next slide or fragment |
| `<-` | Previous slide or fragment |
| `G` | Grid overview |
| `D` | Toggle dark mode |
| `Z` | Spotlight mode |
| `P` | Presenter view |
| `?` | Help overlay |

Try them now -- they all work on this deck.

---

## Dark mode

Press **D** to toggle dark mode.

<!-- pause -->

- Themes define **both** light and dark palettes
- Your preference is **remembered** across sessions
- Print always uses **light mode** for clean output

<!-- pause -->

> Dark mode isn't inverted light mode -- it's a carefully tuned palette.

<!-- note: The blockquote at the end is a design principle from the theming system. Encourage the audience to press D right now. -->

---

## Smart typography

The engine automatically converts:

- `--` to em-dashes -- like this
- `...` to proper ellipsis...
- Straight quotes to "curly quotes"
- Apostrophes to proper form -- it's automatic

<!-- pause -->

No special syntax needed. Just write naturally.

---

## Theming

---

## Theme tokens

Themes are a single `theme.md` file with YAML frontmatter:

```yaml
name: Neon Vibes
font_family: Space Grotesk
color_accent: "#8b5cf6"
color_bg: "#faf5ff"
dark_color_bg: "#1e1b2e"
```

<!-- pause -->

### 20+ configurable tokens

- **Typography** -- font family, weights, mono font
- **Colors** -- 7 light + 7 dark palette tokens
- **Sizes** -- headings, body, code
- **Layout** -- max width, padding

---

## Pick your vibe

| Content type | Suggested direction |
|---|---|
| Sales pitch | Confident, teal accent, geometric sans |
| Technical talk | Monospace-forward, blue-gray, tight |
| All-hands | Warm, round sans-serif, amber accent |
| Investor deck | Premium, serif, deep navy or emerald |
| Workshop | Friendly, humanist sans, bright coral |

The `/theme` command reads your slides and **picks a direction that fits**.

---

## The output

A single **self-contained HTML file**.

- No dependencies to install
- No build server to run
- No internet required (except fonts)
- Works in any modern browser

<!-- pause -->

### Share it anywhere

- Email the HTML file
- Host it on any static server
- Commit it to your repo
- Open it from your desktop

---

## What's next

| Step | Command | Output |
|---|---|---|
| Write your slides | `/slides` | `slides.md` |
| Style your deck | `/theme` | `theme.md` |
| Build the HTML | `/deck` | `index.html` |

<!-- pause -->

> Stop dragging text boxes. Start writing markdown.
