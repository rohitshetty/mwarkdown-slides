# Theme token reference

This documents every token that `deck.js` reads from `theme.md` YAML frontmatter.

## Required tokens

All tokens have defaults in deck.js, so technically none are required. But a theme should define all of them to be complete.

### Identity

| Token | Type | Description |
|---|---|---|
| `name` | string | Theme display name (used as HTML `<title>`) |

### Typography

| Token | Type | Default | Description |
|---|---|---|---|
| `font_family` | string | `Plus Jakarta Sans` | Primary Google Font family name (exact spelling) |
| `font_weights` | string | `400;500;600;700;800` | Semicolon-separated weights to load |
| `mono_font` | string | `JetBrains Mono` | Monospace Google Font for code |
| `mono_font_weights` | string | `400;500` | Mono font weights to load |

### Colors (light mode)

All colors must be quoted hex values (e.g., `"#fafaf9"`).

| Token | Default | Used for |
|---|---|---|
| `color_bg` | `"#fafaf9"` | Page background, slide background |
| `color_text` | `"#18181b"` | Body text, headings |
| `color_accent` | `"#0f766e"` | Table header borders, blockquote borders, progress bar, section headers, links, interactive highlights |
| `color_accent_light` | `"#f0fdfa"` | Blockquote background, table row hover |
| `color_muted` | `"#71717a"` | Slide counter, date on title slide, secondary text |
| `color_surface` | `"#f4f4f5"` | Code block background, table header background |
| `color_border` | `"#d4d4d8"` | Table cell borders, code block borders |

### Colors (dark mode)

Same semantics as light mode, applied when dark mode is active.

| Token | Default | Notes |
|---|---|---|
| `dark_color_bg` | `"#18181b"` | Dark background — avoid pure black |
| `dark_color_text` | `"#fafaf9"` | Light text — avoid pure white |
| `dark_color_accent` | `"#2dd4bf"` | Lighter than light-mode accent for contrast |
| `dark_color_accent_light` | `"#042f2e"` | Very dark tint of accent |
| `dark_color_muted` | `"#a1a1aa"` | Mid-gray for secondary text |
| `dark_color_surface` | `"#27272a"` | Slightly lighter than bg |
| `dark_color_border` | `"#3f3f46"` | Subtle separator |

### Sizes

| Token | Default | Description |
|---|---|---|
| `h1_size` | `2.25rem` | Heading 1 (deck title uses 3.25rem override) |
| `h2_size` | `1.75rem` | Heading 2 (slide titles) |
| `h3_size` | `1.35rem` | Heading 3 (sub-sections) |
| `body_size` | `1.05rem` | Paragraphs, list items |
| `small_size` | `0.85rem` | Slide counter |
| `code_size` | `0.9rem` | Inline code and code blocks |

### Layout

| Token | Default | Description |
|---|---|---|
| `max_width` | `960px` | Maximum content width |
| `slide_padding_x` | `60px` | Horizontal padding |
| `slide_padding_y` | `48px` | Vertical padding |

## Example: minimal theme

```yaml
---
name: Slate Teal
font_family: Plus Jakarta Sans
font_weights: 400;500;600;700;800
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
h1_size: 2.25rem
h2_size: 1.75rem
h3_size: 1.35rem
body_size: 1.05rem
small_size: 0.85rem
code_size: 0.9rem
max_width: 960px
slide_padding_x: 60px
slide_padding_y: 48px
---
```

## Example: warm editorial theme

```yaml
---
name: Ember Editorial
font_family: Lora
font_weights: 400;500;600;700
mono_font: Source Code Pro
mono_font_weights: 400;500
color_bg: "#faf8f5"
color_text: "#1c1917"
color_accent: "#c2410c"
color_accent_light: "#fff7ed"
color_muted: "#78716c"
color_surface: "#f5f0eb"
color_border: "#d6d3d1"
dark_color_bg: "#1c1917"
dark_color_text: "#faf8f5"
dark_color_accent: "#fb923c"
dark_color_accent_light: "#431407"
dark_color_muted: "#a8a29e"
dark_color_surface: "#292524"
dark_color_border: "#44403c"
h1_size: 2.5rem
h2_size: 1.85rem
h3_size: 1.4rem
body_size: 1.1rem
small_size: 0.85rem
code_size: 0.88rem
max_width: 880px
slide_padding_x: 72px
slide_padding_y: 52px
---
```

## Example: technical dark-first theme

```yaml
---
name: Terminal Slate
font_family: DM Sans
font_weights: 400;500;600;700
mono_font: Fira Code
mono_font_weights: 400;500
color_bg: "#f8fafc"
color_text: "#0f172a"
color_accent: "#3b82f6"
color_accent_light: "#eff6ff"
color_muted: "#64748b"
color_surface: "#f1f5f9"
color_border: "#cbd5e1"
dark_color_bg: "#0f172a"
dark_color_text: "#f8fafc"
dark_color_accent: "#60a5fa"
dark_color_accent_light: "#172554"
dark_color_muted: "#94a3b8"
dark_color_surface: "#1e293b"
dark_color_border: "#334155"
h1_size: 2.25rem
h2_size: 1.7rem
h3_size: 1.3rem
body_size: 1rem
small_size: 0.85rem
code_size: 0.92rem
max_width: 1000px
slide_padding_x: 56px
slide_padding_y: 44px
---
```
