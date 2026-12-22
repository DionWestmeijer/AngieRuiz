# Portfolio Angie Paola Ruiz Tapias

Statische drietalige portfoliowebsite (`ES` / `EN` / `NL`) zonder runtime-dependencies.

## Ontwikkelen en bouwen

Vereist **Node.js 20 of hoger**.

- Inhoud, teksten en lijsten aanpassen: bewerk `translations.js`. Elke tekst staat daar in het Spaans, Engels en Nederlands. Alleen `build.mjs` leest dit bestand; bezoekers laden het niet.
- Vormgeving of interactie aanpassen: bewerk `styles.css` of `app.js`.
- De HTML-bestanden zijn gegenereerd: pas ze niet met de hand aan, maar bouw ze opnieuw. Dit schrijft `index.html`, `en/index.html`, `nl/index.html`, `404.html`, `sitemap.xml` en `_headers`:

```bash
node build.mjs
```

- Controleren of alle media aanwezig zijn, geen vertaling ontbreekt, alle interne links kloppen en de gegenereerde bestanden actueel zijn (ook gebruikt in GitHub Actions):

```bash
node build.mjs --check
```

- Een schone publicatiemap genereren, met alleen de bestanden die bezoekers nodig hebben. De map wordt eerst volledig gewist en moet daarom binnen het project liggen en met `dist` beginnen (bijv. `dist` of `dist-test`):

```bash
node build.mjs --out=dist
```

## Publicatie

De site staat alleen op **Cloudflare Workers Static Assets** (`angieruizconsulting.com`); de configuratie staat in `wrangler.jsonc`. Bouw eerst `dist/` en rol daarna uit:

```bash
node build.mjs --check && node build.mjs --out=dist
npx wrangler deploy
```

GitHub Actions (`.github/workflows/check.yml`) controleert bij elke push alleen of de build klopt; via GitHub wordt niets gepubliceerd.
