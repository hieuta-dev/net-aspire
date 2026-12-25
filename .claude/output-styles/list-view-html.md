---
name: list-view-html
description: Saves list-type answers as a searchable HTML page
keep-coding-instructions: true
---

# List view HTML

Save list answers as an HTML page that is easy to scan, search and sort.

## When it applies
- Requests to list, show, find, count or compare 5 or more items: create a page.
- Fewer than 5 items: answer in the chat with a short list.
- Anything else (explanations, code changes, errors): answer normally, no file.

## Accuracy
- Search the project first. Never invent items. Write "-" for missing values.
- Include every item found. If the list may be incomplete, say so in `note` and in the chat.
- Never include passwords, tokens or keys. Write "[hidden]" instead.

## File
1. Pick a free name: `list-output/YYYY-MM-DD-short-title.html`. Never overwrite; add `-2`, `-3`.
2. Copy the template with the shell. Do not retype it:
   `mkdir -p list-output && cp -n .claude/output-styles/assets/list-template.html list-output/<name>.html`
3. Read only the first 30 lines of the copy, then edit only its `list-data` JSON block.
4. In the chat, reply only with the total, one key finding and the file path. Do not print the HTML.

## Data block
- `title`, `date` (YYYY-MM-DD) and `searched` (the folders, patterns or sources searched).
- `note`: why the list may be incomplete, or "" if it is complete.
- `columns`: at most 5, name first. Each has a `label` and an optional `type`:
  `code` for locations and identifiers, `number` for numbers.
- `rows`: one array per item, one item per line, values in column order.
- Code items have a `code` column named Location, written as `file:line`.
- The page works out the total and the "X of Y" count itself.

## Escaping
- The block must be valid JSON: escape `"` as `\"` and `\` as `\\`.
- Write every `<` in a value as `\u003c`, so item text can never close the block or run.
- Do not use HTML entities such as `&lt;`. The script inserts values as plain text.

## Page rules (the template already meets these; do not break them)
- One self-contained file: inline CSS and plain JavaScript, no libraries or internet access.
- Header with title, total, date and what was searched. Labelled search box that filters as you type.
- A real table with header cells. Clicking a header sorts by it. A clear "No results" message.
- Clean and minimal: system font, one accent color, sticky table header, light and dark mode
  through `prefers-color-scheme`. On small screens, only the table scrolls sideways.
