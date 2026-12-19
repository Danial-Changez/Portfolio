# Portfolio

Source of [dchangez.com](https://dchangez.com), Danial Changez's one-page portfolio: an intro
with a small API console (`GET /me`, `/now`, `/contact`), then work and projects.

## Stack

- [Vite](https://vite.dev) and TypeScript in strict mode, no framework
- [Tailwind CSS v4](https://tailwindcss.com) through `@tailwindcss/vite`, plus hand-written CSS
- Prettier, ESLint, Stylelint and html-validate
- Node's built-in test runner

Nothing ships as a runtime dependency; every package in `package.json` is build tooling.

## Layout

- `index.html`: the page markup
- `src/main.ts`: the hero console, the theme toggle and the email link
  - The email address is assembled at runtime, so it never appears whole in the page source.
  - A clicked tab types its response in about 300 ms. Arrow keys and the first render show it
    at once. The box is held at the response's final height while it types, so the page below
    moves once.
  - The toggle saves its choice in `localStorage`. An inline script in `index.html` applies it
    before the first paint.
- `src/style.css`: Tailwind import, the fonts, the colour tokens (light, dark and high contrast,
  following the system theme unless the toggle overrides it), the spacing scale (`--space-1` to
  `--space-5`) and the page's component classes
  - On touch screens, text links get extra padding cancelled by negative margins, which enlarges
    the tap area without moving anything.
  - Links that open a new tab end in Lucide's `arrow-up-right`, drawn as a CSS mask.
- `public/`: files served as they are (`favicon.png`, `projects/`, `404.html`)
- `diagrams/`: PlantUML sources for diagram images in `public/projects/`, with the service logos
  they use in `diagrams/icons/` (Simple Icons, CC0)
- `test/`: checks that local links in `index.html` resolve (CI also greps the build for a plain
  email address)

File and class names are kebab-case.

## Development

Requires Node 24 (see `.nvmrc`).

```sh
npm ci
npm run dev      # dev server with hot reload
npm run build    # type-check, then build to dist/
npm run preview  # serve the production build locally
```

After editing a diagram, render it with PlantUML 1.2026.6 and Graphviz:

```sh
java -jar plantuml-1.2026.6.jar -tsvg -o "$PWD/public/projects" diagrams/*.puml
```

Checks, all of which CI runs on every pull request:

```sh
npm run format:check  # Prettier; `npm run format` rewrites the files
npm run lint          # ESLint
npm run lint:css      # Stylelint
npm run lint:html     # html-validate
npm test
```

## Deployment

Pushing to `main` runs `.github/workflows/ci.yml`, which publishes `dist/` to GitHub Pages once
every check passes. `dist/` is not committed. The custom domain is set in the repository's Pages
settings, so there is no `CNAME` file. Pages serves `404.html` for unknown paths, such as the old
`/resume.pdf`, and it redirects to the homepage.
