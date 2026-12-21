# Portfolio Angie Paola Ruiz Tapias

Statische drietalige portfoliowebsite (`ES` / `EN` / `NL`) zonder runtime-dependencies.

## Ontwikkelen en bouwen

Vereist **Node.js 20 of hoger**.

- Inhoud, teksten en lijsten aanpassen: bewerk `translations.js`.
- Vormgeving of interactie aanpassen: bewerk `styles.css` of `app.js`.
- Alle gegenereerde bestanden (`index.html`, `en/index.html`, `nl/index.html`, `404.html`, `sitemap.xml`, `_headers`) opnieuw opbouwen en alle media valideren:

```bash
node build.mjs
```

- Controleren of alle media aanwezig zijn en de gegenereerde bestanden actueel zijn (ook gebruikt in GitHub Actions):

```bash
node build.mjs --check
```

- Een schone publicatiemap zonder `build.mjs` en `README.md` genereren (voor Cloudflare of GitHub Pages). De map wordt eerst volledig gewist en moet daarom binnen het project liggen en met `dist` beginnen (bijv. `dist` of `dist-test`):

```bash
# Voor het hoofddomein (angieruizconsulting.com)
node build.mjs --out=dist --base=/

# Voor GitHub Pages onder een subpad
node build.mjs --out=dist --base=/AngieRuiz/
```

## Publicatie

- **Cloudflare Workers Static Assets (`angieruizconsulting.com`):** configuratie staat in `wrangler.jsonc`. Bouw eerst `dist/` en rol daarna uit:

```bash
node build.mjs --check && node build.mjs --out=dist --base=/
npx wrangler deploy
```

- **GitHub Pages:** `.github/workflows/static.yml` draait automatisch `node build.mjs --check` en publiceert uitsluitend `dist/` met `--base=/AngieRuiz/`.
