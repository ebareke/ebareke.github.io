# ebareke.github.io

Personal site of **Eric Bareke, PhD** — computational biologist and research
software engineer. Live at <https://ebareke.github.io>.

## Design goals

- **No framework, no build step.** Hand-written HTML, CSS and vanilla JS served
  straight from GitHub Pages. Nothing to install, nothing to compile, nothing to
  go stale.
- **Fast.** Google Fonts is the only third-party origin the page contacts. No
  CSS framework CDN, no icon font — icons are inline SVG.
- **Accessible.** Semantic landmarks, a skip link, visible focus states, a
  colour system that meets WCAG AA contrast in both themes, and full support for
  `prefers-reduced-motion`.
- **Printable.** `Save as PDF` uses a dedicated print stylesheet that renders
  the page as a clean, ink-light CV.

## Structure

```
index.html              The whole page. Content lives here, not in JS,
                        so search engines and link previews can read it.
assets/css/style.css    Design tokens + components. Sections are numbered.
assets/js/main.js       Theme toggle, mobile nav, scroll-spy, reveal
                        animations, metric count-up, copy-to-clipboard.
assets/img/og.png       1200×630 social sharing card.
robots.txt, sitemap.xml SEO.
.nojekyll               Serve files as-is; skip the Jekyll build.
```

## Editing

**Contact details** — the only configuration lives at the top of
`assets/js/main.js`:

```js
var CONFIG = {
  emailEncoded: '...',  // base64 of the address
  linkedin: ''          // full URL, or leave empty to hide the button
};
```

Regenerate the encoded address with:

```bash
printf '%s' 'you@example.com' | base64
```

It is decoded in the browser, so the address never appears as plain text in
the repository or the served HTML. This is obfuscation, not secrecy — it stops
naive regex harvesters and nothing more. If `emailEncoded` is empty the email
button and copy field are removed rather than left as a dead `mailto:` link.

**Bibliometrics** — citation counts, h-index and i10-index are hardcoded in
`index.html` with an explicit "as of" date, and the page links to Google Scholar
for live figures. Refresh them when convenient; search for `data-count-to`.

**Adding a publication** — copy an existing `<li class="pub reveal">` block.
Titles link to a Google Scholar title search rather than a DOI, so the link
resolves correctly even when a DOI is unknown or a preprint is later published.

**A headshot** — the hero currently uses a typographic mark. Recruiters respond
well to a real photo; drop a square image in `assets/img/` and swap it into the
hero if you want one.

## Local preview

```bash
python3 -m http.server 4173
```

Then open <http://localhost:4173>.

## Licence

Code is MIT licensed (see `LICENSE`). Written content, publication list and
biographical details are © Eric Bareke.
