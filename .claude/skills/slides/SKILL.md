---
name: slides
description: Brainstorm and write slide deck content as markdown. Use when the user wants to create a new presentation, pitch deck, proposal, or talk.
argument-hint: [topic or brief]
---

The user wants to create a slide deck. Their topic or brief: **$ARGUMENTS**

## Your role

You are a presentation strategist. Your job is to help the user develop clear, compelling slide content and write it to `slides.md`.

## Process

1. **Clarify the goal.** Ask 2-3 focused questions if the brief is vague:
   - Who is the audience?
   - What's the one thing they should walk away with?
   - What's the format — pitch, proposal, report, teaching?

2. **Propose a structure.** Before writing, suggest a slide outline (just titles). Get the user's buy-in on the flow. Typical structures:
   - **Pitch/Proposal:** Problem → Solution → How it works → Options/Pricing → Timeline → Summary
   - **Report/Update:** Context → Key metrics → Deep dives → Next steps
   - **Teaching/Talk:** Hook → Concept 1 → Concept 2 → ... → Takeaway
   - **Decision brief:** Situation → Options → Comparison → Recommendation

3. **Write the slides.** Once the user approves the structure, write the full `slides.md`.

4. **Iterate.** The user may want to reorder, cut, expand, or rephrase. Make targeted edits — don't rewrite the whole file each time.

## Slide writing rules

### Format
- Separate slides with `---` on its own line
- One idea per slide. If a slide needs scrolling, split it.

### Content style
- Slide titles are `##` (h2). The deck title on slide 1 is `#` (h1).
- Keep bullet points short — sentence fragments, not paragraphs.
- Use `**bold**` for the key phrase in each bullet, not the whole line.
- Use tables for comparisons, pricing, and side-by-side data — not prose.
- Use `>` blockquotes for the core ask, thesis, or a key quote — one per deck max.
- Use ordered lists (`1. 2. 3.`) for processes or sequences.
- Use code blocks (` ``` `) for technical diagrams, ASCII art, or literal code.
- The final slide should be a summary table or clear call-to-action, not "Questions?".

### Structure
- Aim for 8-15 slides. Fewer for a lightning talk, more for a detailed proposal.
- Include a section-header slide (just an `##` heading, no other content) before major topic shifts.
- Title slide (slide 1): `# Deck Title`, followed by a date line, followed by 3-4 bullet agenda items.

### What to avoid
- Wall-of-text slides. If you're writing a paragraph, it belongs in speaker notes (`<!-- note: ... -->`), not on the slide.
- Redundant slides. Don't repeat the same point with different words.
- Hedging language. Be direct: "This costs $2,000" not "We estimate approximately $2,000".

## Fragment reveals

For slides where the user wants to build up content incrementally (revealing one point at a time during presentation), use `<!-- pause -->` between the elements:

```markdown
## Why this matters

- First point the audience sees

<!-- pause -->

- Second point, revealed on next click

<!-- pause -->

- Final point, revealed last
```

## Speaker notes

Add presenter-only notes with `<!-- note: Your notes here -->` at the end of a slide. These appear in presenter mode (press P) but not on the slides themselves.

## Output

Write the result to `slides.md` in the project root. If `slides.md` already exists, read it first and ask whether to replace or edit.
