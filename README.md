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

- Een schone publicatiemap zonder `build.mjs` en `README.md` genereren. De map wordt eerst volledig gewist en moet daarom binnen het project liggen en met `dist` beginnen (bijv. `dist` of `dist-test`):

```bash
node build.mjs --out=dist --base=/
```

## Publicatie

De site staat alleen op **Cloudflare Workers Static Assets** (`angieruizconsulting.com`); de configuratie staat in `wrangler.jsonc`. Bouw eerst `dist/` en rol daarna uit:

```bash
node build.mjs --check && node build.mjs --out=dist --base=/
npx wrangler deploy
```

GitHub Actions (`.github/workflows/check.yml`) controleert bij elke push alleen of de build klopt; via GitHub wordt niets gepubliceerd.
