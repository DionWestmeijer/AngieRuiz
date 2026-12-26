#!/usr/bin/env node
/**
 * ================================================================
 *  BUILD SCRIPT — portfolio Angie Paola Ruiz Tapias
 * ================================================================
 *
 *  Vereist: Node.js 20+
 *
 *  Gebruik:
 *    node build.mjs              Werk de pagina's in de projectmap bij
 *    node build.mjs --check      Controleer media, teksten en links, en of de pagina's actueel zijn
 *    node build.mjs --out=dist   Bouw een schone publicatiemap (zonder build.mjs, translations.js en README)
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const LANGS = ['es', 'en', 'nl'];

// Parse CLI-opties
const args = process.argv.slice(2);
const CHECK_ONLY = args.includes('--check');
const outArg = args.find((a) => a.startsWith('--out='));
const OUT_DIR = outArg ? path.resolve(ROOT, outArg.slice(6)) : ROOT;
// Veiligheid: --out wordt eerst volledig gewist. Daarom alleen een map binnen het project
// waarvan de naam met "dist" begint (dist, dist-test, …): nooit de projectmap zelf,
// een bovenliggende map, een bronmap of een bestand.
if (outArg) {
  const relOut = path.relative(ROOT, OUT_DIR);
  if (!relOut || relOut.startsWith('..') || path.isAbsolute(relOut) || !/^dist[\w.-]*$/.test(relOut.split(path.sep)[0])) {
    console.error(`FOUT: --out moet een map binnen het project zijn die met "dist" begint (bv. --out=dist), niet "${outArg.slice(6)}".`);
    process.exit(1);
  }
  const current = fs.lstatSync(OUT_DIR, { throwIfNoEntry: false });
  if (current && !current.isDirectory()) {
    console.error(`FOUT: "${relOut}" bestaat al en is geen map. Kies een andere naam, want --out zou het wissen.`);
    process.exit(1);
  }
}

const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const exists = (rel) => fs.existsSync(path.join(ROOT, rel)) && fs.statSync(path.join(ROOT, rel)).isFile();
const hash8 = (rel) =>
  crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex').slice(0, 8);
const sha256B64 = (str) => crypto.createHash('sha256').update(str, 'utf8').digest('base64');
const fileSize = (rel) => {
  try {
    return fs.statSync(path.join(ROOT, rel)).size;
  } catch {
    return 0;
  }
};

// Laad translations.js als enige bron van waarheid
if (!exists('translations.js') || !exists('styles.css') || !exists('app.js')) {
  console.error('FOUT: Verplichte bronbestanden (translations.js, styles.css, app.js) ontbreken.');
  process.exit(1);
}

const trSource = read('translations.js');
const data = new Function(
  trSource +
    '\nreturn { SITE, translations, expertise, cases, experience, publications, publicationNotes, education, additionalEducation, courses };'
)();

const { SITE, translations, expertise, cases, experience, publications, publicationNotes, education, additionalEducation, courses } = data;
const SITE_URL = (SITE.siteUrl || 'https://angieruizconsulting.com').replace(/\/+$/, '');

// Tijdlijn: zoveel functies staan open, de oudere zitten achter een knop
const VISIBLE_ROLES = 5;
// Foto's: in deze breedtes staan ze klaar (naam-540w.webp enz., verhouding 3:4). Ze passen beeldpunt voor beeldpunt op de
// stappen in styles.css: schermen op 100, 125, 150 en 200%, telefoons op 2x, 2,625x, 2,8125x en 3x.
const PHOTO_WIDTHS = [480, 540, 630, 675, 720, 810, 960, 1080];
// De browser kiest een bestand op grond van de getoonde breedte. Die komt rechtstreeks uit styles.css (--w), want klopt
// de opgave niet met de opmaak, dan rekt hij een te klein bestand uit en wordt de foto wazig.
function photoSizes(cls) {
  const css = read('styles.css');
  const width = (text) => (text.match(new RegExp(`\\.${cls}\\{--w:(\\d+px)\\}`)) || [])[1];
  const steps = [...css.matchAll(/^@media \(max-width:(\d+)px\)\{(.*)\}$/gm)]
    .map(([, max, rules]) => [Number(max), width(rules)]).filter(([, w]) => w).sort((x, y) => x[0] - y[0]);
  const full = width(css.replace(/^@media.*$/gm, ''));
  if (!full || !steps.length) throw new Error(`Geen fotobreedte (--w) gevonden voor .${cls} in styles.css`);
  return [...steps.map(([max, w]) => `(max-width:${max}px) ${w}`), full].join(', ');
}
const PORTRAIT_SIZES = photoSizes('arch-media');
const PROFILE_SIZES = photoSizes('frame-media');

// ── 1. STRICTE VALIDATIE VAN ALLE BESTANDEN, REEKSEN EN VERTALINGEN ──
const validationErrors = [];
// De bestanden die de site gebruikt. Alleen deze gaan mee naar de publicatiemap, en buildHeaders() maakt er de bewaarregels van.
const siteFiles = new Set();
// Beginbytes per soort bestand: een leeg of verwisseld bestand valt zo op vóór het online staat
const SIGNATURES = { '.webp': /^RIFF....WEBP/s, '.jpg': /^\xff\xd8\xff/, '.png': /^\x89PNG/, '.pdf': /^%PDF-/, '.woff2': /^wOF2/ };
function requireFile(rel, ctx) {
  if (!exists(rel)) { validationErrors.push(`Ontbrekend bestand (${ctx}): ${rel}`); return; }
  siteFiles.add(rel);
  const start = fs.readFileSync(path.join(ROOT, rel)).subarray(0, 12).toString('latin1');
  const signature = SIGNATURES[path.extname(rel).toLowerCase()];
  if (!start || (signature && !signature.test(start))) validationErrors.push(`Leeg of verkeerd soort bestand (${ctx}): ${rel}`);
}

for (const f of [
  'styles.css',
  'app.js',
  'favicon.svg',
  'favicon.ico',
  'apple-touch-icon.png',
  'robots.txt',
  'fonts/bodoni-moda.woff2',
  'fonts/bodoni-moda-italic.woff2',
  'fonts/instrument-sans.woff2',
  'fonts/instrument-sans-italic.woff2',
  'fonts/OFL.txt',
  ...['angie-retrato', 'angie-auditorio'].flatMap((n) => [`images/${n}.jpg`, ...PHOTO_WIDTHS.map((w) => `images/${n}-${w}w.webp`)]),
]) {
  requireFile(f, 'basisasset');
}

for (const l of LANGS) {
  const ogImg = translations[l] && translations[l]['meta.ogImage'];
  if (!ogImg) validationErrors.push(`Ontbrekende meta.ogImage voor taal ${l}`);
  else requireFile(ogImg, `og-image (${l})`);
}

// Controleer dat alle talen exact dezelfde vertaalsleutels hebben
const baseKeys = Object.keys(translations.es || {}).sort();
for (const l of ['en', 'nl']) {
  const keys = Object.keys(translations[l] || {}).sort();
  const missing = baseKeys.filter((k) => !keys.includes(k));
  const extra = keys.filter((k) => !baseKeys.includes(k));
  if (missing.length) validationErrors.push(`Taal ${l} mist sleutels: ${missing.join(', ')}`);
  if (extra.length) validationErrors.push(`Taal ${l} heeft extra sleutels: ${extra.join(', ')}`);
}
// Een lege tekst mag alleen bij een voor- of achtervoegsel en bij de taalaanduiding van de boeken (in het Spaans overbodig)
for (const l of LANGS) {
  const empty = Object.entries(translations[l] || {}).filter(([k, v]) => !/(Prefix|Suffix|\.langNote)$/.test(k) && !String(v ?? '').trim());
  if (empty.length) validationErrors.push(`Lege tekst (${l}): ${empty.map(([k]) => k).join(', ')}`);
}

// Controleer dat elke tekst in de lijsten in alle drie de talen is ingevuld
// (`translated` bestaat alleen in EN en NL: de Spaanse titel staat al op de kaft)
function checkTexts(value, where) {
  if (!value || typeof value !== 'object') return;
  const need = where.endsWith('.translated') ? ['en', 'nl'] : LANGS;
  if (need.some((l) => l in value)) {
    for (const l of need) {
      if (typeof value[l] !== 'string' || !value[l].trim()) validationErrors.push(`Tekst ontbreekt (${l}): ${where}`);
    }
    return;
  }
  for (const [key, child] of Object.entries(value)) checkTexts(child, `${where}.${key}`);
}
for (const [name, list] of Object.entries({ expertise, cases, experience, publications, publicationNotes, education, additionalEducation, courses })) {
  checkTexts(list, name);
}

// Controleer cv's en miniaturen
if (SITE.cvUrl) requireFile(SITE.cvUrl, 'Spaans cv');
if (SITE.cvThumb) requireFile(SITE.cvThumb, 'Spaanse cv-miniatuur');
if (SITE.cvEnUrl) requireFile(SITE.cvEnUrl, 'Engels cv');
if (SITE.cvEnThumb) requireFile(SITE.cvEnThumb, 'Engelse cv-miniatuur');
if (SITE.contactPhoto) requireFile(SITE.contactPhoto, 'foto bij het contactbestand');

// Controleer alle boeken, PDF's en volledige paginareeksen (01.webp .. NN.webp)
for (const [idx, pub] of publications.entries()) {
  if (SITE.bookDownloads && pub.pdf) requireFile(pub.pdf, `boek-PDF #${idx + 1}`);
  if (pub.folder && pub.pages) {
    for (let p = 1; p <= pub.pages; p++) {
      const fn = `libros/${pub.folder}/${String(p).padStart(2, '0')}.webp`;
      requireFile(fn, `boekpagina ${pub.folder}`);
    }
    const dirPath = path.join(ROOT, 'libros', pub.folder);
    if (fs.existsSync(dirPath)) {
      const actual = fs.readdirSync(dirPath).filter((f) => f.endsWith('.webp')).length;
      if (actual !== pub.pages) {
        validationErrors.push(`Map libros/${pub.folder} bevat ${actual} WebP-bestanden, maar translations.js vermeldt ${pub.pages}.`);
      }
    }
    const skipped = new Set(pub.skippedPdfPages || []);
    if (pub.officialPages !== pub.pages + skipped.size || [...skipped].some((p) => !(p >= 1 && p <= pub.officialPages))) {
      validationErrors.push(`Boek ${pub.folder}: officialPages (${pub.officialPages}) is niet pages (${pub.pages}) plus skippedPdfPages (${skipped.size}).`);
    }
  }
}

if (validationErrors.length) {
  console.error('BUILD AFGEBROKEN — validatiefouten:\n' + validationErrors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}

// Actuele bestandsgroottes vanaf schijf (enige waarheid voor HTML-output)
const actualCvSize = SITE.cvUrl ? fileSize(SITE.cvUrl) : 0;
const actualCvEnSize = SITE.cvEnUrl ? fileSize(SITE.cvEnUrl) : 0;
const pubSizes = publications.map((p) => (p.pdf ? fileSize(p.pdf) : 0));

// Deterministische lastmod-datum uit git (wijzigt alleen bij echte bronwijzigingen)
function getLastMod() {
  try {
    const out = execFileSync(
      'git',
      ['log', '-1', '--format=%cs', '--', 'translations.js', 'styles.css', 'app.js', 'build.mjs'],
      { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }
    )
      .toString('utf8')
      .trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(out)) return out;
  } catch {}
  const maxMtime = Math.max(
    ...['translations.js', 'styles.css', 'app.js', 'build.mjs'].map((f) => fs.statSync(path.join(ROOT, f)).mtimeMs)
  );
  return new Date(maxMtime).toISOString().slice(0, 10);
}
const LAST_MOD = getLastMod();

// Cache-busting versies
const vCss = hash8('styles.css');
const vApp = hash8('app.js');

const ICONS = {
  consult: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="17" cy="9.5" r="2.4"/><path d="M15.8 14.2c2.3-.1 4.1 1.3 4.7 4.3"/>',
  projects: '<path d="M12 20v-8"/><path d="M12 12c0-4 2.7-6.5 7-6.5 0 4.2-2.8 6.5-7 6.5Z"/><path d="M12 14.5C12 11.3 9.9 9.5 5 9.5c0 3.4 2.2 5 7 5Z"/><path d="M7.5 20h9"/>',
  procurement: '<rect x="5.5" y="3.5" width="13" height="17" rx="1.6"/><path d="M9 8.5h6M9 12h6M9 16l1.8 1.7 3.7-3.7"/>',
  teaching: '<path d="M3.5 6.5c2.8-1 5.6-1 8.5 1 2.9-2 5.7-2 8.5-1V18c-2.8-1-5.6-1-8.5 1-2.9-2-5.7-2-8.5-1Z"/><path d="M12 7.5V19"/>',
  research: '<path d="M4 20h16"/><path d="M7 17v-5M11.5 17V7M16 17v-8"/>',
  marketing: '<path d="M4 10v4a1 1 0 0 0 1 1h2l5 4V5L7 9H5a1 1 0 0 0-1 1Z"/><path d="M16 9a4 4 0 0 1 0 6M18.6 6.5a7.5 7.5 0 0 1 0 11"/>',
};
const COVERS = ['var(--cover-1)', 'var(--cover-2)', 'var(--cover-3)'];
const LANG_NATIVE = { es: 'Español', en: 'English', nl: 'Nederlands' };

function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
}
function svg(paths, sw = 1.5) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}
// Decimale SI-eenheden (1000 bytes = 1 KB, 1.000.000 bytes = 1 MB)
function formatBytes(bytes, lang) {
  if (!bytes) return '';
  if (bytes < 1000000) return `${Math.max(1, Math.round(bytes / 1000))} KB`;
  return `${(bytes / 1000000).toLocaleString(lang, { maximumFractionDigits: 1 })} MB`;
}
function pageUrlFor(lang) {
  return lang === 'es' ? `${SITE_URL}/` : `${SITE_URL}/${lang}/`;
}

// Scheidingspunt (·): dankzij de vaste spatie begint hij nooit een regel. In Instrument Sans is de punt maar
// 0,1em breed; de smalle vaste spaties (U+202F) geven hem lucht. Koppen in Bodoni en regels met letterafstand
// hebben die al en gebruiken DOT_TIGHT.
const DOT = '&nbsp;&#8239;·&#8239; ';
const DOT_TIGHT = '&nbsp;· ';

// Lopende tekst: scheidingspunten als hierboven, een getal blijft bij zijn eenheid, twee jaartallen ("2025 en 2026")
// blijven bij elkaar en korte samenstellingen (co-authored, on-site, hands-on) breken niet op het koppelteken.
const glue = (html, dot = DOT) =>
  html
    .replace(/ · /g, dot)
    .replace(/(\d(?:e|th|rd)?) (h|horas|hours|uur|hectáreas|hectare|semester)\b/g, '$1&nbsp;$2')
    .replace(/\b(\d{4}) (y|and|en) (\d{4})\b/g, '$1&nbsp;$2&nbsp;$3')
    .replace(/\b(?:co|on|in|hands)-[a-z]+/gi, '<span class="nw">$&</span>');

// Inline-scripts staan hier leesbaar en komen als één regel in de pagina (elke regel eindigt dus op ; , { of }).
const oneLine = (code) =>
  code
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('//'))
    .join('');

// Startscript in <head> van elke taalpagina; loopt vóór de eerste weergave.
const HEAD_INIT_SCRIPT = oneLine(String.raw`
  (function(){
    var r=document.documentElement,t,sl,sy;
    r.classList.remove('no-js');
    // Opgeslagen thema direct toepassen
    try{t=localStorage.getItem('ar-portfolio-theme');sl=localStorage.getItem('ar-portfolio-lang');}catch(e){}
    try{sy=sessionStorage.getItem('ar-portfolio-scroll');}catch(e){}
    if(t==='light'||t==='dark')r.setAttribute('data-theme',t);
    // Zoekmachines en linkvoorbeelden: zelfde inhoud, maar niet doorsturen en geen animaties (ze scrollen niet).
    // Telefoons van het merk Cubot hebben ook "bot" in hun naam, maar daar zit gewoon een bezoeker achter.
    var bot=/bot|crawl|spider|slurp|preview|facebookexternalhit|inspectiontool|googleother/i.test(navigator.userAgent.replace(/cubot/ig,''));
    if(bot)r.setAttribute('data-bot','');
    // Taal: 1) ?lang= (alleen dit bezoek, overige parameters blijven), 2) eerder gekozen taal, 3) browsertaal.
    // De laatste twee gelden alleen op / en niet voor zoekmachines, bij klikken binnen de site of bij de terugknop:
    // wie na een taalwissel teruggaat, wil de Spaanse pagina zien.
    if(location.protocol!=='file:'){
      var b=r.getAttribute('data-base')||'',sp=null,q=null;
      try{sp=new URLSearchParams(location.search);q=sp.get('lang');}catch(e){}
      var go=function(l){
        var u=b+(l==='es'?(b?'':'./'):l+'/');
        if(sp){sp.delete('lang');var qs=sp.toString();if(qs)u+='?'+qs;}
        location.replace(u+location.hash);
      };
      if(q==='es'||q==='en'||q==='nl'){if(q!==r.lang)go(q);}
      else if(r.lang==='es'&&!bot&&!(performance.navigation&&performance.navigation.type===2)&&(!document.referrer||document.referrer.indexOf(location.origin)!==0)){
        if(sl==='en'||sl==='nl'){go(sl);}
        else if(!sl){
          var ls=navigator.languages&&navigator.languages.length?navigator.languages:(navigator.language?[navigator.language]:[]),pick='';
          for(var i=0;i<ls.length;i++){
            var c=String(ls[i]).toLowerCase().slice(0,2);
            if(c==='es'||c==='en'||c==='nl'){pick=c;break;}
          }
          if(!pick&&ls.length)pick='en';
          if(pick&&pick!=='es')go(pick);
        }
      }
    }
    // Laadt app.js niet (haperende verbinding), dan doet de menuknop niets: toon het menu van de versie zonder JavaScript
    addEventListener('error',function(e){if(e.target.tagName==='SCRIPT')r.classList.add('no-js');},true);
    // Openingsanimatie: niet bij "minder beweging" en niet na een taalwissel
    if(!bot&&!sy&&!matchMedia('(prefers-reduced-motion:reduce)').matches)r.classList.add('motion');
  })();`);

// Teksten van de 404-pagina die het script nodig heeft: EN en NL (Spaans staat in de HTML)
const errorTexts = Object.fromEntries(
  ['en', 'nl'].map((l) => [l, ['title', 'heading', 'text', 'home'].map((k) => translations[l][`error.${k}`])])
);

// Startscript van 404.html: past het thema toe en kiest de taal, eerst uit het adres (/en/… of /nl/…,
// dus niet /enlace-roto) en anders de eerder gekozen taal. In EN/NL toont de pagina alleen die taal.
const ERR_INIT_SCRIPT = oneLine(String.raw`
  (function(){
    var r=document.documentElement,m=/^\/(en|nl)(\/|$)/.exec(location.pathname),t,l;
    try{t=localStorage.getItem('ar-portfolio-theme');l=localStorage.getItem('ar-portfolio-lang');}catch(e){}
    if(t==='light'||t==='dark')r.setAttribute('data-theme',t);
    if(m)l=m[1];
    if(l!=='en'&&l!=='nl')return;
    r.lang=l;
    var T=${JSON.stringify(errorTexts)}[l];
    addEventListener('DOMContentLoaded',function(){
      var home=document.getElementById('homeLink');
      document.title=T[0]+${JSON.stringify(` · ${SITE.authorName}`)};
      document.querySelector('h1').innerHTML=T[1];
      [].forEach.call(document.querySelectorAll('p[lang]'),function(p){
        if(p.lang==='es'){p.lang=l;p.textContent=T[2];}else p.hidden=true;
      });
      home.textContent=T[3];
      home.href='/'+l+'/';
    });
  })();`);

function buildJsonLd(lang, t) {
  const sameAs = [SITE.linkedinUrl, SITE.instagramUrl, SITE.blogUrl, SITE.orcidUrl].filter(Boolean);
  const booksGraph = publications.map((b, i) => {
    const authors = (b.authors || [SITE.authorName]).map((name) =>
      name === SITE.authorName ? { '@id': `${SITE_URL}/#angie` } : { '@type': 'Person', name }
    );
    return {
      '@type': 'Book',
      '@id': `${SITE_URL}/#${b.id || `book-${i + 1}`}`,
      name: b.title,
      ...(b.subtitle ? { alternativeHeadline: b.subtitle } : {}),
      ...(b.summary ? { description: b.summary[lang] } : {}),
      ...(b.folder ? { image: `${SITE_URL}/libros/${b.folder}/01.webp` } : {}),
      isbn: b.isbn,
      datePublished: b.year,
      inLanguage: 'es',
      numberOfPages: b.officialPages || b.pages,
      bookFormat: 'https://schema.org/EBook',
      publisher: { '@type': 'Organization', name: b.publisher },
      author: authors,
      url: `${SITE_URL}/#${b.id || `book-${i + 1}`}`,
    };
  });

  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE.siteName,
        alternateName: SITE.authorName,
        inLanguage: LANGS,
      },
      {
        '@type': 'ProfilePage',
        url: pageUrlFor(lang),
        inLanguage: lang,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        mainEntity: { '@id': `${SITE_URL}/#angie` },
      },
      {
        '@type': 'Person',
        '@id': `${SITE_URL}/#angie`,
        name: SITE.authorName,
        alternateName: SITE.shortName,
        givenName: SITE.givenName,
        familyName: SITE.familyName,
        jobTitle: t('meta.jobTitle'),
        description: t('meta.ldDesc'),
        image: [`${SITE_URL}/images/angie-retrato.jpg`, `${SITE_URL}/images/angie-auditorio.jpg`],
        url: `${SITE_URL}/`,
        email: `mailto:${SITE.email}`,
        address: { '@type': 'PostalAddress', addressLocality: 'Barranquilla', addressCountry: 'CO' },
        knowsLanguage: ['es', 'en'],
        knowsAbout: expertise.map((item) => item.title[lang]),
        alumniOf: [
          { '@type': 'CollegeOrUniversity', name: 'Universidad del Atlántico' },
          { '@type': 'CollegeOrUniversity', name: 'Universidad Autónoma del Caribe' },
          { '@type': 'CollegeOrUniversity', name: 'Institución Universitaria Americana' },
        ],
        worksFor: { '@type': 'CollegeOrUniversity', name: 'Universidad del Atlántico' },
        sameAs,
      },
      ...booksGraph,
    ],
  };
  return JSON.stringify(ld, null, 2);
}

function buildPage(lang) {
  const base = lang === 'es' ? '' : '../';
  const a = (p) => `${base}${p}`;
  const photoSet = (name) => PHOTO_WIDTHS.map((w) => `${a(`images/${name}-${w}w.webp`)} ${w}w`).join(', ');
  const t = (key) => {
    const text = translations[lang][key];
    if (text == null) throw new Error(`Onbekende vertaalsleutel in build.mjs: ${key}`);
    return text;
  };
  const L = (v) => (typeof v === 'string' ? v : v[lang]);
  const txt = (v, dot) => glue(esc(L(v)), dot);
  const say = (key, dot) => glue(esc(t(key)), dot);

  const canonical = pageUrlFor(lang);
  const ogImage = `${SITE_URL}/${t('meta.ogImage') || 'images/og-image.jpg'}`;
  const altLocales = LANGS.filter((l) => l !== lang).map((l) => translations[l]['meta.locale']);
  const newTabSr = `<span class="sr-only"> (${esc(t('a11y.newTab'))})</span>`;

  // Relatieve taallinks (werken ook zonder JavaScript)
  const relLangHref = (target) => base + (target === 'es' ? (base ? '' : './') : `${target}/`);

  // Blog-link met taalparameter
  let blogHref = SITE.blogUrl || '';
  if (blogHref) {
    try {
      const u = new URL(blogHref);
      u.searchParams.set('lang', lang);
      blogHref = u.href;
    } catch {}
  }

  // WhatsApp-link met vooringevuld bericht in de juiste taal
  const waHref = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(t('contact.waText'))}`;
  const phoneDisplayNbsp = esc(SITE.phoneDisplay).replace(/ /g, '&nbsp;');

  // Cv: beide versies krijgen een echte link plus de gegevens die app.js bij het wisselen toont
  const hasCv = Boolean(SITE.cvUrl || SITE.cvEnUrl);
  const hasBothCvs = Boolean(SITE.cvUrl && SITE.cvEnUrl);
  const cvKey = lang === 'es' ? (SITE.cvUrl ? 'es' : 'en') : SITE.cvEnUrl ? 'en' : 'es';
  const cvEs = {
    url: a(SITE.cvUrl),
    thumb: a(SITE.cvThumb),
    pages: SITE.cvPages,
    size: actualCvSize,
    file: 'Hoja-de-vida-Angie-Paola-Ruiz-Tapias.pdf',
  };
  const cvEn = {
    url: a(SITE.cvEnUrl),
    thumb: a(SITE.cvEnThumb),
    pages: SITE.cvEnPages,
    size: actualCvEnSize,
    file: 'CV-Angie-Paola-Ruiz-Tapias-English.pdf',
  };
  const activeCv = cvKey === 'es' ? cvEs : cvEn;
  const cvMeta = (cv) =>
    [
      'PDF',
      cv.pages && `${cv.pages} ${t(cv.pages === 1 ? 'cv.page' : 'cv.pages')}`,
      !hasBothCvs && t(`cv.${cvKey}`),
      formatBytes(cv.size, lang),
    ].filter(Boolean);
  // Deel van een knoptekst dat op telefoons wegvalt; voorgelezen wordt altijd de hele tekst
  const extra = (key) => (t(key) ? `<span class="btn-extra">${esc(t(key))}</span>` : '');
  const cvButton = (attrs) =>
    `<a href="${hasCv ? esc(activeCv.url) : '#'}" class="btn btn-ghost"${attrs}${hasCv ? ` download="${esc(activeCv.file)}"` : ' hidden'}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>
          <span>${extra('hero.cvPrefix')}${esc(t('hero.cv'))}${extra('hero.cvSuffix')}</span></a>`;
  const cvOption = (key, cv, label) =>
    `<a href="${esc(cv.url)}" data-cv="${key}" lang="${key}" data-thumb="${esc(cv.thumb)}" data-file="${esc(cv.file)}" data-meta="${esc(cvMeta(cv).join('|'))}"${cvKey === key ? ' aria-current="true"' : ''}>${label}</a>`;

  // Voorgerenderde secties. De spatie tussen twee <span>'s is op de pagina onzichtbaar, maar voorkomt dat
  // zoekmachines en leesweergaves de woorden aan elkaar plakken ("2026Estrategias").
  const areasHtml = expertise
    .map(
      (item, i) =>
        `<article class="area reveal" style="--i:${i % 3}"><span class="area-icon">${svg(ICONS[item.icon] || '')}</span><h3>${txt(item.title)}</h3><p>${txt(item.text)}</p><p class="area-tags">${txt(item.tags, DOT_TIGHT)}</p></article>`
    )
    .join('');

  // Praktijkvoorbeelden: het hele blok verschijnt pas als bij elk project staat wat het heeft opgeleverd.
  // Kop eerst (zo springt een schermlezer van voorbeeld naar voorbeeld); op het scherm staat het cijfer vooraan.
  const showCases = cases.length > 0 && cases.every((c) => c.result);
  const casesHtml = showCases
    ? `
  <!-- ══════════ PROYECTOS (praktijkvoorbeelden) ══════════ -->
  <section class="cases wrap" id="proyectos" aria-labelledby="casesTitle">
    <div class="section-head">
      <div>
        <p class="label reveal">${esc(t('cases.label'))}</p>
        <h2 class="section-title reveal" id="casesTitle">${t('cases.title')}</h2>
      </div>
      <p class="section-intro reveal">${say('cases.intro')}</p>
    </div>
    <ul class="case-list">${cases
      .map(
        (c) =>
          `<li class="case reveal"><h3 class="case-title">${txt(c.title)}</h3><p class="case-fig"><span class="case-num">${esc(c.figure)}</span> <span class="case-unit">${esc(L(c.unit))}</span></p><div class="case-copy"><p>${txt(c.text)}</p><p class="case-result"><strong>${esc(t('cases.result'))}:</strong> ${txt(c.result)}</p></div><p class="case-meta"><span class="case-org">${txt(c.org)}</span> <span>${esc(c.place)}</span> <span>${esc(L(c.date))}</span></p></li>`
      )
      .join('')}</ul>
  </section>
`
    : '';

  const roleHtml = (x, cls) =>
    `<li class="t-item${cls}"><span class="t-dot" aria-hidden="true"></span><p class="t-date">${esc(L(x.date))}</p><div class="t-body"><h3 class="t-role">${txt(x.role, DOT_TIGHT)}</h3><p class="t-org">${txt(x.org)}${x.place ? `&nbsp;&#8239;<span>·&#8239; ${esc(x.place).replace(/ /g, '&nbsp;')}</span>` : ''}</p><p class="t-text">${txt(x.text)}</p></div></li>`;
  const isNow = (x) => /actual|present|heden/i.test(L(x.date));
  const timelineHtml = experience
    .slice(0, VISIBLE_ROLES)
    .map((x, i) => roleHtml(x, ` reveal${i === 0 && isNow(x) ? ' current' : ''}`))
    .join('');
  // De oudere functies staan gewoon in de pagina (ook voor zoekmachines en zonder JavaScript), dichtgeklapt
  const olderRoles = experience.slice(VISIBLE_ROLES);
  const olderYears = olderRoles.flatMap((x) => L(x.date).match(/\d{4}/g) || []).map(Number);
  const olderHtml = olderRoles.length
    ? `<details class="t-more" id="timelineMore">
        <summary class="t-more-row reveal"><span class="t-date">${Math.min(...olderYears)} – ${Math.max(...olderYears)}</span> <span class="btn btn-ghost t-more-btn"><span class="when-closed">${esc(t('career.more').replace('{n}', olderRoles.length))}</span> <span class="when-open">${esc(t('career.less'))}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg></span></summary>
        <ol class="timeline" start="${VISIBLE_ROLES + 1}">${olderRoles.map((x) => roleHtml(x, '')).join('')}</ol>
      </details>`
    : '';

  const hasPdfs = Boolean(SITE.bookDownloads && publications.some((b) => b.pdf));
  const langNote = t('pubs.langNote');
  const booksHtml = publications
    .map((b, i) => {
      const readable = Boolean(b.folder && b.pages);
      const below = lang === 'es' ? b.subtitle : b.translated && b.translated[lang];
      const tr = below ? `<p class="book-tr"${lang === 'es' ? ' lang="es"' : ''}>${esc(below)}</p>` : '';
      const sum = b.summary && L(b.summary) ? `<p class="book-summary">${esc(L(b.summary))}</p>` : '';
      const kicker = `${t('pubs.kicker')}${b.year ? ` · ${b.year}` : ''}`;
      const cover = `<span class="book-cover" style="--cover:${COVERS[i % COVERS.length]}"><span class="book-kicker">${esc(kicker)}</span> <span class="book-title" lang="es">${esc(b.title)}</span> <span class="book-pub">${esc(b.publisher)}</span></span>`;
      const canPdf = Boolean(SITE.bookDownloads && b.pdf);
      const bookId = b.id || `libro-${i + 1}`;
      const bookHref = canPdf ? a(b.pdf) : `#${bookId}`;
      const dataAttrs = [
        `data-book="${i}"`,
        `data-folder="${esc(b.folder || '')}"`,
        `data-pages="${esc(b.pages || 0)}"`,
        b.skippedPdfPages ? `data-skipped-pages="${esc(b.skippedPdfPages.join(','))}"` : '',
        canPdf ? `data-pdf-size="${esc(formatBytes(pubSizes[i], lang))}"` : '',
        `data-title="${esc(b.title)}"`,
        `data-year="${esc(b.year || '')}"`,
        `data-isbn="${esc(b.isbn || '')}"`,
      ]
        .filter(Boolean)
        .join(' ');
      const inner = readable
        ? `<a class="book-open" href="${esc(bookHref)}" ${dataAttrs}>${cover} <span class="book-cta">${esc(t('pubs.read'))}${svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 1.7)}</span></a>`
        : `<span class="book-static">${cover}</span>`;
      const displayPages = b.officialPages || b.pages;
      const metaParts = [];
      if (b.isbn) metaParts.push(`ISBN&nbsp;${esc(b.isbn)}`);
      if (displayPages) metaParts.push(`${displayPages}&nbsp;${esc(t('pubs.pages'))}`);
      const metaHtml = `<span>${metaParts.join(DOT)}</span>${langNote ? ` <span class="book-lang-tag">${esc(langNote)}</span>` : ''}`;
      return `<article class="book reveal" id="${esc(bookId)}" style="--i:${i}"><h3 class="book-head">${inner}</h3>${tr}${sum}${metaParts.length ? `<p class="book-isbn">${metaHtml}</p>` : ''}</article>`;
    })
    .join('');

  // Een titel tussen aanhalingstekens is Spaans, ook in de Engelse en Nederlandse zin: voorleessoftware moet dat weten
  const quoted = (html) => (lang === 'es' ? html : html.replace(/“([^”]+)”/g, '“<span lang="es">$1</span>”'));
  const pubNotesHtml = publicationNotes
    .map((n, i) => `<li class="reveal" style="--i:${i}"><strong>${quoted(txt(n.title))}</strong> <span>${txt(n.meta)}</span></li>`)
    .join('');

  const degreesHtml = education
    .map((d) => {
      const ongoing = d.status === 'ongoing';
      return `<li class="degree"><div class="degree-top"><span class="degree-years">${esc(L(d.years))}</span> <span class="chip${ongoing ? ' ongoing' : ''}">${esc(t(ongoing ? 'edu.ongoing' : 'edu.done'))}</span></div><h3 class="degree-title">${esc(L(d.title))}</h3><p class="degree-school">${esc(d.school)}${DOT}${esc(L(d.place))}</p>${d.license ? `<p class="degree-license">${esc(t('edu.license'))}&nbsp;${esc(d.license)}</p>` : ''}</li>`;
    })
    .join('');

  const additionalEduHtml = additionalEducation
    .map(
      (item, i) =>
        `<li class="reveal" style="--i:${i % 2}"><span class="course-name">${txt(item.title)} <span class="course-org">${txt(item.org)}</span></span> <span class="course-year">${esc(L(item.years))}</span></li>`
    )
    .join('');

  const coursesHtml = courses
    .map(
      (c, i) =>
        `<li class="reveal" style="--i:${i % 2}"><span class="course-name">${txt(c.name)} <span class="course-org">${txt(c.org)}</span></span> <span class="course-year">${esc(c.year)}</span></li>`
    )
    .join('');

  const extArrow = (sw = 2) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>`;

  // Onderzoeksprofielen: alleen wat in translations.js is ingevuld. Het nummer breekt niet af en houdt zijn pijltje bij zich.
  const researchIds = [
    ['ORCID', SITE.orcidUrl, (SITE.orcidUrl || '').split('/').pop()],
    ['CvLAC', SITE.cvlacUrl, 'Minciencias'],
  ].filter(([, url]) => url);
  const researchIdsHtml = researchIds
    .map(([name, url, label]) => `<a href="${esc(url)}" target="_blank" rel="noopener">${name} <span class="nw">${esc(label)}${extArrow(1.8)}</span>${newTabSr}</a>`)
    .join(' ');

  const bookCount = publications.length;

  const uiText = Object.fromEntries(
    [
      'nav.menu', 'nav.menuClose', 'theme.toDark', 'theme.toLight', 'pubs.kicker',
      'reader.page', 'reader.of', 'reader.pdfPage', 'reader.zoom', 'reader.fit', 'reader.loading', 'reader.error', 'reader.retry',
      'contact.copy', 'contact.copied', 'contact.selected', 'contact.selectedMac', 'contact.selectedTouch',
    ].map((key) => [key, t(key)])
  );
  const uiTextJson = JSON.stringify(uiText).replace(/</g, '\\u003c');

  return `<!DOCTYPE html>
<html lang="${lang}" class="no-js" data-base="${base}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(t('meta.title'))}</title>
<meta name="description" content="${esc(t('meta.desc'))}">
<meta name="author" content="${esc(SITE.authorName)}">
<meta name="robots" content="max-image-preview:large">
<meta name="theme-color" content="#F3F2EC" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#121714" media="(prefers-color-scheme: dark)">
<script>${HEAD_INIT_SCRIPT}</script>

<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="es" href="${pageUrlFor('es')}">
<link rel="alternate" hreflang="en" href="${pageUrlFor('en')}">
<link rel="alternate" hreflang="nl" href="${pageUrlFor('nl')}">
<link rel="alternate" hreflang="x-default" href="${pageUrlFor('es')}">
<meta property="og:type" content="profile">
<meta property="og:site_name" content="${esc(SITE.siteName)}">
<meta property="og:locale" content="${esc(t('meta.locale'))}">
${altLocales.map((loc) => `<meta property="og:locale:alternate" content="${esc(loc)}">`).join('\n')}
<meta property="og:url" content="${canonical}">
<meta property="og:title" content="${esc(t('meta.ogTitle'))}">
<meta property="og:description" content="${esc(t('meta.ogDesc'))}">
<meta property="og:image" content="${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(t('meta.ogTitle'))}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(t('meta.ogTitle'))}">
<meta name="twitter:description" content="${esc(t('meta.ogDesc'))}">
<meta name="twitter:image" content="${ogImage}">
<meta name="twitter:image:alt" content="${esc(t('meta.ogTitle'))}">
<meta name="format-detection" content="telephone=no">

<script type="application/ld+json">
${buildJsonLd(lang, t)}
</script>

<link rel="icon" href="${a('favicon.ico')}" sizes="32x32">
<link rel="icon" href="${a('favicon.svg')}" type="image/svg+xml">
<link rel="apple-touch-icon" href="${a('apple-touch-icon.png')}">

<link rel="preload" href="${a('fonts/bodoni-moda.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${a('fonts/bodoni-moda-italic.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${a('fonts/instrument-sans.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" as="image" type="image/webp" fetchpriority="high"
      imagesrcset="${photoSet('angie-retrato')}"
      imagesizes="${PORTRAIT_SIZES}">

<link rel="stylesheet" href="${a(`styles.css?v=${vCss}`)}">
</head>
<body>

<a class="skip" href="#inicio">${esc(t('nav.skip'))}</a>

<div class="progress" aria-hidden="true"><span id="progressBar"></span></div>

<!-- ══════════ HEADER ══════════ -->
<header class="site-header" id="siteHeader">
  <div class="header-inner wrap">
    <a href="#inicio" class="brand">
      <span class="brand-mark" aria-hidden="true">AR</span>
      <span class="brand-name">${esc(SITE.shortName)}</span>
    </a>
    <nav class="nav" aria-label="${esc(t('nav.main'))}">
      <a href="#perfil">${esc(t('nav.profile'))}</a>
      <a href="#trayectoria">${esc(t('nav.career'))}</a>
      <a href="#publicaciones">${esc(t('nav.pubs'))}</a>
      <a href="#formacion">${esc(t('nav.edu'))}</a>
      <a href="#hoja-de-vida"${hasCv ? '' : ' hidden'}>${esc(t('nav.cv'))}</a>
      <a href="#contacto">${esc(t('nav.contact'))}</a>
    </nav>
    <div class="lang" role="group" aria-label="${esc(t('nav.lang'))}">
      ${LANGS.map(
        (code) =>
          `<a id="lang-${code}" href="${esc(relLangHref(code))}" hreflang="${code}" lang="${code}" data-lang="${code}"${lang === code ? ' aria-current="page"' : ''}>${code.toUpperCase()}<span class="sr-only"> (${LANG_NATIVE[code]})</span></a>`
      ).join('\n      ')}
    </div>
    <button type="button" class="theme-btn" id="themeBtn" aria-label="${esc(t('theme.toDark'))}">
      <svg class="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1Z"/></svg>
      <svg class="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.8v2M12 19.2v2M2.8 12h2M19.2 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M5.5 18.5l1.4-1.4M17.1 6.9l1.4-1.4"/></svg>
    </button>
    <button type="button" class="menu-btn" id="menuBtn" aria-expanded="false" aria-controls="mobileNav" aria-label="${esc(t('nav.menu'))}">
      <span class="bars" aria-hidden="true"><span></span><span></span></span>
    </button>
  </div>
</header>

<nav class="mobile-nav" id="mobileNav" aria-hidden="true" inert aria-label="${esc(t('nav.mobile'))}">
  <div class="mobile-nav-list">
    <a href="#perfil" style="--i:0">${esc(t('nav.profile'))}</a>
    <a href="#trayectoria" style="--i:1">${esc(t('nav.career'))}</a>
    <a href="#publicaciones" style="--i:2">${esc(t('nav.pubs'))}</a>
    <a href="#formacion" style="--i:3">${esc(t('nav.edu'))}</a>
    <a href="#hoja-de-vida" style="--i:4"${hasCv ? '' : ' hidden'}>${esc(t('nav.cv'))}</a>
    <a href="#contacto" style="--i:5">${esc(t('nav.contact'))}</a>
  </div>
</nav>

<!-- Telefoons: contact en cv blijven onder in beeld zolang ze niet al op het scherm staan (app.js) -->
<nav class="quick" id="quickBar" aria-label="${esc(t('nav.quick'))}">
  <a href="#contacto" class="btn btn-solid"><span>${esc(t('hero.cta2'))}</span></a>
  ${cvButton('')}
</nav>

<main id="inicio">

  <!-- ══════════ HERO ══════════ -->
  <section class="hero wrap">
    <div class="hero-copy">
      <p class="eyebrow load-in" style="--d:.15s">${say('hero.eyebrow', DOT_TIGHT)}</p>
      <h1 class="hero-name">
        <span class="line"><span class="line-inner" style="--d:.25s">${esc(SITE.givenName)}</span></span>
        <span class="line"><em class="line-inner" style="--d:.4s">${esc(SITE.familyName)}</em></span>
      </h1>
      <p class="hero-lede load-in" style="--d:.6s">${glue(t('hero.lede'))}</p>
      <div class="hero-actions load-in" id="heroActions" style="--d:.72s">
        <a href="#contacto" class="btn btn-solid"><span>${esc(t('hero.cta2'))}</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
        ${cvButton(' id="cvBtn"')}
        <a href="#trayectoria" class="btn btn-link"><span>${esc(t('hero.cta1'))}</span></a>
      </div>
      <ul class="hero-facts load-in" style="--d:.84s">
        <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21Z"/><circle cx="12" cy="10" r="2.3"/></svg>${esc(SITE.location)}</li>
        <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3.5" y="7.5" width="17" height="12" rx="2"/><path d="M9 7.5V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v1.5M3.5 12.5h17"/></svg><span>${say('hero.fact')}</span></li>
      </ul>
    </div>

    <figure class="hero-figure">
      <div class="arch">
        <div class="arch-media" data-parallax=".07">
          <picture>
            <source type="image/webp" sizes="${PORTRAIT_SIZES}"
                    srcset="${photoSet('angie-retrato')}">
            <img src="${a('images/angie-retrato.jpg')}" width="1080" height="1440" fetchpriority="high" decoding="async"
                 alt="${esc(t('hero.alt'))}">
          </picture>
        </div>
      </div>
      <span class="arch-outline" aria-hidden="true"></span>
      <figcaption class="hero-badge"><strong>${bookCount}</strong> <span>${say('hero.badge')}</span></figcaption>
    </figure>
  </section>

  <!-- ══════════ STATEMENT ══════════ -->
  <section class="statement wrap" aria-labelledby="statementLabel">
    <p class="label reveal" id="statementLabel">${esc(t('statement.label'))}</p>
    <p class="statement-text" id="statementBox">${esc(t('statement.text'))}</p>
  </section>

  <!-- ══════════ PERFIL ══════════ -->
  <section class="profile wrap" id="perfil" aria-labelledby="profileTitle">
    <figure class="profile-figure reveal-clip">
      <div class="frame">
        <div class="frame-media" data-parallax="-.06">
          <picture>
            <source type="image/webp" sizes="${PROFILE_SIZES}"
                    srcset="${photoSet('angie-auditorio')}">
            <img src="${a('images/angie-auditorio.jpg')}" width="1080" height="1440" loading="lazy" decoding="async"
                 alt="${esc(t('profile.alt'))}">
          </picture>
        </div>
      </div>
    </figure>
    <div class="profile-copy">
      <p class="label reveal">${esc(t('profile.label'))}</p>
      <h2 class="section-title reveal" id="profileTitle">${t('profile.title')}</h2>
      <p class="reveal">${glue(t('profile.p1'))}</p>
      <p class="reveal">${glue(t('profile.p2'))}</p>
      <p class="reveal">${glue(t('profile.p3'))}</p>
      <p class="profile-langs reveal">
        <span class="profile-langs-label">${esc(t('profile.langsLabel'))}</span>
        <span>${say('profile.langs')}</span>
      </p>
      <div class="stats reveal">
        <div><p class="stat-num"><span data-count>7</span><span class="plus">+</span></p><p class="stat-label">${esc(t('stats.years'))}</p></div>
        <div><p class="stat-num"><span data-count>${bookCount}</span></p><p class="stat-label">${esc(t('stats.books'))}</p></div>
        <div><p class="stat-num"><span data-count>10</span><span class="plus">+</span></p><p class="stat-label">${esc(t('stats.orgs'))}</p></div>
      </div>
    </div>
  </section>

  <!-- ══════════ ÁREAS DE EXPERTICIA ══════════ -->
  <section class="areas" id="areas" aria-labelledby="areasTitle">
    <div class="wrap">
      <div class="section-head">
        <div>
          <p class="label reveal">${esc(t('areas.label'))}</p>
          <h2 class="section-title reveal" id="areasTitle">${t('areas.title')}</h2>
        </div>
        <p class="section-intro reveal">${say('areas.intro')}</p>
      </div>
      <div class="areas-grid">${areasHtml}</div>
    </div>
  </section>
${casesHtml}
  <!-- ══════════ TRAYECTORIA ══════════ -->
  <section class="career wrap" id="trayectoria" aria-labelledby="careerTitle">
    <div class="section-head">
      <div>
        <p class="label reveal">${esc(t('career.label'))}</p>
        <h2 class="section-title reveal" id="careerTitle">${t('career.title')}</h2>
      </div>
      <p class="section-intro reveal">${say('career.intro')}</p>
    </div>
    <div class="timeline-wrap">
      <div class="timeline-rail" id="timelineRail" aria-hidden="true"><span class="timeline-fill" id="timelineFill"></span></div>
      <ol class="timeline">${timelineHtml}</ol>
      ${olderHtml}
    </div>
  </section>

  <!-- ══════════ PUBLICACIONES ══════════ -->
  <section class="pubs wrap" id="publicaciones" aria-labelledby="pubsTitle">
    <div class="section-head">
      <div>
        <p class="label reveal">${esc(t('pubs.label'))}</p>
        <h2 class="section-title reveal" id="pubsTitle">${t('pubs.title')}</h2>
      </div>
      <p class="section-intro reveal">${say('pubs.intro')}</p>
    </div>
    <div class="books">${booksHtml}</div>
    <ul class="pub-notes">${pubNotesHtml}</ul>
    <p class="pub-ids reveal"${researchIds.length ? '' : ' hidden'}><span class="pub-ids-label">${esc(t('pubs.ids'))}</span> ${researchIdsHtml}</p>
  </section>

  <!-- ══════════ FORMACIÓN ══════════ -->
  <section class="edu" id="formacion" aria-labelledby="eduTitle">
    <div class="wrap">
      <div class="section-head">
        <div>
          <p class="label reveal">${esc(t('edu.label'))}</p>
          <h2 class="section-title reveal" id="eduTitle">${t('edu.title')}</h2>
        </div>
        <p class="section-intro reveal">${say('edu.intro')}</p>
      </div>
      <ol class="degrees reveal">${degreesHtml}</ol>
      <div class="edu-extra">
        <h3 class="reveal">${esc(t('edu.additional'))}</h3>
        <ul class="courses">${additionalEduHtml}</ul>
      </div>
      <div class="edu-more">
        <h3 class="reveal">${esc(t('edu.more'))}</h3>
        <ul class="courses">${coursesHtml}</ul>
      </div>
    </div>
  </section>

  <!-- ══════════ HOJA DE VIDA ══════════ -->
  <section class="cv wrap" id="hoja-de-vida" aria-labelledby="cvTitle"${hasCv ? '' : ' hidden'}>
    <div class="cv-grid">
      <div class="cv-copy">
        <p class="label reveal">${esc(t('cv.label'))}</p>
        <h2 class="section-title reveal" id="cvTitle">${t('cv.title')}</h2>
        <p class="section-intro reveal">${say('cv.desc')}</p>
        ${hasBothCvs ? `<div class="cv-switch reveal" id="cvSwitch" role="group" aria-label="${esc(t('cv.version'))}">
          ${cvOption('es', cvEs, 'Español')}
          ${cvOption('en', cvEn, 'English')}
        </div>` : ''}
        <ul class="cv-meta reveal" id="cvMeta">${cvMeta(activeCv).map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
        <div class="cv-actions reveal">
          <a class="btn btn-solid" id="cvDownload" href="${hasCv ? esc(activeCv.url) : '#'}" download="${esc(activeCv.file)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>
            <span>${esc(t('cv.download'))}</span></a>
          <a class="btn btn-ghost" id="cvView" href="${hasCv ? esc(activeCv.url) : '#'}" target="_blank" rel="noopener"><span>${esc(t('cv.view'))}</span>
            ${extArrow(1.8)}${newTabSr}</a>
        </div>
      </div>
      <a class="cv-doc reveal" id="cvDoc" href="${hasCv ? esc(activeCv.url) : '#'}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">
        <span class="cv-sheet back"></span>
        <span class="cv-sheet front">
          <span class="cv-mock"><b>${esc(SITE.givenName)} <i>${esc(SITE.familyName)}</i></b><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span></span>
          <img id="cvThumb"${hasCv && activeCv.thumb ? ` src="${esc(activeCv.thumb)}"` : ' hidden'} alt="" width="900" height="1274" loading="lazy" decoding="async">
        </span>
        <span class="cv-tag"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg></span>
      </a>
    </div>
  </section>

  <!-- ══════════ CONTACTO ══════════ -->
  <section class="contact wrap" id="contacto" aria-labelledby="contactTitle">
    <div class="contact-grid">
      <div>
        <p class="label reveal">${esc(t('contact.label'))}</p>
        <h2 class="section-title contact-title reveal" id="contactTitle">${t('contact.title')}</h2>
        <p class="section-intro reveal">${say('contact.desc')}</p>
        <div class="contact-actions reveal">
          <a class="btn btn-solid" href="mailto:${esc(SITE.email)}"><span>${esc(t('contact.write'))}</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
          <a class="btn btn-ghost" href="${esc(waHref)}" target="_blank" rel="noopener"><span>${esc(t('contact.whatsapp'))}</span>${newTabSr}</a>
          <a class="btn btn-link" href="${esc(a(vcardPath(lang)))}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="10" cy="8" r="3.4"/><path d="M3.8 19.5c.5-3.6 3-5.6 6.2-5.6 1.3 0 2.5.3 3.5 1M18 14v6M15 17h6"/></svg>
            <span>${esc(t('contact.save'))}</span></a>
        </div>
      </div>
      <ul class="c-list reveal">
        <li class="c-item">
          <span class="c-label">${esc(t('contact.email'))}</span>
          <a class="c-value" id="cEmail" href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>
          <span class="c-actions">
            <button type="button" class="pill" data-copy="${esc(SITE.email)}" data-target="cEmail" aria-label="${esc(t('contact.copyEmail'))}"><span>${esc(t('contact.copy'))}</span></button>
          </span>
        </li>
        <li class="c-item">
          <span class="c-label">${esc(t('contact.phone'))}</span>
          <a class="c-value" id="cPhone" href="tel:${esc(SITE.phone)}">${phoneDisplayNbsp}</a>
          <span class="c-actions">
            <button type="button" class="pill" data-copy="${esc(SITE.phoneDisplay)}" data-target="cPhone" aria-label="${esc(t('contact.copyPhone'))}"><span>${esc(t('contact.copy'))}</span></button>
            <a class="pill" href="${esc(waHref)}" target="_blank" rel="noopener"><span class="sr-only">${esc(t('contact.openWhatsapp'))}</span> <span aria-hidden="true">${esc(t('contact.whatsapp'))}</span>
              ${extArrow(1.8)}${newTabSr}</a>
          </span>
        </li>
        <li class="c-item">
          <span class="c-label">LinkedIn</span>
          <a class="c-value" href="${esc(SITE.linkedinUrl)}" target="_blank" rel="noopener"><span class="sr-only">LinkedIn: </span>${esc(SITE.authorName)}${newTabSr}</a>
          <span class="c-actions">
            <a class="pill" href="${esc(SITE.linkedinUrl)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><span>${esc(t('contact.open'))}</span>
              ${extArrow(1.8)}</a>
          </span>
        </li>
        <li class="c-item">
          <span class="c-label">Instagram</span>
          <a class="c-value" href="${esc(SITE.instagramUrl)}" target="_blank" rel="noopener"><span class="sr-only">Instagram: </span>${esc(SITE.instagramHandle)}${newTabSr}</a>
          <span class="c-actions">
            <a class="pill" href="${esc(SITE.instagramUrl)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><span>${esc(t('contact.open'))}</span>
              ${extArrow(1.8)}</a>
          </span>
        </li>
        <li class="c-item">
          <span class="c-label">${esc(t('contact.location'))}</span>
          <span class="c-value">${esc(SITE.location)}</span>
        </li>
      </ul>
    </div>
  </section>
</main>

<!-- ══════════ BOEKENLEZER ══════════ -->
<div class="reader" id="reader" role="dialog" aria-modal="true" aria-labelledby="readerTitle"${hasPdfs ? ' aria-describedby="readerHint"' : ''} hidden inert>
${hasPdfs ? `  <p class="sr-only" id="readerHint">${esc(t('reader.srHint'))}</p>\n` : ''}  <div class="reader-top">
    <div class="reader-meta">
      <p class="reader-kicker" id="readerKicker"></p>
      <h2 class="reader-title" id="readerTitle">${esc(t('reader.defaultTitle'))}</h2>
    </div>
    <a class="r-pill" id="readerPdf" href="#" hidden>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>
      <span><span class="r-pill-verb">${esc(t('reader.pdfPrefix'))}</span>PDF<span class="r-pill-verb">${esc(t('reader.pdfSuffix'))}</span><span class="r-pill-size"></span></span></a>
    <button type="button" class="r-btn" id="readerZoom" aria-pressed="false" aria-label="${esc(t('reader.zoom'))}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M8 10.5h5"/><path class="i-zoom-v" d="M10.5 8v5"/></svg>
    </button>
    <button type="button" class="r-btn" id="readerClose" aria-label="${esc(t('reader.close'))}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
    </button>
  </div>
  <div class="reader-stage" id="readerStage">
    <button type="button" class="r-btn reader-side prev" data-dir="-1" aria-label="${esc(t('reader.prev'))}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>
    </button>
    <div class="reader-pages" id="readerPages"></div>
    <p class="reader-tap" aria-hidden="true">${esc(t('reader.tapHint'))}</p>
    <button type="button" class="r-btn reader-side next" data-dir="1" aria-label="${esc(t('reader.next'))}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>
    </button>
  </div>
  <div class="reader-bottom">
    <button type="button" class="r-btn" data-dir="-1" aria-label="${esc(t('reader.prev'))}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>
    </button>
    <input type="range" class="reader-range" id="readerRange" min="1" max="1" value="1" step="1" aria-label="${esc(t('reader.goto'))}">
    <span class="reader-count" id="readerCount" aria-live="polite"></span>
    <button type="button" class="r-btn" data-dir="1" aria-label="${esc(t('reader.next'))}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>
    </button>
  </div>
</div>

<footer class="site-footer">
  <div class="footer-inner wrap">
    <a class="footer-brand" href="#inicio">
      <span class="brand-mark" aria-hidden="true">AR</span>
      <span>
        <span class="footer-name">${esc(SITE.authorName)}</span>
        <span class="footer-role">${say('hero.eyebrow')}</span>
      </span>
    </a>
    <ul class="footer-links">
      <li><a href="${esc(SITE.linkedinUrl)}" target="_blank" rel="noopener">LinkedIn${extArrow(2)}${newTabSr}</a></li>
      <li><a href="${esc(SITE.instagramUrl)}" target="_blank" rel="noopener">Instagram${extArrow(2)}${newTabSr}</a></li>
      <li${blogHref ? '' : ' hidden'}><a href="${esc(blogHref)}" target="_blank" rel="noopener">Blog${extArrow(2)}${newTabSr}</a></li>
      <li${hasCv ? '' : ' hidden'}><a href="#hoja-de-vida">${esc(t('cv.label'))}</a></li>
    </ul>
    <div class="footer-base">
      <span>© <span id="year">${SITE.copyrightYear}</span> ${esc(SITE.authorName)}</span>
      <a class="to-top" href="#inicio"><span>${esc(t('footer.top'))}</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg></a>
    </div>
  </div>
</footer>
<span class="sr-only" id="liveStatus" role="status" aria-live="polite"></span>

<script type="application/json" id="uiText">${uiTextJson}</script>
<script src="${a(`app.js?v=${vApp}`)}" defer></script>
</body>
</html>
`;
}

// Contactbestand voor de knop "Guardar contacto": op een telefoon opent het als nieuw contact, met pasfoto.
// vCard 3.0, omdat iPhone, Android, Outlook en Gmail die allemaal lezen. Eén per taal vanwege de functietitel.
const vcardPath = (lang) => `docs/Angie-Paola-Ruiz-Tapias${lang === 'es' ? '' : `-${lang}`}.vcf`;
function buildVcard(lang) {
  const v = (text) => String(text).replace(/[\\;,]/g, '\\$&');
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${v(SITE.familyName)};${v(SITE.givenName)};;;`,
    `FN:${v(SITE.authorName)}`,
    `TITLE:${v(translations[lang]['meta.jobTitle'])}`,
    `TEL;TYPE=CELL:${SITE.phone}`,
    `EMAIL;TYPE=INTERNET:${SITE.email}`,
    `ADR;TYPE=WORK:;;;${SITE.location.split(', ').map(v).join(';;;')}`,
    `URL:${pageUrlFor(lang)}`,
    `X-SOCIALPROFILE;TYPE=linkedin:${SITE.linkedinUrl}`,
    SITE.contactPhoto && `PHOTO;ENCODING=b;TYPE=JPEG:${fs.readFileSync(path.join(ROOT, SITE.contactPhoto)).toString('base64')}`,
    'END:VCARD',
  ].filter(Boolean);
  // De norm vraagt regels van hoogstens 75 bytes; een vervolgregel begint met een spatie
  const fold = (line) => {
    const parts = [''];
    let bytes = 0;
    for (const char of line) {
      const size = Buffer.byteLength(char);
      if (bytes + size > 75) {
        parts.push(' ');
        bytes = 1;
      }
      parts[parts.length - 1] += char;
      bytes += size;
    }
    return parts.join('\r\n');
  };
  return lines.map((line) => `${fold(line)}\r\n`).join('');
}

function build404() {
  const es = translations.es;
  // Zonder herkende taal: Spaans, met de Engelse en Nederlandse tekst er kleiner onder
  const alt = (l) =>
    `<p class="alt" lang="${l}">${esc(translations[l]['error.heading'].replace(/<[^>]+>/g, ''))}. ${esc(translations[l]['error.text'])}</p>`;
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#F3F2EC" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#121714" media="(prefers-color-scheme: dark)">
<title>${esc(es['error.title'])} · ${esc(SITE.authorName)}</title>
<script>${ERR_INIT_SCRIPT}</script>
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<style>
@font-face{font-family:'Bodoni Moda';font-style:normal;font-weight:400 500;font-display:swap;src:url(/fonts/bodoni-moda.woff2) format('woff2')}
@font-face{font-family:'Bodoni Moda';font-style:italic;font-weight:400;font-display:swap;src:url(/fonts/bodoni-moda-italic.woff2) format('woff2')}
@font-face{font-family:'Instrument Sans';font-style:normal;font-weight:400 700;font-display:swap;src:url(/fonts/instrument-sans.woff2) format('woff2')}
:root{--paper:#F3F2EC;--ink:#1D2520;--muted:#58615A;--sage:#5E7251;--brass:#9C7B4E}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--paper:#121714;--ink:#E9EBE3;--muted:#A1A99E;--sage:#A9BB96;--brass:#C9A673;color-scheme:dark}}
:root[data-theme="dark"]{--paper:#121714;--ink:#E9EBE3;--muted:#A1A99E;--sage:#A9BB96;--brass:#C9A673;color-scheme:dark}
*{box-sizing:border-box}
[hidden]{display:none}
body{margin:0;min-height:100vh;min-height:100dvh;display:grid;place-items:center;padding:32px;background:var(--paper);color:var(--ink);
  font-family:'Instrument Sans','Helvetica Neue',Arial,sans-serif;font-size:1.0625rem;line-height:1.65;-webkit-font-smoothing:antialiased}
main{max-width:34rem}
.mark{display:grid;place-items:center;width:46px;height:46px;margin-bottom:36px;border-radius:50%;border:1px solid var(--brass);
  font-family:'Bodoni Moda',Georgia,serif;font-style:italic;font-size:min(1.15rem,24px)}
h1{margin:0 0 18px;font-family:'Bodoni Moda',Georgia,serif;font-weight:400;font-size:clamp(2.2rem,1.4rem + 4vw,3.6rem);line-height:1.06;letter-spacing:-.018em;font-variation-settings:"opsz" 30;text-wrap:balance}
@media (max-resolution:1.99dppx),(-webkit-max-device-pixel-ratio:1.99){h1,.mark{font-variation-settings:"opsz" 12}}
h1 em{color:var(--sage)}
p{margin:0;color:var(--muted);text-wrap:pretty}
p.alt{margin-top:8px;font-size:.92rem}
a{display:inline-flex;align-items:center;min-height:50px;margin-top:34px;padding:0 26px;border:1px solid transparent;border-radius:999px;background:var(--ink);color:var(--paper);
  text-decoration:none;font-size:.78rem;font-weight:600;letter-spacing:.12em;text-transform:uppercase;transition:background-color .3s ease}
a:hover{background:var(--sage)}
a:focus-visible{outline:2px solid var(--sage);outline-offset:3px}
</style>
</head>
<body>
<main>
  <span class="mark" aria-hidden="true">AR</span>
  <h1>${es['error.heading']}</h1>
  <p lang="es">${esc(es['error.text'])}</p>
  ${alt('en')}
  ${alt('nl')}
  <a href="/" id="homeLink">${esc(es['error.home'])}</a>
</main>
</body>
</html>
`;
}

function buildSitemap() {
  const altLinks = [
    `    <xhtml:link rel="alternate" hreflang="es" href="${pageUrlFor('es')}"/>`,
    `    <xhtml:link rel="alternate" hreflang="en" href="${pageUrlFor('en')}"/>`,
    `    <xhtml:link rel="alternate" hreflang="nl" href="${pageUrlFor('nl')}"/>`,
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${pageUrlFor('es')}"/>`,
  ].join('\n');

  const urls = LANGS.map(
    (l) => `  <url>
    <loc>${pageUrlFor(l)}</loc>
    <lastmod>${LAST_MOD}</lastmod>
${altLinks}
  </url>`
  ).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`;
}

function buildHeaders() {
  const hMain = sha256B64(HEAD_INIT_SCRIPT);
  const h404 = sha256B64(ERR_INIT_SCRIPT);
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'sha256-${hMain}' 'sha256-${h404}'`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
    "object-src 'self'",
  ].join('; ');

  // Beide cv's verwijzen naar elkaar, zodat Google de versie in de taal van de zoeker toont
  const cvs = [['es', SITE.cvUrl], ['en', SITE.cvEnUrl]].filter(([, file]) => file);
  const cvLink = cvs.map(([l, file]) => `<${SITE_URL}/${file}>; rel="alternate"; hreflang="${l}"`).join(', ');

  const rule = (file, ...lines) => `/${file}\n${lines.map((line) => `  ${line}\n`).join('')}`;
  const keep = (seconds, extra = '') => `Cache-Control: public, max-age=${seconds}${extra}`;
  const DAY = 86400;
  const filesIn = (dir) => [...siteFiles].filter((file) => file.startsWith(`${dir}/`)).sort();
  const books = filesIn('libros').filter((file) => file.split('/').length === 2)
    .concat([...new Set(filesIn('libros').filter((file) => file.split('/').length > 2).map((file) => `${path.posix.dirname(file)}/*`))]);

  return `# Instellingen voor Cloudflare (Workers Static Assets): beveiliging en hoe lang browsers bestanden bewaren.
# Dit bestand wordt automatisch bijgewerkt door build.mjs (incl. CSP-hashes).

/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: ${csp}

# HTML altijd controleren op nieuwe versies, zodat updates en cache-busting direct aankomen.
# Content-Language is voor Bing (en DuckDuckGo) het belangrijkste taalsignaal; Google gebruikt hreflang.
${LANGS.map((l) => `/${l === 'es' ? '' : `${l}/`}\n  Cache-Control: public, max-age=0, must-revalidate\n  Content-Language: ${l}\n`).join('')}
# Tijdens een publicatie antwoorden de oude en de nieuwe versie ongeveer een minuut door elkaar. Wie precies dan komt,
# mag daar niets blijvends aan overhouden. Vandaar de volgende twee keuzes.
# 1. CSS en JS (met ?v=<hash> in de pagina) kort bewaren: de browser kan bij een nieuwe hash nog het oude bestand krijgen.
#    Na een minuut controleert hij dat op de achtergrond; de pagina wacht daar niet op.
${['styles.css', 'app.js'].map((file) => rule(file, keep(60, `, stale-while-revalidate=${7 * DAY}`))).join('')}
# 2. Verder een regel per bestand en geen /images/*. Een sterretje geldt ook voor "niet gevonden", en dan onthoudt een
#    browser een week lang dat een nieuwe foto niet bestaat.

# Lettertypen: een jaar bewaren. Een ander uiterlijk = een nieuwe bestandsnaam.
${filesIn('fonts').filter((file) => file.endsWith('.woff2')).map((file) => rule(file, keep(365 * DAY, ', immutable'))).join('')}
# Boekpagina's en PDF's: 30 dagen. Nieuwe versie = nieuwe bestands- of mapnaam.
${books.map((file) => rule(file, keep(30 * DAY))).join('')}
# Foto's en pictogrammen: een week. Vervang je een foto en moet die direct zichtbaar zijn, geef hem dan een nieuwe naam.
${[...filesIn('images'), 'favicon.ico', 'favicon.svg', 'apple-touch-icon.png'].map((file) => rule(file, keep(7 * DAY))).join('')}
# Cv's: een dag, zodat een bijgewerkt cv snel bij iedereen staat.
${filesIn('docs').map((file) => rule(file, keep(DAY), ...(cvs.length > 1 && cvs.some(([, cv]) => cv === file) ? [`Link: ${cvLink}`] : []))).join('')}
# Contactbestand: met dit type opent een telefoon het direct als nieuw contact.
${LANGS.map((l) => rule(vcardPath(l), 'Content-Type: text/vcard; charset=utf-8', keep(DAY))).join('')}`;
}

function buildRedirects() {
  return `# Doorverwijzingen voor Cloudflare (Workers Static Assets).
# Dit bestand wordt automatisch bijgewerkt door build.mjs.

# Zelfde pagina, ander adres: blijvend (301), zodat zoekmachines per taal één adres bewaren.
/index.html / 301
${LANGS.filter((l) => l !== 'es').map((l) => `/${l} /${l}/ 301\n/${l}/index.html /${l}/ 301\n`).join('')}
# Spaans staat op de hoofdpagina, maar /es ligt voor de hand naast /en/ en /nl/.
/es /?lang=es 302
/es/ /?lang=es 302
`;
}

const generated = {
  'index.html': buildPage('es'),
  'en/index.html': buildPage('en'),
  'nl/index.html': buildPage('nl'),
  '404.html': build404(),
  ...Object.fromEntries(LANGS.map((l) => [vcardPath(l), buildVcard(l)])),
  'sitemap.xml': buildSitemap(),
  _headers: buildHeaders(),
  _redirects: buildRedirects(),
};

// Cloudflare leest hooguit 100 regels van hooguit 2000 tekens uit _headers. Wat daarboven komt, telt niet mee.
const headerLines = generated._headers.split('\n').filter((line) => line && !line.startsWith('#'));
const headerRules = headerLines.filter((line) => line.startsWith('/')).length;
if (headerRules > 100 || headerLines.some((line) => line.length > 2000)) {
  console.error(`BUILD AFGEBROKEN — _headers past niet binnen de grenzen van Cloudflare (${headerRules} van hooguit 100 regels, langste regel hooguit 2000 tekens).`);
  process.exit(1);
}

// Elke interne verwijzing in de gemaakte pagina's moet kloppen: bestand aanwezig, #anker aanwezig, id uniek.
const brokenLinks = [];
for (const [rel, html] of Object.entries(generated).filter(([name]) => name.endsWith('.html'))) {
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i))) brokenLinks.push(`${rel}: id "${id}" komt vaker voor`);
  for (const [, attr, value] of html.matchAll(/\s(href|src|srcset|imagesrcset|data-thumb|aria-labelledby|aria-describedby|aria-controls)="([^"]*)"/g)) {
    if (attr.startsWith('aria-')) {
      if (!ids.includes(value)) brokenLinks.push(`${rel}: ${attr} verwijst naar onbekend id "${value}"`);
      continue;
    }
    const plain = value.replace(/&amp;/g, '&');
    const urls = attr.endsWith('srcset') ? plain.split(',').map((part) => part.trim().split(/\s+/)[0]) : [plain];
    for (const url of urls) {
      if (/^(https?|mailto|tel):/.test(url)) continue;
      const [file, anchor] = url.split('#');
      if (anchor && !file && !ids.includes(anchor)) brokenLinks.push(`${rel}: anker #${anchor} bestaat niet`);
      if (!file) continue;
      const target = path.posix.join(file.startsWith('/') ? '' : path.posix.dirname(rel), file.split('?')[0]);
      const page = target.endsWith('/') || target === '.' ? path.posix.join(target, 'index.html') : target;
      if (!generated[page.replace(/^\//, '')] && !siteFiles.has(page.replace(/^\//, ''))) brokenLinks.push(`${rel}: ${url} bestaat niet`);
    }
  }
  // Een vergeten veld in translations.js: "undefined" in de tekst, een knop zonder naam of een contactlink zonder adres
  for (const [odd] of html.matchAll(/>\s*(?:undefined|null|NaN)\b|="(?:undefined|null|NaN)"|\s(?:aria-label|title|href|src)="\s*"|href="(?:mailto|tel):"|wa\.me\/\?/g)) {
    brokenLinks.push(`${rel}: leeg of ontbrekend gegeven bij ${odd.trim()}`);
  }
}
if (brokenLinks.length) {
  console.error('BUILD AFGEBROKEN — verkeerde verwijzingen:\n' + brokenLinks.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}

if (CHECK_ONLY) {
  // <lastmod> in sitemap.xml komt uit de git-datum en verandert dus vanzelf bij elke commit op een
  // nieuwe dag (de build vóór de commit kent die datum nog niet). Die regel telt hier niet mee;
  // de publicatiebuild (--out) berekent de datum opnieuw vanuit git.
  const normalize = (rel, s) => (rel === 'sitemap.xml' ? s.replace(/<lastmod>[^<]*<\/lastmod>/g, '<lastmod/>') : s);
  const diffs = [];
  for (const [rel, content] of Object.entries(generated)) {
    const p = path.join(ROOT, rel);
    if (!fs.existsSync(p) || normalize(rel, fs.readFileSync(p, 'utf8')) !== normalize(rel, content)) {
      diffs.push(rel);
    }
  }
  if (diffs.length) {
    console.error(`CHECK MISLUKT — gegenereerde bestanden wijken af (draai 'node build.mjs'): ${diffs.join(', ')}`);
    process.exit(1);
  }
  console.log(`CHECK GESLAAGD — media, teksten en links kloppen en ${Object.keys(generated).length} gegenereerde bestanden zijn actueel.`);
  process.exit(0);
}

// Bij --out=<dir>: schone publicatiemap met alleen wat de site gebruikt. Een oud cv in docs/ of een boek-pdf
// waarvan het downloaden uit staat, komt zo niet ongemerkt online.
if (OUT_DIR !== ROOT) {
  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });
  for (const rel of siteFiles) {
    const dest = path.join(OUT_DIR, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(path.join(ROOT, rel), dest);
  }
}

for (const [rel, content] of Object.entries(generated)) {
  const dest = path.join(OUT_DIR, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, content);
}

console.log(
  `Built -> ${path.relative(ROOT, OUT_DIR) || '.'} (css=${vCss}, app=${vApp}, lastmod=${LAST_MOD})`
);
