# Portfolio handoff — Jaden Rones

This is a **static HTML/CSS website**; it does not require a build command. Open `index.html` to preview locally. `style.css` controls site-wide design, and `assets/` stores photos and screenshots.

## How to take ownership and edit without this chat

1. Unzip the portfolio into a folder on your computer.
2. Create a new GitHub repository (e.g. `jaden-portfolio`) and upload/push the contents **of the `jaden-portfolio` folder** (not the ZIP and not the parent folder).
3. Import that repository into **Vercel** or **Netlify** as a static website. Use no framework/build command. The published URL will update when you push changes to the connected branch.
4. Open the repository folder in **Cursor** or VS Code. You can ask Cursor to edit pages, preview them locally, and commit your changes. Check the diff and test the site before publishing.
5. If you want a visual editor rather than coding in Cursor, consider rebuilding or importing the content in a website builder. Since this portfolio is plain HTML, most no-code builders will not automatically convert the design into editable native components.

## Suggested instructions for Cursor

> You are editing my personal portfolio, a static HTML/CSS site. Maintain the minimalist corporate-coastal look: ivory background, deep navy text, thoughtful typography, and restrained photography. Keep my tone direct, warm, and natural—no generic AI slogans or exaggeration. Preserve working navigation and responsiveness. Before you change a case study, distinguish shipped outcomes from prototypes, pilot activity, forecasts, and ideas. Never publish internal LPL screens or confidential research. After every change, summarize which files changed and how to preview and deploy them.

## Main pages

- `index.html` — home
- `about.html` — personal story, life outside school, Toolkit link
- `work.html` — selected projects
- `lpl.html` — detailed LPL PM case study
- `unicircle.html` — founder and product discovery case study
- `trust-will.html` — product marketing case study
- `women-in-tech.html` — co-founder and community leadership
- `toolkit.html` — interactive skills page
- `style.css` — all styling
- `assets/` — approved visuals

## Content caution

- The LPL dashboard was a **prototype**, not a launched production feature. Time savings were **projected**, not measured after release.
- Some employer work is proprietary. The LPL presentation photo used in the case study is a redacted version.
- Avoid publishing unredacted documents, private STAR notes, or confidential investor materials.
- The contact email and phone are public in `index.html`; remove the phone number if you no longer want it published.
- Add resume and LinkedIn links only when you have approved public URLs/files.

## Local preview

In a terminal at the portfolio folder: `python3 -m http.server 8000`. Open `http://localhost:8000` in your browser. Or use the VS Code Live Server extension.
