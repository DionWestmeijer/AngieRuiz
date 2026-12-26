# Portfolio Angie Paola Ruiz Tapias

Statische drietalige portfoliowebsite (`ES` / `EN` / `NL`) zonder runtime-dependencies.

## Ontwikkelen en bouwen

Vereist **Node.js 20 of hoger**.

- Inhoud, teksten en lijsten aanpassen: bewerk `translations.js`. Elke tekst staat daar in het Spaans, Engels en Nederlands. Alleen `build.mjs` leest dit bestand; bezoekers laden het niet.
- Vormgeving of interactie aanpassen: bewerk `styles.css` of `app.js`.
- De HTML-bestanden zijn gegenereerd: pas ze niet met de hand aan, maar bouw ze opnieuw. Dit schrijft `index.html`, `en/index.html`, `nl/index.html`, `404.html`, `sitemap.xml`, `_headers`, `_redirects` en de contactbestanden `docs/*.vcf`:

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

## Goed om te weten

- **Zoekmachines** krijgen precies dezelfde inhoud als bezoekers, maar worden niet op browsertaal doorgestuurd en zien geen animaties: ze scrollen niet, dus alles moet meteen zichtbaar zijn. Het startscript in `build.mjs` herkent ze.
- **Adressen**: elke taal heeft één vast adres (`/`, `/en/` en `/nl/`). `_redirects` stuurt varianten zoals `/en` en `/index.html` daar blijvend naartoe. `_headers` regelt de beveiliging, de taal per pagina en hoe lang browsers bestanden bewaren. Dat laatste staat er per bestand, zodat een browser nooit onthoudt dat een nieuw bestand niet bestaat.
- **Lettertypen** in `fonts/` bevatten alleen wat de site gebruikt: West-Europese tekens, Bodoni Moda in gewicht 400–500 en Instrument Sans in 400–700 (beide cursief alleen in 400). Een ander gewicht of schrift vraagt een nieuw bestand. Geef dat een nieuwe naam, want browsers bewaren lettertypen een jaar.
- **Nog in te vullen** in `translations.js`: `cvlacUrl` (adres van het CvLAC-profiel) en `license` bij de opleiding Economista (nummer van de matrícula profesional). Zolang een veld leeg is, zien bezoekers er niets van; ingevuld verschijnt het vanzelf. Het blok met praktijkvoorbeelden (`cases`) verschijnt zodra elk project een `result` heeft.
- **Tijdlijn**: de vijf nieuwste functies staan open, de rest zit achter een knop. Het aantal staat in `build.mjs` (`VISIBLE_ROLES`).

## Publicatie

De site staat alleen op **Cloudflare Workers Static Assets** (`angieruizconsulting.com`); de configuratie staat in `wrangler.jsonc`. Bouw eerst `dist/` en rol daarna uit:

```bash
node build.mjs --check && node build.mjs --out=dist
npx wrangler deploy
```

GitHub Actions (`.github/workflows/check.yml`) controleert bij elke push naar `main` en elk pull request alleen of de build klopt; via GitHub wordt niets gepubliceerd.
