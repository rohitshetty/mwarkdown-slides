#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

// --- Args ---
const args = process.argv.slice(2);
const slidesPath = path.resolve(args[0] || 'slides.md');
const themePath = path.resolve(args[1] || 'theme.md');
const outPath = path.resolve(args[2] || 'index.html');

// --- Theme parser ---
function parseTheme(src) {
  const tokens = {};
  const match = src.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return tokens;
  for (const line of match[1].split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf(':');
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    let val = trimmed.slice(idx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    tokens[key] = val;
  }
  return tokens;
}

// --- Slide parser ---
function parseSlides(src) {
  src = src.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '');

  const slides = [];
  let current = [];
  let inCode = false;

  for (const line of src.split('\n')) {
    if (/^```/.test(line)) inCode = !inCode;
    if (!inCode && /^---\s*$/.test(line)) {
      slides.push(current.join('\n'));
      current = [];
    } else {
      current.push(line);
    }
  }
  if (current.length) slides.push(current.join('\n'));

  return slides
    .map(s => s.trim())
    .filter(s => s.length > 0)
    .map(extractNotes);
}

// --- Extract speaker notes ---
function extractNotes(md) {
  let notes = '';
  const cleaned = md.replace(/<!--\s*note:([\s\S]*?)-->/gi, (_, content) => {
    notes += content.trim() + '\n';
    return '';
  });
  return { md: cleaned.trim(), notes: notes.trim() };
}

// --- Smart typography ---
function smartTypography(text) {
  // Protect HTML tags and code elements from transformation
  const saved = [];
  text = text.replace(/<[^>]+>/g, m => {
    saved.push(m);
    return '\x00' + (saved.length - 1) + '\x00';
  });

  // Em dash
  text = text.replace(/ ?-- ?/g, ' \u2014 ');
  // Ellipsis
  text = text.replace(/\.\.\./g, '\u2026');
  // Smart double quotes
  text = text.replace(/"(\S)/g, '\u201c$1');
  text = text.replace(/(\S)"/g, '$1\u201d');
  text = text.replace(/"/g, '\u201c');
  // Apostrophes (before single quotes)
  text = text.replace(/(\w)'(\w)/g, '$1\u2019$2');
  // Smart single quotes
  text = text.replace(/'(\S)/g, '\u2018$1');
  text = text.replace(/(\S)'/g, '$1\u2019');
  text = text.replace(/'/g, '\u2018');

  // Restore protected segments
  text = text.replace(/\x00(\d+)\x00/g, (_, i) => saved[parseInt(i)]);
  return text;
}

// --- Inline markdown ---
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function inlineMarkdown(text) {
  text = text.replace(/`([^`]+)`/g, '<code>$1</code>');
  text = text.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1">');
  text = text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  text = text.replace(/~~(.+?)~~/g, '<del>$1</del>');
  text = text.replace(/\*(.+?)\*/g, '<em>$1</em>');
  text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  return smartTypography(text);
}

// --- Syntax highlighting ---
function getHighlightRules(lang) {
  const l = lang.toLowerCase();
  const lineComment = { type: 'comment', pattern: /\/\/.*/y };
  const hashComment = { type: 'comment', pattern: /#.*/y };
  const blockComment = { type: 'comment', pattern: /\/\*[\s\S]*?\*\//y };
  const dblString = { type: 'string', pattern: /"(?:[^"\\]|\\.)*"/y };
  const sglString = { type: 'string', pattern: /'(?:[^'\\]|\\.)*'/y };
  const tmplString = { type: 'string', pattern: /`(?:[^`\\]|\\.)*`/y };
  const number = { type: 'number', pattern: /\b\d+\.?\d*\b/y };

  if (['js', 'javascript', 'ts', 'typescript'].includes(l)) {
    return [
      blockComment, lineComment, tmplString, dblString, sglString,
      { type: 'keyword', pattern: /\b(?:const|let|var|function|return|if|else|for|while|do|class|extends|import|export|from|default|async|await|new|this|super|true|false|null|undefined|try|catch|finally|throw|switch|case|break|continue|typeof|instanceof|void|of|yield)\b/y },
      number,
    ];
  }
  if (['python', 'py'].includes(l)) {
    return [
      hashComment,
      { type: 'string', pattern: /"""[\s\S]*?"""|'''[\s\S]*?'''/y },
      dblString, sglString,
      { type: 'keyword', pattern: /\b(?:def|class|import|from|return|if|elif|else|for|while|with|as|try|except|finally|raise|pass|True|False|None|and|or|not|in|is|lambda|yield|async|await|break|continue)\b/y },
      number,
    ];
  }
  if (['bash', 'sh', 'shell', 'zsh'].includes(l)) {
    return [
      hashComment, dblString, sglString,
      { type: 'keyword', pattern: /\b(?:if|then|else|elif|fi|for|while|do|done|case|esac|function|return|exit|echo|export|source|local|cd)\b/y },
      { type: 'string', pattern: /\$\w+|\$\{[^}]+\}/y },
      number,
    ];
  }
  if (['go', 'golang'].includes(l)) {
    return [
      blockComment, lineComment, dblString, sglString, tmplString,
      { type: 'keyword', pattern: /\b(?:func|package|import|return|if|else|for|range|switch|case|default|var|const|type|struct|interface|map|chan|go|defer|select|break|continue|nil|true|false)\b/y },
      number,
    ];
  }
  if (['rust', 'rs'].includes(l)) {
    return [
      blockComment, lineComment, dblString, sglString,
      { type: 'keyword', pattern: /\b(?:fn|let|mut|const|if|else|for|while|loop|match|return|use|mod|pub|struct|enum|impl|trait|where|self|Self|true|false|None|Some|Ok|Err|async|await|move)\b/y },
      number,
    ];
  }
  if (['html', 'xml'].includes(l)) {
    return [
      { type: 'comment', pattern: /<!--[\s\S]*?-->/y },
      { type: 'keyword', pattern: /<\/?[\w-]+/y },
      { type: 'string', pattern: /=\s*"[^"]*"/y },
      { type: 'keyword', pattern: /\/?>/y },
    ];
  }
  if (l === 'css') {
    return [
      blockComment,
      { type: 'keyword', pattern: /[.#]?[\w-]+(?=\s*\{)/y },
      { type: 'string', pattern: /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/y },
      { type: 'number', pattern: /#[0-9a-fA-F]{3,8}\b|\b\d+\.?\d*(?:px|em|rem|%|vh|vw|s|ms)?\b/y },
    ];
  }
  if (['json', 'jsonc'].includes(l)) {
    return [
      lineComment,
      { type: 'string', pattern: /"(?:[^"\\]|\\.)*"/y },
      { type: 'keyword', pattern: /\b(?:true|false|null)\b/y },
      number,
    ];
  }
  // Generic fallback
  return [blockComment, lineComment, hashComment, dblString, sglString, tmplString, number];
}

function highlight(code, lang) {
  if (!lang) return escapeHtml(code);
  const rules = getHighlightRules(lang);

  const tokens = [];
  let pos = 0;
  while (pos < code.length) {
    let matched = false;
    for (const rule of rules) {
      rule.pattern.lastIndex = pos;
      const m = rule.pattern.exec(code);
      if (m && m.index === pos) {
        tokens.push({ type: rule.type, text: m[0] });
        pos += m[0].length;
        matched = true;
        break;
      }
    }
    if (!matched) {
      if (tokens.length && tokens[tokens.length - 1].type === 'plain') {
        tokens[tokens.length - 1].text += code[pos];
      } else {
        tokens.push({ type: 'plain', text: code[pos] });
      }
      pos++;
    }
  }

  return tokens.map(t => {
    const escaped = escapeHtml(t.text);
    return t.type === 'plain' ? escaped : '<span class="hl-' + t.type + '">' + escaped + '</span>';
  }).join('');
}

// --- Markdown to HTML ---
function markdownToHtml(md) {
  // Replace pause markers with placeholder before processing
  md = md.replace(/<!--\s*pause\s*-->/gi, '%%PAUSE%%');

  const lines = md.split('\n');
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.trim() === '') { i++; continue; }

    // Pause placeholder (block-level)
    if (line.trim() === '%%PAUSE%%') {
      out.push('%%PAUSE%%');
      i++;
      continue;
    }

    // Code block
    if (/^```/.test(line)) {
      const lang = line.slice(3).trim();
      const codeLines = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      const highlighted = highlight(codeLines.join('\n'), lang);
      out.push('<pre><code' + (lang ? ' class="language-' + lang + '"' : '') + '>' + highlighted + '</code></pre>');
      continue;
    }

    // Headings
    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      out.push('<h' + level + '>' + inlineMarkdown(headingMatch[2]) + '</h' + level + '>');
      i++;
      continue;
    }

    // Blockquote
    if (/^>\s?/.test(line)) {
      const bqLines = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        bqLines.push(lines[i].replace(/^>\s?/, ''));
        i++;
      }
      out.push('<blockquote><p>' + inlineMarkdown(bqLines.join(' ')) + '</p></blockquote>');
      continue;
    }

    // Table
    if (line.includes('|') && i + 1 < lines.length && /^\|?\s*-+/.test(lines[i + 1])) {
      const tableLines = [];
      while (i < lines.length && lines[i].includes('|')) {
        tableLines.push(lines[i]);
        i++;
      }
      out.push(parseTable(tableLines));
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^[-*]\s+/, ''));
        i++;
      }
      out.push('<ul>' + items.map(it => '<li>' + inlineMarkdown(it) + '</li>').join('') + '</ul>');
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s+/, ''));
        i++;
      }
      out.push('<ol>' + items.map(it => '<li>' + inlineMarkdown(it) + '</li>').join('') + '</ol>');
      continue;
    }

    // Paragraph
    const paraLines = [];
    while (i < lines.length && lines[i].trim() !== '' && lines[i].trim() !== '%%PAUSE%%'
      && !/^```/.test(lines[i]) && !/^#{1,3}\s/.test(lines[i]) && !/^>\s?/.test(lines[i])
      && !/^[-*]\s+/.test(lines[i]) && !/^\d+\.\s+/.test(lines[i])
      && !(lines[i].includes('|') && i + 1 < lines.length && /^\|?\s*-+/.test(lines[i + 1]))) {
      paraLines.push(lines[i]);
      i++;
    }
    if (paraLines.length) {
      out.push('<p>' + inlineMarkdown(paraLines.join(' ')) + '</p>');
    }
  }

  return out.join('\n');
}

function parseTable(tableLines) {
  const parseCells = line => {
    let trimmed = line.trim();
    if (trimmed.startsWith('|')) trimmed = trimmed.slice(1);
    if (trimmed.endsWith('|')) trimmed = trimmed.slice(0, -1);
    return trimmed.split('|').map(c => c.trim());
  };

  let sepIdx = -1;
  for (let i = 0; i < tableLines.length; i++) {
    if (/^\|?\s*[-:]+\s*(\|\s*[-:]+\s*)*\|?\s*$/.test(tableLines[i])) {
      sepIdx = i;
      break;
    }
  }

  const headerCells = parseCells(tableLines[sepIdx > 0 ? 0 : 0]);
  const bodyRows = tableLines.slice(sepIdx + 1);

  let html = '<table><thead><tr>';
  for (const cell of headerCells) {
    html += '<th>' + inlineMarkdown(cell) + '</th>';
  }
  html += '</tr></thead><tbody>';

  for (const row of bodyRows) {
    const cells = parseCells(row);
    html += '<tr>';
    cells.forEach((cell, ci) => {
      html += '<td' + (ci === 0 ? ' class="row-label"' : '') + '>' + inlineMarkdown(cell) + '</td>';
    });
    html += '</tr>';
  }
  html += '</tbody></table>';
  return html;
}

// --- Fragment processor ---
function processFragments(html) {
  const parts = html.split(/\n?%%PAUSE%%\n?/);
  if (parts.length <= 1) return { html: html, fragmentCount: 0 };

  const first = parts[0];
  const fragments = parts.slice(1).map((part, i) =>
    '<div class="fragment" data-fragment="' + (i + 1) + '">' + part.trim() + '</div>'
  );
  return { html: first + '\n' + fragments.join('\n'), fragmentCount: fragments.length };
}

// --- Classify slides ---
function classifySlide(html) {
  if (/^<h2>/.test(html.trim()) && html.trim().split('\n').filter(l => l.trim()).length === 1) {
    return 'slide-section';
  }
  return '';
}

// --- Google Fonts URL ---
function fontsUrl(theme) {
  const family = (theme.font_family || 'Plus Jakarta Sans').replace(/ /g, '+');
  const weights = theme.font_weights || '400;500;600;700;800';
  const mono = (theme.mono_font || 'JetBrains Mono').replace(/ /g, '+');
  const monoWeights = theme.mono_font_weights || '400;500';
  return 'https://fonts.googleapis.com/css2?family=' + family + ':wght@' + weights + '&family=' + mono + ':wght@' + monoWeights + '&display=swap';
}

// --- Build HTML ---
function buildHtml(slideData, theme) {
  const t = (key, fallback) => theme[key] || fallback;

  const fragmentCounts = [];
  const slideNotes = [];

  const slideHtmlParts = slideData.map((slide, idx) => {
    let html = markdownToHtml(slide.md);
    const frag = processFragments(html);
    html = frag.html;
    fragmentCounts.push(frag.fragmentCount);
    slideNotes.push(slide.notes);

    const classes = ['slide'];
    if (idx === 0) classes.push('slide-title');
    const extra = classifySlide(html);
    if (extra) classes.push(extra);

    const indented = html.split('\n').map(l => '        ' + l).join('\n');
    return '    <div class="' + classes.join(' ') + '">\n      <div class="slide-inner">\n' + indented + '\n      </div>\n    </div>';
  });

  const fragmentCountsJSON = JSON.stringify(fragmentCounts);
  const slideNotesJSON = JSON.stringify(slideNotes);

  return '<!DOCTYPE html>\n'
+ '<html lang="en">\n'
+ '<head>\n'
+ '  <meta charset="UTF-8">\n'
+ '  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n'
+ '  <title>' + t('name', 'Slides') + '</title>\n'
+ '  <link rel="preconnect" href="https://fonts.googleapis.com">\n'
+ '  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
+ '  <link href="' + fontsUrl(theme) + '" rel="stylesheet">\n'
+ '  <style>\n'
+ generateCSS(theme, t)
+ '  </style>\n'
+ '</head>\n'
+ '<body>\n'
+ '  <div id="progress"></div>\n'
+ '  <div id="counter"></div>\n'
+ '  <div id="spotlight-overlay"></div>\n'
+ generateHelpOverlay()
+ '  <div class="deck">\n'
+ slideHtmlParts.join('\n')
+ '\n  </div>\n'
+ '  <script>\n'
+ generateJS(fragmentCountsJSON, slideNotesJSON)
+ '  </script>\n'
+ '</body>\n'
+ '</html>';
}

// --- Generate CSS ---
function generateCSS(theme, t) {
  return ''
// Reset & variables
+ '    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }\n'
+ '\n'
+ '    :root {\n'
+ '      --color-bg: ' + t('color_bg', '#fafaf9') + ';\n'
+ '      --color-text: ' + t('color_text', '#18181b') + ';\n'
+ '      --color-accent: ' + t('color_accent', '#0f766e') + ';\n'
+ '      --color-accent-light: ' + t('color_accent_light', '#f0fdfa') + ';\n'
+ '      --color-muted: ' + t('color_muted', '#71717a') + ';\n'
+ '      --color-surface: ' + t('color_surface', '#f4f4f5') + ';\n'
+ '      --color-border: ' + t('color_border', '#d4d4d8') + ';\n'
+ '      --font-family: \'' + t('font_family', 'Plus Jakarta Sans') + '\', system-ui, sans-serif;\n'
+ '      --font-mono: \'' + t('mono_font', 'JetBrains Mono') + '\', ui-monospace, monospace;\n'
+ '      --max-width: ' + t('max_width', '960px') + ';\n'
+ '      --slide-px: ' + t('slide_padding_x', '60px') + ';\n'
+ '      --slide-py: ' + t('slide_padding_y', '48px') + ';\n'
+ '    }\n'
+ '\n'
// Dark mode
+ '    body.dark {\n'
+ '      --color-bg: ' + t('dark_color_bg', '#18181b') + ';\n'
+ '      --color-text: ' + t('dark_color_text', '#fafaf9') + ';\n'
+ '      --color-accent: ' + t('dark_color_accent', '#2dd4bf') + ';\n'
+ '      --color-accent-light: ' + t('dark_color_accent_light', '#042f2e') + ';\n'
+ '      --color-muted: ' + t('dark_color_muted', '#a1a1aa') + ';\n'
+ '      --color-surface: ' + t('dark_color_surface', '#27272a') + ';\n'
+ '      --color-border: ' + t('dark_color_border', '#3f3f46') + ';\n'
+ '    }\n'
+ '\n'
+ '    html { font-size: 16px; }\n'
+ '\n'
+ '    body {\n'
+ '      font-family: var(--font-family);\n'
+ '      color: var(--color-text);\n'
+ '      background: var(--color-bg);\n'
+ '      line-height: 1.6;\n'
+ '      -webkit-font-smoothing: antialiased;\n'
+ '    }\n'
+ '\n'
// Progress bar
+ '    #progress {\n'
+ '      position: fixed; top: 0; left: 0; height: 3px;\n'
+ '      background: var(--color-accent);\n'
+ '      transition: width 0.3s ease;\n'
+ '      z-index: 100;\n'
+ '    }\n'
+ '\n'
// Counter
+ '    #counter {\n'
+ '      position: fixed; bottom: 20px; right: 28px;\n'
+ '      font-size: ' + t('small_size', '0.85rem') + ';\n'
+ '      color: var(--color-muted);\n'
+ '      font-variant-numeric: tabular-nums;\n'
+ '      z-index: 100; pointer-events: none;\n'
+ '    }\n'
+ '\n'
// Deck & slides
+ '    .deck { position: relative; width: 100%; height: 100vh; overflow: hidden; }\n'
+ '\n'
+ '    .slide {\n'
+ '      display: none; position: absolute; top: 0; left: 0;\n'
+ '      width: 100%; height: 100vh; overflow-y: auto;\n'
+ '      flex-direction: column; align-items: center;\n'
+ '      padding: var(--slide-py) var(--slide-px);\n'
+ '      background: var(--color-bg);\n'
+ '    }\n'
+ '\n'
+ '    .slide.active { display: flex; }\n'
+ '\n'
+ '    .slide-inner { width: 100%; max-width: var(--max-width); margin: auto; }\n'
+ '\n'
// Entrance animation
+ '    @keyframes enterElement {\n'
+ '      from { opacity: 0; transform: translateY(14px); }\n'
+ '      to { opacity: 1; transform: translateY(0); }\n'
+ '    }\n'
+ '\n'
+ '    .slide.active .slide-inner > *:not(.fragment) {\n'
+ '      animation: enterElement 0.45s ease both;\n'
+ '      animation-delay: calc(var(--i, 0) * 60ms);\n'
+ '    }\n'
+ '\n'
// Fragments
+ '    .fragment {\n'
+ '      opacity: 0; transform: translateY(14px);\n'
+ '      transition: opacity 0.4s ease, transform 0.4s ease;\n'
+ '      pointer-events: none;\n'
+ '    }\n'
+ '    .fragment.visible {\n'
+ '      opacity: 1; transform: translateY(0);\n'
+ '      pointer-events: auto;\n'
+ '    }\n'
+ '\n'
// Typography
+ '    h1 {\n'
+ '      font-size: ' + t('h1_size', '2.25rem') + '; font-weight: 800;\n'
+ '      line-height: 1.2; margin-bottom: 0.6em; letter-spacing: -0.02em;\n'
+ '    }\n'
+ '    h2 {\n'
+ '      font-size: ' + t('h2_size', '1.75rem') + '; font-weight: 700;\n'
+ '      line-height: 1.25; margin-bottom: 0.5em; letter-spacing: -0.01em;\n'
+ '    }\n'
+ '    h3 {\n'
+ '      font-size: ' + t('h3_size', '1.35rem') + '; font-weight: 600;\n'
+ '      line-height: 1.3; margin-bottom: 0.5em;\n'
+ '    }\n'
+ '    p { font-size: ' + t('body_size', '1.05rem') + '; margin-bottom: 0.75em; }\n'
+ '    p:last-child { margin-bottom: 0; }\n'
+ '    strong { font-weight: 700; }\n'
+ '    a { color: var(--color-accent); text-decoration: underline; text-underline-offset: 2px; }\n'
+ '\n'
// Title slide
+ '    .slide-title h1 { font-size: 3.25rem; letter-spacing: -0.03em; }\n'
+ '    .slide-title h1 + p { color: var(--color-muted); font-size: 1.1rem; margin-bottom: 1.5em; }\n'
+ '\n'
// Section header
+ '    .slide-section .slide-inner { text-align: center; }\n'
+ '    .slide-section h2 { font-size: 2.5rem; color: var(--color-accent); }\n'
+ '\n'
// Lists
+ '    ul, ol { font-size: ' + t('body_size', '1.05rem') + '; margin-bottom: 0.75em; padding-left: 1.5em; }\n'
+ '    li { margin-bottom: 0.35em; line-height: 1.55; }\n'
+ '    li:last-child { margin-bottom: 0; }\n'
+ '\n'
// Blockquote
+ '    blockquote {\n'
+ '      border-left: 4px solid var(--color-accent);\n'
+ '      background: var(--color-accent-light);\n'
+ '      padding: 1em 1.25em; margin-bottom: 0.75em;\n'
+ '      border-radius: 0 6px 6px 0;\n'
+ '    }\n'
+ '    blockquote p { font-size: ' + t('body_size', '1.05rem') + '; font-style: italic; margin-bottom: 0; }\n'
+ '\n'
// Code
+ '    code {\n'
+ '      font-family: var(--font-mono); font-size: ' + t('code_size', '0.9rem') + ';\n'
+ '      background: var(--color-surface); padding: 0.15em 0.4em; border-radius: 4px;\n'
+ '    }\n'
+ '    pre {\n'
+ '      background: var(--color-surface); border: 1px solid var(--color-border);\n'
+ '      border-radius: 6px; padding: 1.25em 1.5em; margin-bottom: 0.75em; overflow-x: auto;\n'
+ '    }\n'
+ '    pre code { background: none; padding: 0; font-size: ' + t('code_size', '0.9rem') + '; line-height: 1.5; }\n'
+ '\n'
// Syntax highlight colors
+ '    .hl-keyword { color: #7c3aed; font-weight: 600; }\n'
+ '    .hl-string { color: #059669; }\n'
+ '    .hl-comment { color: #9ca3af; font-style: italic; }\n'
+ '    .hl-number { color: #d97706; }\n'
+ '    body.dark .hl-keyword { color: #a78bfa; }\n'
+ '    body.dark .hl-string { color: #34d399; }\n'
+ '    body.dark .hl-comment { color: #6b7280; }\n'
+ '    body.dark .hl-number { color: #fbbf24; }\n'
+ '\n'
// Tables
+ '    table { width: 100%; border-collapse: collapse; margin-bottom: 0.75em; font-size: 0.95rem; font-variant-numeric: tabular-nums; }\n'
+ '    thead th {\n'
+ '      text-align: left; font-weight: 600; padding: 0.6em 0.75em;\n'
+ '      background: var(--color-surface); border-bottom: 2px solid var(--color-accent); white-space: nowrap;\n'
+ '    }\n'
+ '    tbody td { padding: 0.5em 0.75em; border-bottom: 1px solid var(--color-border); vertical-align: top; }\n'
+ '    tbody tr:hover { background: var(--color-accent-light); }\n'
+ '    tbody tr:last-child td { border-bottom: none; }\n'
+ '    td.row-label { font-weight: 600; white-space: nowrap; }\n'
+ '\n'
// Images
+ '    img { max-width: 100%; height: auto; border-radius: 6px; }\n'
+ '    p > img:only-child { display: block; margin: 1em auto; }\n'
+ '\n'
// Del
+ '    del { text-decoration: line-through; color: var(--color-muted); }\n'
+ '\n'
// Spotlight
+ '    #spotlight-overlay {\n'
+ '      position: fixed; inset: 0; z-index: 200; pointer-events: none;\n'
+ '      background: radial-gradient(circle 150px at var(--spotlight-x, 50%) var(--spotlight-y, 50%), transparent 80%, rgba(0,0,0,0.75) 100%);\n'
+ '      opacity: 0; transition: opacity 0.3s;\n'
+ '    }\n'
+ '    #spotlight-overlay.active { opacity: 1; }\n'
+ '\n'
// Help overlay
+ '    #help-overlay {\n'
+ '      position: fixed; inset: 0; z-index: 400;\n'
+ '      display: flex; align-items: center; justify-content: center;\n'
+ '      background: rgba(0,0,0,0.5); backdrop-filter: blur(4px);\n'
+ '      opacity: 0; pointer-events: none; transition: opacity 0.2s;\n'
+ '    }\n'
+ '    #help-overlay.active { opacity: 1; pointer-events: auto; }\n'
+ '    .help-content {\n'
+ '      background: var(--color-bg); border: 1px solid var(--color-border);\n'
+ '      border-radius: 12px; padding: 2em 2.5em; max-width: 380px; width: 90%;\n'
+ '    }\n'
+ '    .help-content h3 { font-size: 1.1rem; margin-bottom: 1.2em; }\n'
+ '    .help-content dl { display: grid; grid-template-columns: auto 1fr; gap: 0.5em 1.5em; align-items: baseline; }\n'
+ '    .help-content dt { font-family: var(--font-mono); font-size: 0.8rem; color: var(--color-accent); font-weight: 500; white-space: nowrap; }\n'
+ '    .help-content dd { font-size: 0.9rem; }\n'
+ '\n'
// Overview
+ '    #overview-overlay {\n'
+ '      position: fixed; inset: 0; z-index: 300;\n'
+ '      background: rgba(0,0,0,0.85); overflow-y: auto;\n'
+ '      padding: 32px; display: flex;\n'
+ '    }\n'
+ '    .overview-grid {\n'
+ '      display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));\n'
+ '      gap: 16px; width: 100%; max-width: 1400px; margin: auto; align-content: start;\n'
+ '    }\n'
+ '    .overview-card {\n'
+ '      position: relative; overflow: hidden; border-radius: 8px;\n'
+ '      border: 2px solid rgba(255,255,255,0.15); cursor: pointer;\n'
+ '      background: var(--color-bg); transition: border-color 0.2s, box-shadow 0.2s;\n'
+ '    }\n'
+ '    .overview-card:hover { border-color: var(--color-accent); }\n'
+ '    .overview-card.active { border-color: var(--color-accent); box-shadow: 0 0 0 2px var(--color-accent); }\n'
+ '    .overview-card-content { transform-origin: top left; pointer-events: none; overflow: hidden; }\n'
+ '    .overview-card-content .slide-inner > * { animation: none !important; opacity: 1 !important; transform: none !important; }\n'
+ '    .overview-card-content .fragment { opacity: 1 !important; transform: none !important; }\n'
+ '    .overview-number {\n'
+ '      position: absolute; bottom: 6px; right: 8px;\n'
+ '      font-size: 0.7rem; color: rgba(255,255,255,0.6); font-weight: 600;\n'
+ '      background: rgba(0,0,0,0.4); padding: 2px 6px; border-radius: 4px;\n'
+ '    }\n'
+ '\n'
// Presenter
+ '    body.presenter .deck, body.presenter #progress, body.presenter #counter,\n'
+ '    body.presenter #spotlight-overlay { display: none !important; }\n'
+ '    #presenter-ui { display: none; height: 100vh; flex-direction: column; }\n'
+ '    body.presenter #presenter-ui { display: flex; }\n'
+ '    .presenter-header {\n'
+ '      display: flex; justify-content: space-between; align-items: center;\n'
+ '      padding: 12px 24px; background: var(--color-surface);\n'
+ '      border-bottom: 1px solid var(--color-border);\n'
+ '    }\n'
+ '    #presenter-timer { font-family: var(--font-mono); font-size: 1.5rem; font-weight: 600; font-variant-numeric: tabular-nums; }\n'
+ '    #presenter-counter-p { font-size: 0.9rem; color: var(--color-muted); font-variant-numeric: tabular-nums; }\n'
+ '    .presenter-body { display: grid; grid-template-columns: 5fr 3fr; flex: 1; min-height: 0; }\n'
+ '    .presenter-current { padding: 40px; overflow-y: auto; display: flex; align-items: start; justify-content: center; }\n'
+ '    .presenter-current-inner { max-width: var(--max-width); width: 100%; }\n'
+ '    .presenter-sidebar { display: flex; flex-direction: column; border-left: 1px solid var(--color-border); }\n'
+ '    .presenter-next { flex: 1; overflow: hidden; padding: 16px; border-bottom: 1px solid var(--color-border); }\n'
+ '    .presenter-label { font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--color-muted); margin-bottom: 8px; font-weight: 600; }\n'
+ '    .presenter-next-content { zoom: 0.45; }\n'
+ '    .presenter-next-content > * { animation: none !important; opacity: 1 !important; transform: none !important; }\n'
+ '    .presenter-notes { flex: 1; padding: 16px; overflow-y: auto; }\n'
+ '    .presenter-notes-content { font-size: 0.95rem; line-height: 1.7; white-space: pre-wrap; color: var(--color-text); }\n'
+ '\n'
// Responsive
+ '    @media (max-width: 768px) {\n'
+ '      :root { --slide-px: 24px; --slide-py: 28px; }\n'
+ '      h1 { font-size: 1.75rem; }\n'
+ '      h2 { font-size: 1.4rem; }\n'
+ '      h3 { font-size: 1.15rem; }\n'
+ '      p, ul, ol { font-size: 0.95rem; }\n'
+ '      .slide-title h1 { font-size: 2.25rem; }\n'
+ '      .slide-section h2 { font-size: 1.85rem; }\n'
+ '      table { font-size: 0.85rem; }\n'
+ '      thead th, tbody td { padding: 0.4em 0.5em; }\n'
+ '    }\n'
+ '\n'
// Print
+ '    @media print {\n'
+ '      .deck { height: auto; overflow: visible; }\n'
+ '      .slide {\n'
+ '        display: flex !important; position: relative !important;\n'
+ '        height: auto; min-height: 100vh;\n'
+ '        page-break-after: always; overflow: visible;\n'
+ '      }\n'
+ '      .slide .slide-inner > * { animation: none !important; opacity: 1 !important; transform: none !important; }\n'
+ '      .fragment { opacity: 1 !important; transform: none !important; }\n'
+ '      #progress, #counter, #spotlight-overlay, #help-overlay { display: none; }\n'
+ '    }\n';
}

// --- Generate help overlay HTML ---
function generateHelpOverlay() {
  return '  <div id="help-overlay">\n'
+ '    <div class="help-content">\n'
+ '      <h3>Keyboard Shortcuts</h3>\n'
+ '      <dl>\n'
+ '        <dt>\u2190 \u2192</dt><dd>Previous / Next</dd>\n'
+ '        <dt>Space</dt><dd>Next slide or reveal</dd>\n'
+ '        <dt>Home / End</dt><dd>First / Last slide</dd>\n'
+ '        <dt>G</dt><dd>Grid overview</dd>\n'
+ '        <dt>D</dt><dd>Dark mode</dd>\n'
+ '        <dt>Z</dt><dd>Spotlight</dd>\n'
+ '        <dt>P</dt><dd>Presenter view</dd>\n'
+ '        <dt>?</dt><dd>This help</dd>\n'
+ '        <dt>Esc</dt><dd>Close overlay</dd>\n'
+ '      </dl>\n'
+ '    </div>\n'
+ '  </div>\n';
}

// --- Generate JS ---
function generateJS(fragmentCountsJSON, slideNotesJSON) {
  return '    (function() {\n'
+ '      var slides = document.querySelectorAll(".slide");\n'
+ '      var total = slides.length;\n'
+ '      var progress = document.getElementById("progress");\n'
+ '      var counter = document.getElementById("counter");\n'
+ '      var spotlightEl = document.getElementById("spotlight-overlay");\n'
+ '      var helpEl = document.getElementById("help-overlay");\n'
+ '      var current = 0;\n'
+ '\n'
+ '      var fragmentCounts = ' + fragmentCountsJSON + ';\n'
+ '      var slideNotes = ' + slideNotesJSON + ';\n'
+ '      var fragState = new Array(total).fill(0);\n'
+ '\n'
+ '      var overviewOpen = false;\n'
+ '      var spotlightOn = false;\n'
+ '      var helpOpen = false;\n'
+ '      var isPresenter = location.search.indexOf("presenter=true") !== -1;\n'
+ '\n'
// BroadcastChannel
+ '      var channel = null;\n'
+ '      try { channel = new BroadcastChannel("slide-sync"); } catch(e) {}\n'
+ '      var syncing = false;\n'
+ '\n'
// go
+ '      function go(n, direction) {\n'
+ '        if (n < 0 || n >= total) return;\n'
+ '        if (overviewOpen) closeOverview();\n'
+ '        slides[current].classList.remove("active");\n'
+ '        current = n;\n'
+ '        slides[current].classList.add("active");\n'
+ '        fragState[current] = direction === "backward" ? fragmentCounts[current] : 0;\n'
+ '        updateFragments();\n'
+ '        reanimateChildren();\n'
+ '        updateUI();\n'
+ '        history.replaceState(null, "", "#" + (current + 1));\n'
+ '        if (!syncing && channel) channel.postMessage({ slide: current, fragments: fragState[current] });\n'
+ '      }\n'
+ '\n'
// next / prev
+ '      function next() {\n'
+ '        if (fragState[current] < fragmentCounts[current]) {\n'
+ '          fragState[current]++;\n'
+ '          updateFragments();\n'
+ '          updateUI();\n'
+ '          if (!syncing && channel) channel.postMessage({ slide: current, fragments: fragState[current] });\n'
+ '          return;\n'
+ '        }\n'
+ '        if (current + 1 < total) go(current + 1, "forward");\n'
+ '      }\n'
+ '\n'
+ '      function prev() {\n'
+ '        if (fragState[current] > 0) {\n'
+ '          fragState[current]--;\n'
+ '          updateFragments();\n'
+ '          updateUI();\n'
+ '          if (!syncing && channel) channel.postMessage({ slide: current, fragments: fragState[current] });\n'
+ '          return;\n'
+ '        }\n'
+ '        if (current - 1 >= 0) go(current - 1, "backward");\n'
+ '      }\n'
+ '\n'
// updateFragments
+ '      function updateFragments() {\n'
+ '        var inner = slides[current].querySelector(".slide-inner");\n'
+ '        var frags = inner.querySelectorAll(".fragment");\n'
+ '        for (var f = 0; f < frags.length; f++) {\n'
+ '          var idx = parseInt(frags[f].dataset.fragment);\n'
+ '          if (idx <= fragState[current]) frags[f].classList.add("visible");\n'
+ '          else frags[f].classList.remove("visible");\n'
+ '        }\n'
+ '      }\n'
+ '\n'
// reanimateChildren
+ '      function reanimateChildren() {\n'
+ '        var inner = slides[current].querySelector(".slide-inner");\n'
+ '        var children = inner.children;\n'
+ '        for (var c = 0; c < children.length; c++) {\n'
+ '          children[c].style.setProperty("--i", c);\n'
+ '          if (!children[c].classList.contains("fragment")) {\n'
+ '            children[c].style.animation = "none";\n'
+ '            children[c].offsetHeight;\n'
+ '            children[c].style.animation = "";\n'
+ '          }\n'
+ '        }\n'
+ '      }\n'
+ '\n'
// updateUI
+ '      function updateUI() {\n'
+ '        var pct = (current + 1) / total * 100;\n'
+ '        progress.style.width = pct + "%";\n'
+ '        counter.textContent = (current + 1) + " / " + total;\n'
+ '        if (isPresenter) updatePresenter();\n'
+ '      }\n'
+ '\n'
// Overview
+ '      function openOverview() {\n'
+ '        overviewOpen = true;\n'
+ '        var overlay = document.createElement("div");\n'
+ '        overlay.id = "overview-overlay";\n'
+ '        var grid = document.createElement("div");\n'
+ '        grid.className = "overview-grid";\n'
+ '        var vw = window.innerWidth;\n'
+ '        var vh = window.innerHeight;\n'
+ '        var cardW = 280;\n'
+ '        var scale = cardW / vw;\n'
+ '        var cardH = Math.round(vh * scale);\n'
+ '        for (var s = 0; s < total; s++) {\n'
+ '          (function(idx) {\n'
+ '            var card = document.createElement("div");\n'
+ '            card.className = "overview-card" + (idx === current ? " active" : "");\n'
+ '            card.style.height = cardH + "px";\n'
+ '            var content = document.createElement("div");\n'
+ '            content.className = "overview-card-content";\n'
+ '            content.style.width = vw + "px";\n'
+ '            content.style.height = vh + "px";\n'
+ '            content.style.transform = "scale(" + scale + ")";\n'
+ '            var inner = slides[idx].querySelector(".slide-inner").cloneNode(true);\n'
+ '            content.appendChild(inner);\n'
+ '            var num = document.createElement("div");\n'
+ '            num.className = "overview-number";\n'
+ '            num.textContent = idx + 1;\n'
+ '            card.appendChild(content);\n'
+ '            card.appendChild(num);\n'
+ '            card.addEventListener("click", function() { go(idx, idx > current ? "forward" : "backward"); });\n'
+ '            grid.appendChild(card);\n'
+ '          })(s);\n'
+ '        }\n'
+ '        overlay.appendChild(grid);\n'
+ '        overlay.addEventListener("click", function(e) { if (e.target === overlay) closeOverview(); });\n'
+ '        document.body.appendChild(overlay);\n'
+ '      }\n'
+ '\n'
+ '      function closeOverview() {\n'
+ '        overviewOpen = false;\n'
+ '        var el = document.getElementById("overview-overlay");\n'
+ '        if (el) el.remove();\n'
+ '      }\n'
+ '\n'
// Dark mode
+ '      function initDarkMode() {\n'
+ '        var stored = localStorage.getItem("slide-dark-mode");\n'
+ '        if (stored === "true") document.body.classList.add("dark");\n'
+ '        else if (stored === null && window.matchMedia("(prefers-color-scheme: dark)").matches) document.body.classList.add("dark");\n'
+ '      }\n'
+ '\n'
+ '      function toggleDark() {\n'
+ '        document.body.classList.toggle("dark");\n'
+ '        localStorage.setItem("slide-dark-mode", document.body.classList.contains("dark"));\n'
+ '      }\n'
+ '\n'
// Spotlight
+ '      function toggleSpotlight() {\n'
+ '        spotlightOn = !spotlightOn;\n'
+ '        spotlightEl.classList.toggle("active", spotlightOn);\n'
+ '      }\n'
+ '\n'
// Help
+ '      function toggleHelp() {\n'
+ '        helpOpen = !helpOpen;\n'
+ '        helpEl.classList.toggle("active", helpOpen);\n'
+ '      }\n'
+ '\n'
// Presenter
+ '      function openPresenterWindow() {\n'
+ '        if (isPresenter) return;\n'
+ '        var url = location.pathname + "?presenter=true#" + (current + 1);\n'
+ '        window.open(url, "presenter", "width=1100,height=700");\n'
+ '      }\n'
+ '\n'
+ '      function initPresenter() {\n'
+ '        document.body.classList.add("presenter");\n'
+ '        var ui = document.createElement("div");\n'
+ '        ui.id = "presenter-ui";\n'
+ '        ui.innerHTML = \'<div class="presenter-header">\'\n'
+ '          + \'<div id="presenter-timer">00:00:00</div>\'\n'
+ '          + \'<div id="presenter-counter-p"></div>\'\n'
+ '          + \'</div>\'\n'
+ '          + \'<div class="presenter-body">\'\n'
+ '          + \'<div class="presenter-current"><div class="presenter-current-inner" id="p-current"></div></div>\'\n'
+ '          + \'<div class="presenter-sidebar">\'\n'
+ '          + \'<div class="presenter-next"><div class="presenter-label">Next</div><div class="presenter-next-content" id="p-next"></div></div>\'\n'
+ '          + \'<div class="presenter-notes"><div class="presenter-label">Notes</div><div class="presenter-notes-content" id="p-notes"></div></div>\'\n'
+ '          + \'</div></div>\';\n'
+ '        document.body.appendChild(ui);\n'
+ '        var start = Date.now();\n'
+ '        setInterval(function() {\n'
+ '          var elapsed = Date.now() - start;\n'
+ '          var h = Math.floor(elapsed / 3600000);\n'
+ '          var m = Math.floor((elapsed % 3600000) / 60000);\n'
+ '          var s = Math.floor((elapsed % 60000) / 1000);\n'
+ '          document.getElementById("presenter-timer").textContent =\n'
+ '            String(h).padStart(2,"0") + ":" + String(m).padStart(2,"0") + ":" + String(s).padStart(2,"0");\n'
+ '        }, 1000);\n'
+ '        updatePresenter();\n'
+ '      }\n'
+ '\n'
+ '      function updatePresenter() {\n'
+ '        if (!isPresenter) return;\n'
+ '        var pCur = document.getElementById("p-current");\n'
+ '        var pNxt = document.getElementById("p-next");\n'
+ '        var pNotes = document.getElementById("p-notes");\n'
+ '        var pCounter = document.getElementById("presenter-counter-p");\n'
+ '        if (!pCur) return;\n'
+ '        pCur.innerHTML = slides[current].querySelector(".slide-inner").innerHTML;\n'
+ '        pNxt.innerHTML = current + 1 < total\n'
+ '          ? slides[current + 1].querySelector(".slide-inner").innerHTML\n'
+ '          : \'<p style="color:var(--color-muted)">End of presentation</p>\';\n'
+ '        pNotes.textContent = slideNotes[current] || "No notes for this slide.";\n'
+ '        pCounter.textContent = (current + 1) + " / " + total;\n'
+ '      }\n'
+ '\n'
// Keyboard
+ '      document.addEventListener("keydown", function(e) {\n'
+ '        if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;\n'
+ '        var key = e.key;\n'
+ '        if (helpOpen && key !== "Escape" && key !== "?") return;\n'
+ '        if (overviewOpen && key !== "Escape" && key !== "g" && key !== "G") {\n'
+ '          if (key === "ArrowRight") { e.preventDefault(); }\n'
+ '          if (key === "ArrowLeft") { e.preventDefault(); }\n'
+ '          return;\n'
+ '        }\n'
+ '        switch (key) {\n'
+ '          case "ArrowRight": case " ": e.preventDefault(); next(); break;\n'
+ '          case "ArrowLeft": e.preventDefault(); prev(); break;\n'
+ '          case "Home": e.preventDefault(); go(0, "forward"); break;\n'
+ '          case "End": e.preventDefault(); go(total - 1, "backward"); break;\n'
+ '          case "g": case "G": e.preventDefault(); overviewOpen ? closeOverview() : openOverview(); break;\n'
+ '          case "d": case "D": toggleDark(); break;\n'
+ '          case "z": case "Z": toggleSpotlight(); break;\n'
+ '          case "p": case "P": openPresenterWindow(); break;\n'
+ '          case "?": toggleHelp(); break;\n'
+ '          case "Escape":\n'
+ '            if (overviewOpen) closeOverview();\n'
+ '            else if (helpOpen) toggleHelp();\n'
+ '            else if (spotlightOn) toggleSpotlight();\n'
+ '            break;\n'
+ '        }\n'
+ '      });\n'
+ '\n'
// Touch
+ '      var touchStartX = 0;\n'
+ '      document.addEventListener("touchstart", function(e) { touchStartX = e.touches[0].clientX; });\n'
+ '      document.addEventListener("touchend", function(e) {\n'
+ '        var dx = e.changedTouches[0].clientX - touchStartX;\n'
+ '        if (Math.abs(dx) > 50) { dx < 0 ? next() : prev(); }\n'
+ '      });\n'
+ '\n'
// Hash
+ '      window.addEventListener("hashchange", function() {\n'
+ '        var h = parseInt(location.hash.slice(1), 10);\n'
+ '        if (h >= 1 && h <= total && h - 1 !== current) go(h - 1, h - 1 > current ? "forward" : "backward");\n'
+ '      });\n'
+ '\n'
// Broadcast sync
+ '      if (channel) channel.onmessage = function(e) {\n'
+ '        syncing = true;\n'
+ '        if (e.data.slide !== current) go(e.data.slide, e.data.slide > current ? "forward" : "backward");\n'
+ '        if (e.data.fragments !== undefined) { fragState[current] = e.data.fragments; updateFragments(); }\n'
+ '        syncing = false;\n'
+ '      };\n'
+ '\n'
// Mouse for spotlight
+ '      document.addEventListener("mousemove", function(e) {\n'
+ '        if (spotlightOn) {\n'
+ '          spotlightEl.style.setProperty("--spotlight-x", e.clientX + "px");\n'
+ '          spotlightEl.style.setProperty("--spotlight-y", e.clientY + "px");\n'
+ '        }\n'
+ '      });\n'
+ '\n'
// Init
+ '      initDarkMode();\n'
+ '      go(0, "forward");\n'
+ '      var hash = parseInt(location.hash.slice(1), 10);\n'
+ '      if (hash >= 1 && hash <= total) go(hash - 1, "forward");\n'
+ '      if (isPresenter) initPresenter();\n'
+ '    })();\n';
}

// --- Main ---
const slidesRaw = fs.readFileSync(slidesPath, 'utf8');
const themeRaw = fs.readFileSync(themePath, 'utf8');

const theme = parseTheme(themeRaw);
const slides = parseSlides(slidesRaw);

const html = buildHtml(slides, theme);
fs.writeFileSync(outPath, html, 'utf8');

console.log('Built ' + outPath + ' \u2014 ' + slides.length + ' slides');
