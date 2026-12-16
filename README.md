# Portfolio

Personal site for Redha Meddour. Static HTML and hand-written CSS. No client JavaScript, no framework, no analytics.

## Requirements

- GNU Make
- Python 3 only for the local file server used by `make dev`
- Bun only for `make check`

## Local development

Build the site and serve `dist/` on loopback:

```bash
make dev
```

Open `http://127.0.0.1:8080/`. This target copies `site/` to `dist/`, then runs Python's `http.server` on port 8080.

## Build

```bash
make build
make check
make clean
```

`make build` removes `dist/` and copies `site/` into it. `make check` scans `site/`, `README.md`, `Makefile`, and `.github/` for em dash characters and placeholder markers. It fails if a scan path is missing rather than passing silently.

## Deploy

The workflow in `.github/workflows/pages.yml` builds and publishes `dist/` on every push to `main`. It installs Bun 1.4.4, runs `make check` and `make build`, and uploads `dist/`.

1. Push the repository to GitHub.
2. Open Settings, then Pages.
3. Set Source to GitHub Actions.
4. Run the workflow or push to `main`.

### Other hosts

Use this build command:

```bash
make build
```

Set the publish directory to `dist`. `site/_headers` is used by Netlify and Cloudflare Pages. It sets a restrictive content security policy, denies framing, sets safe referrer and permissions policies, and caches HTML for revalidation while caching assets, fonts, and CSS for seven days.

GitHub Pages ignores `site/_headers`, but it still serves `site/404.html` and the static files.

## Structure

```text
site/
  index.html
  styles.css
  404.html
  robots.txt
  sitemap.xml
  _headers
  favicon.svg
  fonts/
  assets/
scripts/
  check.ts
Makefile
LICENSE
README.md
```

## Notes

- The palette and type scale are fixed in `site/styles.css`.
- Fonts are self-hosted subsets: Newsreader and IBM Plex Sans, both under the SIL Open Font License.
- The site is dark only. There is no theme toggle by design.
- Canonical and social metadata point to `https://redhaiwnl.github.io/`.
