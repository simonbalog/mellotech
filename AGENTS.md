## Project

Mellotech is a static HTML/CSS website for a student rocket development team.

- No build step, no framework runtime.
- Main pages: `index.html`, `obc.html`, `join.html`, `discord.html`.
- Shared styles: `styles.css`.
- Static assets: `assets/`.

## Development

Preview locally:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Editing rules

- Keep pages as plain HTML/CSS/vanilla JS only.
- Use relative asset paths (`./assets/...`, `./styles.css`) so the site works on root domains and subpath hosting.
- Keep the visual style clean, technical, and readable on mobile.
- When updating OBC information, use the verified project sources from `/home/balogi/obc-2.0` (README, docs/bringup.md, docs/bom-final.*, manufacturing README). Do not invent hardware status.
- Preserve contact details unless the user asks to change them: bedrich.brezina09@gmail.com, simon.balog@spseol.cz, https://discord.gg/NTPgKwrTaH.

## Deployment

- GitHub Pages: `.github/workflows/deploy.yml` copies static files into `_site/` and deploys.
- GitLab Pages: `.gitlab-ci.yml` copies static files into `public/`.
