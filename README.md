# Portfolio: Dhairya Oza

My personal site, built as a VS Code window in the Tokyo Night theme. The explorer
lists the page's sections as files, the tab and breadcrumb follow whichever one you
are reading, and the status bar reports the open file's language.

**Live:** [dhairyaoza007.netlify.app](https://dhairyaoza007.netlify.app)

Angular 20, zoneless change detection, server-side rendering, Netlify. No UI framework
and no 3D dependency.

---

## What is in it

One page, eight sections, each presented as a file in the explorer:

| File | Section |
| --- | --- |
| `home.tsx` | Name, positioning, pitch, headline metrics |
| `about.md` | What the work is |
| `experience.ts` | Halma plc, Halma intern, Barclays |
| `projects.json` | 19 projects with filters, live demos and source links |
| `open-source.md` | 5 maintained packages, and 162 pull requests merged upstream |
| `skills.yaml` | Seven groups, AI and LLM systems first |
| `education.log` | Degree and recognition |
| `contact.css` | Email, phone, LinkedIn, GitHub, resume |

Clicking a file scrolls to its section. An `IntersectionObserver` tracks which section
is in view and drives the active file, the tab and the breadcrumb, so the chrome always
reports where you are.

### Quick open

`Cmd/Ctrl+K` or `Cmd/Ctrl+P` opens a command palette over the window, and the search
control in the title bar opens the same thing. It does subsequence matching the way an
editor's quick open does, so `vo` finds `voiceagent`. Arrow keys move, Enter goes,
Escape dismisses. It reaches every section, all 19 projects, the outbound links and the
three themes. `Cmd/Ctrl+B` toggles the explorer, as it does in VS Code.

### The editor chrome

The window is three fixed bands around one scrolling region: title bar and menu bar on
top, status bar at the bottom, and `.content` in between as the only thing that scrolls.
That is what makes it read as an editor rather than a page with a header.

The activity bar carries the explorer toggle and the outbound links. Below 860px the
explorer floats over the editor instead of squeezing it, and starts closed.

### Tokyo Night

Every colour comes from the real Tokyo Night palette, defined once as custom properties
in [`src/styles.css`](src/styles.css). Nothing else in the project hardcodes a colour,
so a different theme is that one block.

Three variants ship: **Tokyo Night**, **Tokyo Night Storm** and **Tokyo Night Day**, the
light one. Click the theme name in the status bar to cycle, or pick one from the command
palette. The choice is kept in `localStorage` and applied by a small inline script in
`index.html` before first paint, so a returning visitor never sees the dark theme flash
before the light one loads. `--tn-fg-bright` is the token that inverts between them;
nothing hardcodes `#fff`.

Section headings are written as code in the language of their file: `const experience = [`
for the TypeScript file, `"projects": [` for the JSON one, `.lets-talk {` for the CSS one.
Angular strips whitespace between elements, so the tokens in those headings are separated
with `&nbsp;` rather than plain spaces.

### Typography

JetBrains Mono for the chrome, headings, labels, tags and metrics. Inter for long prose,
because nineteen project blurbs and ten experience bullets are harder to read set in
monospace. Both load from Google Fonts with `display=swap`.

### Rendering

SSR with prerendering, so the whole page is readable before any JavaScript runs. The
only browser-only work is the section observer, the status-bar clock and the initial
sidebar state, all guarded behind `isPlatformBrowser`.

### Zoneless

The app runs on `provideZonelessChangeDetection()`, so anything mutated outside a
template event is held in a **signal**: the active section, the project filter, the
sidebar state and the clock. Plain fields silently never re-render under zoneless
change detection, which is worth knowing before adding state here.

---

## Running it

```bash
npm install
npm start          # dev server on http://localhost:4200
```

```bash
npm run build      # production build and prerender into dist/
npm test           # Karma unit tests
```

To preview the static output the way Netlify serves it, or to run the Express server:

```bash
npx http-server dist/portfolio-dhairya/browser -p 4321   # static, as deployed
npm run serve:ssr:portfolio-dhairya                      # SSR server
```

Requires Node `^20.19`, `^22.12` or `>=24`.

---

## Layout

```
src/
  app/
    portfolio/
      portfolio.component.ts     # content data, editor state, lifecycle
      portfolio.component.html   # editor chrome and all seven sections
      portfolio.component.css    # layout (colours come from styles.css)
    app.config.ts                # zoneless change detection, hydration
    app.routes.server.ts         # prerender config
  index.html                     # title, meta, Open Graph, fonts, favicons
  styles.css                     # reset and the Tokyo Night palette
public/
  assets/Dhairya-Oza-Resume.pdf
  favicon.svg
  favicon.ico
```

Everything lives in one component. It is a single page, and splitting it across a dozen
files would cost more than it saves.

### Editing content

Projects, skills, experience and the explorer's file list are plain arrays at the top of
`portfolio.component.ts`. Add a project by pushing one object onto `projects`:

```ts
{
  name: 'project-name',
  category: 'ai',               // 'ai' | 'platform' | 'systems' | 'interactive'
  categoryLabel: 'AI & LLM Systems',
  blurb: 'What it is and why it exists.',
  stack: ['TypeScript', 'NestJS'],
  metric: '39 tests',           // optional, rendered in green
  code: 'https://github.com/...',
  live: 'https://...',          // optional
  liveLabel: 'Watch a call',    // optional, defaults to 'Live demo'
  featured: true,               // optional, draws the magenta top border
}
```

The category must match a key in `projectFilters` or the card will only appear under
"All". Experience bullets accept inline HTML and are bound with `[innerHTML]`, so
`<strong>` works inside them.

### Keeping the copy human

Two rules, and a test for the first.

A unit test asserts the rendered copy contains no em dashes or en dashes. Keep it that
way: use a comma, a colon or a full stop.

The prose is also scored against five heuristics for machine-written text: sentence-length
variation, density of concrete markers, stock-phrase density, typographic fingerprint, and
voice. Every section scores above 95 out of 100. If you rewrite a section, the things that
keep it there are real sentence-length variation (a four-word sentence next to a
forty-word one), numbers and names rather than abstractions, contractions, and writing in
the first person. Those are also just the properties of prose a person would want to
read.

---

## Deployment

Netlify builds from `main` using `netlify.toml`:

```toml
[build]
  command = "npm run build"
  publish = "dist/portfolio-dhairya/browser"

[[plugins]]
  package = "@netlify/angular-runtime"
```

---

## Contact

[ozadhairya73@gmail.com](mailto:ozadhairya73@gmail.com) ·
[LinkedIn](https://www.linkedin.com/in/dhairya-oza-7723b2200/) ·
[GitHub](https://github.com/Dhairya-007)
