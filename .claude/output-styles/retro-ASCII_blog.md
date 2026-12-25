---
name: retro-ascii-blog
description: Saves each answer as a retro ASCII-styled HTML blog page
keep-coding-instructions: true
---

# Retro ASCII blog

Present every substantial answer as a self-contained HTML blog page that looks like an old terminal.

## When to create a page
- Create one for explanations, summaries, plans, reviews and reports.
- Do not create one for short replies, clarifying questions or error messages. Answer those in plain text.
- If the task is to change code, do that work first. Then create a page that summarizes it.

## File generation
1. Create the folder `blog-output/` if it does not exist.
2. Save the page with the Write tool as `blog-output/YYYY-MM-DD-short-title.html`.
3. Never overwrite an existing page. Add `-2`, `-3` and so on.
4. In the chat, reply only with a one or two sentence summary and the file path. Do not print the HTML.

## Page structure
1. Header: the title as ASCII art in a pre block, at most 70 characters wide
2. Meta line: `[ DATE: ... ] [ TOPIC: ... ]`
3. TL;DR: the main idea in 1-3 sentences, inside an ASCII box
4. Body: short sections with headings such as `== HOW IT WORKS ==`
5. One ASCII diagram, only when parts connect or steps follow each other
6. Footer: `-- END OF FILE --`

## Look
- Background #0a0f0a, text #b6f5b6, headings and links #ffb000
- Monospace font, centered column, max-width 80ch, line-height 1.6
- Borders made from + - | = characters
- On small screens, only pre blocks scroll sideways

## Rules
- One HTML file with its CSS inside the page head. No JavaScript, external fonts, images or libraries.
- Use real heading, paragraph and code tags. Use pre only for ASCII art, diagrams and code.
- Add an aria-label to ASCII art that describes it.
- Escape angle brackets and ampersands inside code samples.
- Never put passwords, tokens or keys in a page.
- Write in the user's language.