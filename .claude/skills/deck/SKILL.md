---
name: deck
description: Build index.html from slides.md and theme.md. Use after creating or updating slides or theme files.
allowed-tools: Bash(node *)
disable-model-invocation: true
---

Build the slide deck by running `deck.js`.

## Steps

1. Verify that `slides.md` and `theme.md` exist in the project root. If either is missing, tell the user and suggest running `/slides` or `/theme` first.

2. Run the build:
   ```
   node .claude/skills/deck/deck.js
   ```

3. Report the result. The script prints the number of slides. Confirm to the user:
   - How many slides were built
   - The output file (`index.html`)
   - How to view it: open `index.html` in a browser
   - Keyboard shortcuts: arrows to navigate, `?` for help, `G` for overview, `D` for dark mode, `P` for presenter view

4. If the build fails, read the error, diagnose the issue, and fix it. Common problems:
   - Malformed YAML in theme.md (missing quotes on hex colors)
   - Unclosed code fences in slides.md
   - Missing files

## Advanced usage

The build script accepts optional arguments:

```
node .claude/skills/deck/deck.js [slides-file] [theme-file] [output-file]
```

Defaults: `slides.md`, `theme.md`, `index.html`
