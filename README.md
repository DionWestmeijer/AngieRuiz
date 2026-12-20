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

- Een schone publicatiemap zonder `build.mjs` en `README.md` genereren (bijv. voor Cloudflare Pages of GitHub Pages):

```bash
# Voor het hoofddomein (angieruizconsulting.com)
node build.mjs --out=dist --base=/

# Voor GitHub Pages onder een subpad
node build.mjs --out=dist --base=/AngieRuiz/
```

## Publicatie

- **Cloudflare Pages (`angieruizconsulting.com`):** gebruik `node build.mjs --out=dist --base=/` als build-commando en `dist` als output-directory (of koppel de repository aan Cloudflare Pages).
- **GitHub Pages:** `.github/workflows/static.yml` draait automatisch `node build.mjs --check` en publiceert uitsluitend `dist/` met `--base=/AngieRuiz/`.
