# Muhammad Zaid Al Nahhas — Portfolio

Personal site: AI & product engineering on the main page, graphic design on its own page.
Live at https://zaed25.github.io/cv/ (GitHub Pages, no build step).

## Pages

| File | What it is |
|---|---|
| `index.html` | Main portfolio: experience, AI systems, apps & products, skills, education, academic work |
| `films.html` | AI film production (brand films and short films), moved off the main page to keep it focused on engineering |
| `design.html` | Design work (identities, logos, event branding, thumbnails, social media) with filters |
| `styles.css` | One stylesheet for all pages (design tokens at the top) |
| `main.js` | Nav, reveal-on-scroll, lightbox, project-file viewer, YouTube facade, design filters, hero animation |
| `index.legacy.html` | The previous version of the site, kept for reference — delete when no longer needed |

## Run locally

```bash
python3 -m http.server 8765
```

Then open http://localhost:8765.

## Editing content

- **Project files** (PDFs, notebooks) for the "Report ↗" buttons: the `window.PROJECT_FILES` list at the bottom of `index.html`.
- **App screenshots**: `assets/apps/`. Fartaʿu (فارتعوا) screenshots have private names blurred; the last three open only in the lightbox (`phone-extra`).
- **Design work**: `assets/design/` (WebP, max 1600px). Each project is a `<section class="project-block" data-cat="…">` in `design.html`; `data-cat` drives the filters.
- Any element with `data-gallery="name"` opens in the lightbox, grouped by name.

## Contact

- Email: alnahhaszaed25@gmail.com
- LinkedIn: [mhd-zaid-al-nahhas](https://www.linkedin.com/in/mhd-zaid-al-nahhas)
- GitHub: [Zaed25](https://github.com/Zaed25)
