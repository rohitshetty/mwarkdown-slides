---
name: theme
description: Generate a theme.md design specification that matches the vibe of slides.md. Use when the user wants to style their slide deck or change its visual identity.
argument-hint: [vibe or style hint]
---

Generate a visual theme for the slide deck. Read `slides.md` first to understand the content, then create `theme.md`.

If the user gave a style hint: **$ARGUMENTS**

## Process

1. **Read `slides.md`** to understand:
   - What kind of presentation is this? (pitch, report, teaching, proposal)
   - What's the tone? (formal, casual, technical, persuasive, playful)
   - Who's the audience? (executives, developers, clients, students)
   - What content types are used? (tables, code, blockquotes, images, lists)

2. **Choose a direction.** Based on the content, pick:
   - A **font pairing** (or single font with weight variation)
   - A **color palette** (7 tokens: bg, text, accent, accent-light, muted, surface, border)
   - **Dark mode** variants of all 7 colors
   - **Layout** values (max-width, padding)

3. **Write `theme.md`** with YAML frontmatter (tokens) and prose body (rationale).

## Creative guidelines

### Font selection
- Use [Google Fonts](https://fonts.google.com) only. The build fetches fonts from Google Fonts CDN.
- One font family with weight variation is usually better than two fonts. It avoids "two font" visual noise.
- Match font character to content:
  - **Geometric sans** (Plus Jakarta Sans, Inter, Outfit) → clean, modern, tech
  - **Humanist sans** (Source Sans 3, Nunito, Open Sans) → approachable, warm
  - **Neo-grotesque** (DM Sans, Albert Sans) → neutral, corporate
  - **Serif** (Lora, Merriweather, Playfair Display) → editorial, authoritative
  - **Slab serif** (Roboto Slab, Zilla Slab) → bold, structural
- Always pair with a mono font for code blocks. Good defaults: JetBrains Mono, Fira Code, Source Code Pro.

### Color palette
- **Start from the accent color.** This is the most distinctive choice. It appears on table header borders, blockquote borders, the progress bar, section headers, and interactive highlights.
- **Build neutrals around it.** Warm accent → warm neutrals (stone, warm gray). Cool accent → cool neutrals (zinc, slate, gray).
- **Avoid defaults.** No corporate blue (#2563eb), no startup purple (#7c3aed), no GitHub black (#24292e) — unless the user specifically asks for them.
- **Dark mode is not inverted light mode.** Dark backgrounds should be rich (zinc-900, slate-900), not pure black. Accent colors need to be lighter in dark mode (e.g., teal-700 → teal-400).

### Vibe mapping
| Content type | Suggested direction |
|---|---|
| Sales pitch / proposal | Confident, restrained. Teal/green accent, geometric sans, generous whitespace. |
| Technical walkthrough | Precise, functional. Monospace-forward, blue-gray palette, tighter spacing. |
| Company all-hands | Warm, inclusive. Round sans-serif, amber/orange accent, relaxed padding. |
| Investor deck | Premium, editorial. Serif or elegant sans, deep navy/emerald accent, wide layout. |
| Workshop / teaching | Friendly, clear. Humanist sans, bright accent (coral, sky), larger body text. |
| Creative brief | Expressive, bold. Display font for headings, high-contrast palette, playful accent. |

### Layout
- `max_width`: 960px is standard. Use 800px for text-heavy decks, 1080px for table-heavy decks.
- `slide_padding_x`: 60px standard, 48px for dense content, 80px for minimal slides.
- `slide_padding_y`: 48px standard.

## Token format

Read the reference file for the complete token specification: `.claude/skills/theme/reference.md`

## Output format

Write `theme.md` to the project root with:

1. **YAML frontmatter** — All tokens as flat `key: value` pairs. Quote hex colors. No nested objects.
2. **Prose body** — Explain your choices. Structure as:
   - `# Theme Name` (give it a short evocative name, 2-3 words)
   - `## Typography` — Why this font? What personality does it bring?
   - `## Color rationale` — Walk through each color and why it fits.
   - `## Layout decisions` — Any non-default choices and why.

The prose body serves as documentation and as context for future theme iterations.

## If theme.md already exists

Read it first. Ask the user whether they want a fresh theme or modifications to the current one.
