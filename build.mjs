#!/usr/bin/env node
/**
 * ================================================================
 *  BUILD SCRIPT — portfolio Angie Paola Ruiz Tapias
 * ================================================================
 *
 *  Vereist: Node.js 20+
 *
 *  Gebruik:
 *    node build.mjs                           Genereer productiebestanden in de root (/)
 *    node build.mjs --check                   Valideer alle media + controleer of output actueel is
 *    node build.mjs --out=dist --base=/Pad/   Bouw schone publicatiemap (zonder build.mjs/README)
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
const baseArg = args.find((a) => a.startsWith('--base='));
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
}
const RAW_BASE = baseArg ? baseArg.slice(7) : '/';
const SITE_BASE = '/' + RAW_BASE.replace(/^\/+|\/+$/g, '') + (RAW_BASE.replace(/^\/+|\/+$/g, '') ? '/' : '');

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
    '\nreturn { SITE, translations, expertise, experience, publications, publicationNotes, education, additionalEducation, courses };'
)();

const { SITE, translations, expertise, experience, publications, publicationNotes, education, additionalEducation, courses } = data;
const SITE_URL = (SITE.siteUrl || 'https://angieruizconsulting.com').replace(/\/+$/, '');

// ── 1. STRICTE VALIDATIE VAN ALLE BESTANDEN, REEKSEN EN VERTALINGEN ──
const validationErrors = [];
function requireFile(rel, ctx) {
  if (!exists(rel)) validationErrors.push(`Ontbrekend bestand (${ctx}): ${rel}`);
}

for (const f of [
  'favicon.svg',
  'apple-touch-icon.png',
  'robots.txt',
  'fonts/bodoni-moda.woff2',
  'fonts/bodoni-moda-italic.woff2',
  'fonts/instrument-sans.woff2',
  'fonts/instrument-sans-italic.woff2',
  'fonts/OFL.txt',
  'images/angie-retrato.jpg',
  'images/angie-retrato-480.webp',
  'images/angie-retrato-720.webp',
  'images/angie-retrato-1080.webp',
  'images/angie-auditorio.jpg',
  'images/angie-auditorio-480.webp',
  'images/angie-auditorio-720.webp',
  'images/angie-auditorio-1080.webp',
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

// Controleer cv's en miniaturen
if (SITE.cvUrl) requireFile(SITE.cvUrl, 'Spaans cv');
if (SITE.cvThumb) requireFile(SITE.cvThumb, 'Spaanse cv-miniatuur');
if (SITE.cvEnUrl) requireFile(SITE.cvEnUrl, 'Engels cv');
if (SITE.cvEnThumb) requireFile(SITE.cvEnThumb, 'Engelse cv-miniatuur');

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
const vTr = hash8('translations.js');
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

// Synchroon startscript in <head>:
// 1) verwijdert .no-js en past direct het opgeslagen thema toe
// 2) taalkeuze-volgorde op web: expliciete ?lang= (alleen voor dit bezoek, behoudt overige query-params),
//    daarna opgeslagen voorkeur in localStorage (op / bij extern/direct bezoek),
//    daarna browsertaal (navigator.languages) bij eerste bezoek zonder voorkeur
// 3) zoekmachines/crawlers worden nooit omgeleid
const HEAD_INIT_SCRIPT =
  "(function(){var r=document.documentElement,t,sl,sy;r.classList.remove('no-js');try{t=localStorage.getItem('ar-portfolio-theme');sl=localStorage.getItem('ar-portfolio-lang');}catch(e){}try{sy=sessionStorage.getItem('ar-portfolio-scroll');}catch(e){}if(t==='light'||t==='dark')r.setAttribute('data-theme',t);if(location.protocol!=='file:'){var b=r.getAttribute('data-base')||'',sp=null,q=null;try{sp=new URLSearchParams(location.search);q=sp.get('lang');}catch(e){}var go=function(l){var u=b+(l==='es'?(b?'':'./'):l+'/');if(sp){sp.delete('lang');var qs=sp.toString();if(qs)u+='?'+qs;}location.replace(u+location.hash);};if(q==='es'||q==='en'||q==='nl'){if(q!==r.lang)go(q);}else if(r.lang==='es'&&(!document.referrer||document.referrer.indexOf(location.origin)!==0)&&!/bot|crawl|spider|slurp|facebookexternalhit|whatsapp|lighthouse|pagespeed|inspectiontool|googleother/i.test(navigator.userAgent)){if(sl==='en'||sl==='nl'){go(sl);}else if(!sl){var ls=navigator.languages&&navigator.languages.length?navigator.languages:(navigator.language?[navigator.language]:[]),pick='';for(var i=0;i<ls.length;i++){var c=String(ls[i]).toLowerCase().slice(0,2);if(c==='es'||c==='en'||c==='nl'){pick=c;break;}}if(!pick&&ls.length)pick='en';if(pick&&pick!=='es')go(pick);}}}if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&!sy)r.classList.add('motion');})();";

// 404-startscript: ondersteunt zowel root (/) als GitHub Pages-subpad (/AngieRuiz/)
// via data-base op <html> (zodat de CSP-script-hash op elke host identiek blijft),
// herkent uitsluitend volledige taalsegmenten (/en/ of /nl/, dus niet /enlace-roto)
// en zet <html lang>, paginatitel, kop, toelichting en teruglink in de juiste taal
// (in EN/NL verdwijnen de anderstalige regels, zodat de pagina één taal spreekt).
const ERR_INIT_SCRIPT =
  "(function(){var r=document.documentElement,t,sl;try{t=localStorage.getItem('ar-portfolio-theme');sl=localStorage.getItem('ar-portfolio-lang');}catch(e){}if(t==='light'||t==='dark')r.setAttribute('data-theme',t);var base=r.getAttribute('data-base')||'/';if(base==='/'&&/\\.github\\.io$/i.test(location.hostname)){var seg=location.pathname.split('/')[1];if(seg)base='/'+seg+'/';}var rel=location.pathname.indexOf(base)===0?location.pathname.slice(base.length):location.pathname.replace(/^\\//,'');var l=sl;if(/^en(\\/|$)/.test(rel))l='en';else if(/^nl(\\/|$)/.test(rel))l='nl';if(l==='en'||l==='nl')r.lang=l;addEventListener('DOMContentLoaded',function(){var h=document.querySelector('h1'),a=document.getElementById('homeLink'),T={en:['Page not found','This page <em>does not exist</em>','The link may have changed, or the address may contain a typo.','Back to home'],nl:['Pagina niet gevonden','Deze pagina <em>bestaat niet</em>','Mogelijk is de link gewijzigd of bevat het adres een typefout.','Naar de startpagina']}[l];if(a)a.href=base+(T?l+'/':'');if(!T)return;document.title=T[0]+' · Angie Paola Ruiz Tapias';if(h)h.innerHTML=T[1];[].forEach.call(document.querySelectorAll('p[data-l]'),function(p){if(p.getAttribute('data-l')==='es'){p.lang=l;p.textContent=T[2];}else{p.hidden=true;}});if(a)a.textContent=T[3];});})();";

function buildJsonLd(lang, t) {
  const url = pageUrlFor(lang);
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
      isbn: b.isbn,
      datePublished: b.year,
      inLanguage: 'es',
      numberOfPages: b.officialPages || b.pages,
      bookFormat: 'https://schema.org/EBook',
      publisher: { '@type': 'Organization', name: b.publisher },
      author: authors,
      url: `${url}#${b.id || `book-${i + 1}`}`,
    };
  });

  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        url,
        inLanguage: lang,
        mainEntity: { '@id': `${SITE_URL}/#angie` },
      },
      {
        '@type': 'Person',
        '@id': `${SITE_URL}/#angie`,
        name: SITE.authorName,
        givenName: SITE.givenName,
        familyName: SITE.familyName,
        jobTitle: t('meta.jobTitle'),
        description: t('meta.ldDesc'),
        image: `${SITE_URL}/images/angie-retrato.jpg`,
        url,
        email: `mailto:${SITE.email}`,
        address: { '@type': 'PostalAddress', addressLocality: 'Barranquilla', addressCountry: 'CO' },
        knowsLanguage: ['es', 'en'],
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
  const t = (key) => {
    const d = translations[lang] || {};
    return d[key] != null ? d[key] : translations.es[key] || '';
  };
  const L = (v) => (v == null ? '' : typeof v === 'string' ? v : v[lang] != null ? v[lang] : v.es || '');

  const canonical = pageUrlFor(lang);
  const ogImage = `${SITE_URL}/${t('meta.ogImage') || 'images/og-image.jpg'}`;
  const altLocales = LANGS.filter((l) => l !== lang).map((l) => translations[l]['meta.locale']);
  const newTabSr = `<span class="sr-only"> (<span data-i18n="a11y.newTab">${esc(t('a11y.newTab'))}</span>)</span>`;

  // Relatieve taallinks (werken op /, /AngieRuiz/, én zonder JavaScript)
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

  // Cv-gegevens (beide versies krijgen echte links + data-attributen voor werking zonder translations.js)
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

  const cvMetaItems = ['PDF'];
  if (activeCv.pages) cvMetaItems.push(`${activeCv.pages} ${t(activeCv.pages === 1 ? 'cv.page' : 'cv.pages')}`);
  if (!hasBothCvs && t(`cv.${cvKey}`)) cvMetaItems.push(t(`cv.${cvKey}`));
  if (activeCv.size) cvMetaItems.push(formatBytes(activeCv.size, lang));

  // Voorgerenderde secties
  const statementWordsHtml = t('statement.text')
    .trim()
    .split(/\s+/)
    .map((w) => `<span class="w">${esc(w)}</span>`)
    .join(' ');

  const areasHtml = expertise
    .map(
      (item, i) =>
        `<article class="area reveal" style="--i:${i % 3}"><span class="area-icon">${svg(ICONS[item.icon] || '')}</span><h3>${esc(L(item.title))}</h3><p>${esc(L(item.text))}</p><p class="area-tags">${esc(L(item.tags))}</p></article>`
    )
    .join('');

  const timelineHtml = experience
    .map((x, i) => {
      const now = i === 0 && /actual|present|heden/i.test(L(x.date));
      return `<li class="t-item reveal${now ? ' current' : ''}"><span class="t-dot" aria-hidden="true"></span><p class="t-date">${esc(L(x.date))}</p><div class="t-body"><h3 class="t-role">${esc(L(x.role))}</h3><p class="t-org">${esc(x.org)}${x.place ? ` <span>· ${esc(x.place)}</span>` : ''}</p><p class="t-text">${esc(L(x.text))}</p></div></li>`;
    })
    .join('');

  const langNote = t('pubs.langNote');
  const booksHtml = publications
    .map((b, i) => {
      const readable = Boolean(b.folder && b.pages);
      const below = lang === 'es' ? b.subtitle : b.translated && b.translated[lang];
      const tr = below ? `<p class="book-tr"${lang === 'es' ? ' lang="es"' : ''}>${esc(below)}</p>` : '';
      const sum = b.summary && L(b.summary) ? `<p class="book-summary">${esc(L(b.summary))}</p>` : '';
      const kicker = `${t('pubs.kicker')}${b.year ? ` · ${b.year}` : ''}`;
      const cover = `<span class="book-cover" style="--cover:${COVERS[i % COVERS.length]}"><span class="book-kicker">${esc(kicker)}</span><span class="book-title" lang="es">${esc(b.title)}</span><span class="book-pub">${esc(b.publisher)}</span></span>`;
      const canPdf = Boolean(SITE.bookDownloads && b.pdf);
      const bookId = b.id || `libro-${i + 1}`;
      const bookHref = canPdf ? a(b.pdf) : `#${bookId}`;
      const dataAttrs = [
        `data-book="${i}"`,
        `data-folder="${esc(b.folder || '')}"`,
        `data-pages="${esc(b.pages || 0)}"`,
        `data-official-pages="${esc(b.officialPages || b.pages || 0)}"`,
        b.skippedPdfPages ? `data-skipped-pages="${esc(b.skippedPdfPages.join(','))}"` : '',
        canPdf ? `data-pdf="${esc(b.pdf)}" data-pdf-size="${esc(pubSizes[i])}"` : '',
        `data-title="${esc(b.title)}"`,
        `data-year="${esc(b.year || '')}"`,
        `data-isbn="${esc(b.isbn || '')}"`,
      ]
        .filter(Boolean)
        .join(' ');
      const inner = readable
        ? `<a class="book-open" href="${esc(bookHref)}" ${dataAttrs}>${cover}<span class="book-cta">${esc(t('pubs.read'))}${svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 1.7)}</span></a>`
        : `<div class="book-static">${cover}</div>`;
      const displayPages = b.officialPages || b.pages;
      const metaParts = [];
      if (b.isbn) metaParts.push(`ISBN ${esc(b.isbn)}`);
      if (displayPages) metaParts.push(esc(`${displayPages} ${t('pubs.pages')}`));
      const metaHtml = metaParts.join(' · ') + (langNote ? ` <span class="book-lang-tag">${esc(langNote)}</span>` : '');
      return `<article class="book reveal" id="${esc(bookId)}" style="--i:${i}">${inner}${tr}${sum}${metaHtml ? `<p class="book-isbn">${metaHtml}</p>` : ''}</article>`;
    })
    .join('');

  const pubNotesHtml = publicationNotes
    .map((n, i) => `<li class="reveal" style="--i:${i}"><strong>${esc(L(n.title))}</strong><span>${esc(L(n.meta))}</span></li>`)
    .join('');

  const degreesHtml = education
    .map((d) => {
      const ongoing = d.status === 'ongoing';
      return `<li class="degree"><div class="degree-top"><span class="degree-years">${esc(L(d.years))}</span><span class="chip${ongoing ? ' ongoing' : ''}">${esc(t(ongoing ? 'edu.ongoing' : 'edu.done'))}</span></div><h3 class="degree-title">${esc(L(d.title))}</h3><p class="degree-school">${esc(d.school)} · ${esc(L(d.place))}</p></li>`;
    })
    .join('');

  const additionalEduHtml = additionalEducation
    .map(
      (item, i) =>
        `<li class="reveal" style="--i:${i % 2}"><span class="course-name">${esc(L(item.title))}<span class="course-org">${esc(item.org)}</span></span><span class="course-year">${esc(L(item.years))}</span></li>`
    )
    .join('');

  const coursesHtml = courses
    .map((c, i) => {
      const name = esc(L(c.name)).replace(/(\d) (h|uur)\b/g, '$1&nbsp;$2');
      return `<li class="reveal" style="--i:${i % 2}"><span class="course-name">${name}<span class="course-org">${esc(c.org)}</span></span><span class="course-year">${esc(c.year)}</span></li>`;
    })
    .join('');

  const extArrow = (sw = 2) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>`;

  const bookCount = publications.length;
  const cvPageWord = t(activeCv.pages === 1 ? 'cv.page' : 'cv.pages');

  return `<!DOCTYPE html>
<html lang="${lang}" class="no-js" data-base="${base}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(t('meta.title'))}</title>
<meta name="description" id="metaDesc" content="${esc(t('meta.desc'))}">
<meta name="author" content="${esc(SITE.authorName)}">
<meta name="theme-color" content="#F3F2EC" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#121714" media="(prefers-color-scheme: dark)">
<script id="headInit">${HEAD_INIT_SCRIPT}</script>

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
<meta name="format-detection" content="telephone=no">

<script type="application/ld+json">
${buildJsonLd(lang, t)}
</script>

<link rel="icon" href="${a('favicon.svg')}" type="image/svg+xml">
<link rel="apple-touch-icon" href="${a('apple-touch-icon.png')}">

<link rel="preload" href="${a('fonts/bodoni-moda.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${a('fonts/bodoni-moda-italic.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${a('fonts/instrument-sans.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" as="image" type="image/webp" fetchpriority="high"
      imagesrcset="${a('images/angie-retrato-480.webp')} 480w, ${a('images/angie-retrato-720.webp')} 720w, ${a('images/angie-retrato-1080.webp')} 1080w"
      imagesizes="(max-width:600px) min(56vw,236px), (max-width:980px) min(58vw,360px), 470px">

<link rel="stylesheet" href="${a(`styles.css?v=${vCss}`)}">
</head>
<body>

<a class="skip" href="#inicio" data-i18n="nav.skip">${esc(t('nav.skip'))}</a>

<div class="progress" aria-hidden="true"><span id="progressBar"></span></div>

<!-- ══════════ HEADER ══════════ -->
<header class="site-header" id="siteHeader">
  <div class="header-inner wrap">
    <a href="#inicio" class="brand">
      <span class="brand-mark" aria-hidden="true">AR</span>
      <span class="brand-name">Angie Ruiz Tapias</span>
    </a>
    <nav class="nav" aria-label="${esc(t('nav.main'))}" data-i18n-attr="aria-label:nav.main">
      <a href="#perfil" data-i18n="nav.profile">${esc(t('nav.profile'))}</a>
      <a href="#trayectoria" data-i18n="nav.career">${esc(t('nav.career'))}</a>
      <a href="#publicaciones" data-i18n="nav.pubs">${esc(t('nav.pubs'))}</a>
      <a href="#formacion" data-i18n="nav.edu">${esc(t('nav.edu'))}</a>
      <a href="#contacto" data-i18n="nav.contact">${esc(t('nav.contact'))}</a>
      <a class="nav-ext" href="${esc(blogHref)}" data-blog data-blog-wrap target="_blank" rel="noopener"${blogHref ? '' : ' hidden'}>Blog${extArrow(2)}${newTabSr}</a>
    </nav>
    <div class="lang" role="group" aria-label="${esc(t('nav.lang'))}" data-i18n-attr="aria-label:nav.lang">
      ${LANGS.map(
        (code) =>
          `<a id="lang-${code}" href="${esc(relLangHref(code))}" hreflang="${code}" lang="${code}" data-lang="${code}"${lang === code ? ' aria-current="page"' : ''}>${code.toUpperCase()}<span class="sr-only"> (${LANG_NATIVE[code]})</span></a>`
      ).join('\n      ')}
    </div>
    <button type="button" class="theme-btn" id="themeBtn" aria-label="${esc(t('theme.toDark'))}">
      <svg class="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1Z"/></svg>
      <svg class="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.8v2M12 19.2v2M2.8 12h2M19.2 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M5.5 18.5l1.4-1.4M17.1 6.9l1.4-1.4"/></svg>
    </button>
    <button type="button" class="menu-btn" id="menuBtn" aria-expanded="false" aria-controls="mobileNav" aria-label="${esc(t('nav.menu'))}" data-label-open="${esc(t('nav.menu'))}" data-label-close="${esc(t('nav.menuClose'))}" data-i18n-attr="aria-label:nav.menu">
      <span class="bars" aria-hidden="true"><span></span><span></span></span>
    </button>
  </div>
</header>

<nav class="mobile-nav" id="mobileNav" aria-hidden="true" inert aria-label="${esc(t('nav.mobile'))}" data-i18n-attr="aria-label:nav.mobile">
  <div class="mobile-nav-list">
    <a href="#perfil" style="--i:0" data-i18n="nav.profile">${esc(t('nav.profile'))}</a>
    <a href="#trayectoria" style="--i:1" data-i18n="nav.career">${esc(t('nav.career'))}</a>
    <a href="#publicaciones" style="--i:2" data-i18n="nav.pubs">${esc(t('nav.pubs'))}</a>
    <a href="#formacion" style="--i:3" data-i18n="nav.edu">${esc(t('nav.edu'))}</a>
    <a href="#contacto" style="--i:4" data-i18n="nav.contact">${esc(t('nav.contact'))}</a>
    <a class="nav-ext" href="${esc(blogHref)}" style="--i:5" data-blog data-blog-wrap target="_blank" rel="noopener"${blogHref ? '' : ' hidden'}>Blog${extArrow(1.5)}${newTabSr}</a>
  </div>
</nav>

<main id="inicio">

  <!-- ══════════ HERO ══════════ -->
  <section class="hero wrap">
    <div class="hero-copy">
      <p class="eyebrow load-in" style="--d:.15s" data-i18n="hero.eyebrow">${t('hero.eyebrow')}</p>
      <h1 class="hero-name">
        <span class="line"><span class="line-inner" style="--d:.25s">${esc(SITE.givenName)}</span></span>
        <span class="line"><em class="line-inner" style="--d:.4s">${esc(SITE.familyName)}</em></span>
      </h1>
      <p class="hero-lede load-in" style="--d:.6s" data-i18n="hero.lede">${t('hero.lede')}</p>
      <div class="hero-actions load-in" style="--d:.72s">
        <a href="#trayectoria" class="btn btn-solid"><span data-i18n="hero.cta1">${esc(t('hero.cta1'))}</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
        <a href="#contacto" class="btn btn-ghost"><span data-i18n="hero.cta2">${esc(t('hero.cta2'))}</span></a>
        <a href="${hasCv ? esc(activeCv.url) : '#'}" class="btn btn-link" id="cvBtn"${hasCv ? ` download="${esc(activeCv.file)}"` : ' hidden'}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>
          <span data-i18n="hero.cv">${esc(t('hero.cv'))}</span></a>
      </div>
      <ul class="hero-facts load-in" style="--d:.84s">
        <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21Z"/><circle cx="12" cy="10" r="2.3"/></svg>${esc(SITE.location)}</li>
        <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3.5" y="7.5" width="17" height="12" rx="2"/><path d="M9 7.5V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v1.5M3.5 12.5h17"/></svg><span data-i18n="hero.fact">${esc(t('hero.fact'))}</span></li>
      </ul>
    </div>

    <figure class="hero-figure">
      <div class="arch">
        <div class="arch-media" data-parallax=".07">
          <picture>
            <source type="image/webp" sizes="(max-width:600px) min(56vw,236px), (max-width:980px) min(58vw,360px), 470px"
                    srcset="${a('images/angie-retrato-480.webp')} 480w, ${a('images/angie-retrato-720.webp')} 720w, ${a('images/angie-retrato-1080.webp')} 1080w">
            <img src="${a('images/angie-retrato.jpg')}" width="1080" height="1440" fetchpriority="high" decoding="async"
                 alt="${esc(t('hero.alt'))}" data-i18n-attr="alt:hero.alt">
          </picture>
        </div>
      </div>
      <span class="arch-outline" aria-hidden="true"></span>
      <figcaption class="hero-badge"><strong>${bookCount}</strong><span data-i18n="hero.badge">${esc(t('hero.badge'))}</span></figcaption>
    </figure>
  </section>

  <!-- ══════════ STATEMENT ══════════ -->
  <section class="statement wrap" aria-labelledby="statementLabel">
    <p class="label reveal" id="statementLabel" data-i18n="statement.label">${esc(t('statement.label'))}</p>
    <p class="statement-text" id="statementBox">
      <span class="sr-only" data-i18n="statement.text">${esc(t('statement.text'))}</span>
      <span id="statementWords" aria-hidden="true">${statementWordsHtml}</span>
    </p>
  </section>

  <!-- ══════════ PERFIL ══════════ -->
  <section class="profile wrap" id="perfil">
    <figure class="profile-figure reveal-clip">
      <div class="frame">
        <div class="frame-media" data-parallax="-.06">
          <picture>
            <source type="image/webp" sizes="(max-width:980px) min(100vw - 32px,440px), 38vw"
                    srcset="${a('images/angie-auditorio-480.webp')} 480w, ${a('images/angie-auditorio-720.webp')} 720w, ${a('images/angie-auditorio-1080.webp')} 1080w">
            <img src="${a('images/angie-auditorio.jpg')}" width="1080" height="1440" loading="lazy" decoding="async"
                 alt="${esc(t('profile.alt'))}" data-i18n-attr="alt:profile.alt">
          </picture>
        </div>
      </div>
    </figure>
    <div class="profile-copy">
      <p class="label reveal" data-i18n="profile.label">${esc(t('profile.label'))}</p>
      <h2 class="section-title reveal" data-i18n="profile.title">${t('profile.title')}</h2>
      <p class="reveal" data-i18n="profile.p1">${t('profile.p1')}</p>
      <p class="reveal" data-i18n="profile.p2">${t('profile.p2')}</p>
      <p class="reveal" data-i18n="profile.p3">${t('profile.p3')}</p>
      <p class="profile-langs reveal">
        <span class="profile-langs-label" data-i18n="profile.langsLabel">${esc(t('profile.langsLabel'))}</span>
        <span data-i18n="profile.langs">${esc(t('profile.langs'))}</span>
      </p>
      <div class="stats reveal">
        <div><p class="stat-num"><span data-count="7" aria-hidden="true">7</span><span class="plus" aria-hidden="true">+</span><span class="sr-only">7+</span></p><p class="stat-label" data-i18n="stats.years">${esc(t('stats.years'))}</p></div>
        <div><p class="stat-num"><span data-count="${bookCount}" aria-hidden="true">${bookCount}</span><span class="sr-only">${bookCount}</span></p><p class="stat-label" data-i18n="stats.books">${esc(t('stats.books'))}</p></div>
        <div><p class="stat-num"><span data-count="10" aria-hidden="true">10</span><span class="plus" aria-hidden="true">+</span><span class="sr-only">10+</span></p><p class="stat-label" data-i18n="stats.orgs">${esc(t('stats.orgs'))}</p></div>
      </div>
    </div>
  </section>

  <!-- ══════════ ÁREAS DE EXPERTICIA ══════════ -->
  <section class="areas" id="areas" aria-labelledby="areasTitle">
    <div class="wrap">
      <div class="section-head">
        <div>
          <p class="label reveal" data-i18n="areas.label">${esc(t('areas.label'))}</p>
          <h2 class="section-title reveal" id="areasTitle" data-i18n="areas.title">${t('areas.title')}</h2>
        </div>
        <p class="section-intro reveal" data-i18n="areas.intro">${esc(t('areas.intro'))}</p>
      </div>
      <div class="areas-grid" id="areasGrid">${areasHtml}</div>
    </div>
  </section>

  <!-- ══════════ TRAYECTORIA ══════════ -->
  <section class="career wrap" id="trayectoria" aria-labelledby="careerTitle">
    <div class="section-head">
      <div>
        <p class="label reveal" data-i18n="career.label">${esc(t('career.label'))}</p>
        <h2 class="section-title reveal" id="careerTitle" data-i18n="career.title">${t('career.title')}</h2>
      </div>
      <p class="section-intro reveal" data-i18n="career.intro">${esc(t('career.intro'))}</p>
    </div>
    <div class="timeline-wrap" id="timelineWrap">
      <div class="timeline-rail" id="timelineRail" aria-hidden="true"><span class="timeline-fill" id="timelineFill"></span></div>
      <ol class="timeline" id="timeline">${timelineHtml}</ol>
    </div>
  </section>

  <!-- ══════════ PUBLICACIONES ══════════ -->
  <section class="pubs wrap" id="publicaciones" aria-labelledby="pubsTitle">
    <div class="section-head">
      <div>
        <p class="label reveal" data-i18n="pubs.label">${esc(t('pubs.label'))}</p>
        <h2 class="section-title reveal" id="pubsTitle" data-i18n="pubs.title">${t('pubs.title')}</h2>
      </div>
      <p class="section-intro reveal" data-i18n="pubs.intro">${esc(t('pubs.intro'))}</p>
    </div>
    <div class="books" id="books">${booksHtml}</div>
    <ul class="pub-notes" id="pubNotes">${pubNotesHtml}</ul>
    <p class="blog-hint reveal" data-blog-wrap${blogHref ? '' : ' hidden'}>
      <a class="blog-link" href="${esc(blogHref)}" data-blog target="_blank" rel="noopener"><span><span data-i18n="blog.hint">${esc(t('blog.hint'))}</span>${extArrow(1.8)}</span>${newTabSr}</a>
    </p>
  </section>

  <!-- ══════════ FORMACIÓN ══════════ -->
  <section class="edu" id="formacion" aria-labelledby="eduTitle">
    <div class="wrap">
      <div class="section-head">
        <div>
          <p class="label reveal" data-i18n="edu.label">${esc(t('edu.label'))}</p>
          <h2 class="section-title reveal" id="eduTitle" data-i18n="edu.title">${t('edu.title')}</h2>
        </div>
        <p class="section-intro reveal" data-i18n="edu.intro">${esc(t('edu.intro'))}</p>
      </div>
      <ol class="degrees reveal" id="degrees">${degreesHtml}</ol>
      <div class="edu-extra">
        <h3 class="reveal" data-i18n="edu.additional">${esc(t('edu.additional'))}</h3>
        <ul class="courses" id="additionalEdu">${additionalEduHtml}</ul>
      </div>
      <div class="edu-more">
        <h3 class="reveal" data-i18n="edu.more">${esc(t('edu.more'))}</h3>
        <ul class="courses" id="courses">${coursesHtml}</ul>
      </div>
    </div>
  </section>

  <!-- ══════════ HOJA DE VIDA ══════════ -->
  <section class="cv wrap" id="hoja-de-vida" aria-labelledby="cvTitle"${hasCv ? '' : ' hidden'}>
    <div class="cv-grid">
      <div class="cv-copy">
        <p class="label reveal" data-i18n="cv.label">${esc(t('cv.label'))}</p>
        <h2 class="section-title reveal" id="cvTitle" data-i18n="cv.title">${t('cv.title')}</h2>
        <p class="section-intro reveal" data-i18n="cv.desc">${esc(t('cv.desc'))}</p>
        <div class="cv-switch reveal" id="cvSwitch" role="group" aria-label="${esc(t('cv.version'))}" data-i18n-attr="aria-label:cv.version"${hasBothCvs ? '' : ' hidden'}>
          <a href="${esc(cvEs.url)}" data-cv="es" lang="es" data-cv-thumb="${esc(cvEs.thumb)}" data-cv-pages="${cvEs.pages}" data-cv-size="${cvEs.size}" data-cv-file="${esc(cvEs.file)}" data-cv-pageword="${esc(cvPageWord)}"${cvKey === 'es' ? ' aria-current="true"' : ''}>Español</a>
          <a href="${esc(cvEn.url)}" data-cv="en" lang="en" data-cv-thumb="${esc(cvEn.thumb)}" data-cv-pages="${cvEn.pages}" data-cv-size="${cvEn.size}" data-cv-file="${esc(cvEn.file)}" data-cv-pageword="${esc(cvPageWord)}"${cvKey === 'en' ? ' aria-current="true"' : ''}>English</a>
        </div>
        <ul class="cv-meta reveal" id="cvMeta">${cvMetaItems.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
        <div class="cv-actions reveal">
          <a class="btn btn-solid" id="cvDownload" href="${hasCv ? esc(activeCv.url) : '#'}" download="${esc(activeCv.file)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>
            <span data-i18n="cv.download">${esc(t('cv.download'))}</span></a>
          <a class="btn btn-ghost" id="cvView" href="${hasCv ? esc(activeCv.url) : '#'}" target="_blank" rel="noopener"><span data-i18n="cv.view">${esc(t('cv.view'))}</span>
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
        <p class="label reveal" data-i18n="contact.label">${esc(t('contact.label'))}</p>
        <h2 class="section-title contact-title reveal" id="contactTitle" data-i18n="contact.title">${t('contact.title')}</h2>
        <p class="section-intro reveal" data-i18n="contact.desc">${esc(t('contact.desc'))}</p>
        <div class="contact-actions reveal">
          <a class="btn btn-solid" href="mailto:${esc(SITE.email)}"><span data-i18n="contact.write">${esc(t('contact.write'))}</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
          <a class="btn btn-ghost" href="${esc(waHref)}" data-wa target="_blank" rel="noopener"><span data-i18n="contact.whatsapp">${esc(t('contact.whatsapp'))}</span>${newTabSr}</a>
        </div>
      </div>
      <ul class="c-list reveal">
        <li class="c-item">
          <span class="c-label" data-i18n="contact.email">${esc(t('contact.email'))}</span>
          <a class="c-value" id="cEmail" href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>
          <span class="c-actions">
            <button type="button" class="pill" data-copy="${esc(SITE.email)}" data-copy-label="${esc(t('contact.copy'))}" data-target="cEmail" aria-label="${esc(t('contact.copyEmail'))}" data-i18n-attr="aria-label:contact.copyEmail"><span data-i18n="contact.copy">${esc(t('contact.copy'))}</span></button>
          </span>
        </li>
        <li class="c-item">
          <span class="c-label" data-i18n="contact.phone">${esc(t('contact.phone'))}</span>
          <a class="c-value" id="cPhone" href="tel:${esc(SITE.phone)}">${phoneDisplayNbsp}</a>
          <span class="c-actions">
            <button type="button" class="pill" data-copy="${esc(SITE.phoneDisplay)}" data-copy-label="${esc(t('contact.copy'))}" data-target="cPhone" aria-label="${esc(t('contact.copyPhone'))}" data-i18n-attr="aria-label:contact.copyPhone"><span data-i18n="contact.copy">${esc(t('contact.copy'))}</span></button>
            <a class="pill" href="${esc(waHref)}" data-wa target="_blank" rel="noopener"><span class="sr-only" data-i18n="contact.openWhatsapp">${esc(t('contact.openWhatsapp'))}</span><span aria-hidden="true" data-i18n="contact.whatsapp">${esc(t('contact.whatsapp'))}</span>
              ${extArrow(1.8)}${newTabSr}</a>
          </span>
        </li>
        <li class="c-item">
          <span class="c-label">LinkedIn</span>
          <a class="c-value" href="${esc(SITE.linkedinUrl)}" target="_blank" rel="noopener"><span class="sr-only">LinkedIn: </span>${esc(SITE.authorName)}${newTabSr}</a>
          <span class="c-actions">
            <a class="pill" href="${esc(SITE.linkedinUrl)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><span data-i18n="contact.open">${esc(t('contact.open'))}</span>
              ${extArrow(1.8)}</a>
          </span>
        </li>
        <li class="c-item">
          <span class="c-label">Instagram</span>
          <a class="c-value" href="${esc(SITE.instagramUrl)}" target="_blank" rel="noopener"><span class="sr-only">Instagram: </span>${esc(SITE.instagramHandle)}${newTabSr}</a>
          <span class="c-actions">
            <a class="pill" href="${esc(SITE.instagramUrl)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><span data-i18n="contact.open">${esc(t('contact.open'))}</span>
              ${extArrow(1.8)}</a>
          </span>
        </li>
        <li class="c-item" data-blog-wrap${blogHref ? '' : ' hidden'}>
          <span class="c-label">Blog</span>
          <a class="c-value" href="${esc(blogHref)}" data-blog target="_blank" rel="noopener"><span class="sr-only">Blog: </span>blog.angieruizconsulting.com${newTabSr}</a>
          <span class="c-actions">
            <a class="pill" href="${esc(blogHref)}" data-blog target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><span data-i18n="contact.read">${esc(t('contact.read'))}</span>
              ${extArrow(1.8)}</a>
          </span>
        </li>
        <li class="c-item">
          <span class="c-label" data-i18n="contact.location">${esc(t('contact.location'))}</span>
          <span class="c-value">${esc(SITE.location)}</span>
        </li>
      </ul>
    </div>
  </section>
</main>

<!-- ══════════ BOEKENLEZER ══════════ -->
<div class="reader" id="reader" role="dialog" aria-modal="true" aria-labelledby="readerTitle" hidden inert>
  <p class="sr-only" data-i18n="reader.srHint">${esc(t('reader.srHint'))}</p>
  <div class="reader-top">
    <div class="reader-meta">
      <p class="reader-kicker" id="readerKicker"></p>
      <h2 class="reader-title" id="readerTitle">${esc(t('reader.defaultTitle'))}</h2>
    </div>
    <a class="r-pill" id="readerPdf" href="#" hidden>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>
      <span><span class="r-pill-verb" data-i18n="reader.pdfPrefix">${esc(t('reader.pdfPrefix'))}</span>PDF<span class="r-pill-verb" data-i18n="reader.pdfSuffix">${esc(t('reader.pdfSuffix'))}</span><span class="r-pill-size"></span></span></a>
    <button type="button" class="r-btn" id="readerZoom" aria-pressed="false" aria-label="${esc(t('reader.zoom'))}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M8 10.5h5"/><path class="i-zoom-v" d="M10.5 8v5"/></svg>
    </button>
    <button type="button" class="r-btn" id="readerClose" aria-label="${esc(t('reader.close'))}" data-i18n-attr="aria-label:reader.close">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
    </button>
  </div>
  <div class="reader-stage" id="readerStage">
    <button type="button" class="r-btn reader-side prev" data-dir="-1" aria-label="${esc(t('reader.prev'))}" data-i18n-attr="aria-label:reader.prev">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>
    </button>
    <div class="reader-pages" id="readerPages"></div>
    <button type="button" class="r-btn reader-side next" data-dir="1" aria-label="${esc(t('reader.next'))}" data-i18n-attr="aria-label:reader.next">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>
    </button>
  </div>
  <div class="reader-bottom">
    <button type="button" class="r-btn" data-dir="-1" aria-label="${esc(t('reader.prev'))}" data-i18n-attr="aria-label:reader.prev">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>
    </button>
    <input type="range" class="reader-range" id="readerRange" min="1" max="1" value="1" step="1" aria-label="${esc(t('reader.goto'))}" data-i18n-attr="aria-label:reader.goto">
    <span class="reader-count" id="readerCount" aria-live="polite"></span>
    <button type="button" class="r-btn" data-dir="1" aria-label="${esc(t('reader.next'))}" data-i18n-attr="aria-label:reader.next">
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
        <span class="footer-role" data-i18n="hero.eyebrow">${esc(t('hero.eyebrow'))}</span>
      </span>
    </a>
    <ul class="footer-links">
      <li><a href="${esc(SITE.linkedinUrl)}" target="_blank" rel="noopener">LinkedIn${extArrow(2)}${newTabSr}</a></li>
      <li><a href="${esc(SITE.instagramUrl)}" target="_blank" rel="noopener">Instagram${extArrow(2)}${newTabSr}</a></li>
      <li data-blog-wrap${blogHref ? '' : ' hidden'}><a href="${esc(blogHref)}" data-blog target="_blank" rel="noopener">Blog${extArrow(2)}${newTabSr}</a></li>
      <li id="footerCvItem"${hasCv ? '' : ' hidden'}><a href="#hoja-de-vida" data-i18n="cv.label">${esc(t('cv.label'))}</a></li>
    </ul>
    <div class="footer-base">
      <span data-i18n="footer.text">${esc(t('footer.text'))}</span>
      <a class="to-top" href="#inicio"><span data-i18n="footer.top">${esc(t('footer.top'))}</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg></a>
    </div>
  </div>
</footer>
<span class="sr-only" id="liveStatus" role="status" aria-live="polite"></span>

<script src="${a(`translations.js?v=${vTr}`)}" defer></script>
<script src="${a(`app.js?v=${vApp}`)}" defer></script>
</body>
</html>
`;
}

function build404(basePath) {
  const bp = basePath;
  return `<!DOCTYPE html>
<html lang="es" data-base="${bp}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#F3F2EC" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#121714" media="(prefers-color-scheme: dark)">
<title>Página no encontrada · ${esc(SITE.authorName)}</title>
<script>${ERR_INIT_SCRIPT}</script>
<link rel="icon" href="${bp}favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${bp}apple-touch-icon.png">
<style>
@font-face{font-family:'Bodoni Moda';font-style:normal;font-weight:400 900;font-display:swap;src:url(${bp}fonts/bodoni-moda.woff2) format('woff2')}
@font-face{font-family:'Bodoni Moda';font-style:italic;font-weight:400 900;font-display:swap;src:url(${bp}fonts/bodoni-moda-italic.woff2) format('woff2')}
@font-face{font-family:'Instrument Sans';font-style:normal;font-weight:400 700;font-display:swap;src:url(${bp}fonts/instrument-sans.woff2) format('woff2')}
:root{--paper:#F3F2EC;--ink:#1D2520;--muted:#58615A;--sage:#5E7251;--brass:#9C7B4E}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--paper:#121714;--ink:#E9EBE3;--muted:#A1A99E;--sage:#A9BB96;--brass:#C9A673;color-scheme:dark}}
:root[data-theme="dark"]{--paper:#121714;--ink:#E9EBE3;--muted:#A1A99E;--sage:#A9BB96;--brass:#C9A673;color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;min-height:100dvh;display:grid;place-items:center;padding:32px;background:var(--paper);color:var(--ink);
  font-family:'Instrument Sans','Helvetica Neue',Arial,sans-serif;font-size:1.0625rem;line-height:1.65;-webkit-font-smoothing:antialiased}
main{max-width:34rem}
.mark{display:grid;place-items:center;width:46px;height:46px;margin-bottom:36px;border-radius:50%;border:1px solid var(--brass);
  font-family:'Bodoni Moda',Georgia,serif;font-style:italic;font-size:1.15rem}
h1{margin:0 0 18px;font-family:'Bodoni Moda',Georgia,serif;font-weight:400;font-size:clamp(2.2rem,1.4rem + 4vw,3.6rem);line-height:1.06;letter-spacing:-.018em;font-variation-settings:"opsz" 30}
@media (max-resolution:1.99dppx),(-webkit-max-device-pixel-ratio:1.99){h1,.mark{font-variation-settings:"opsz" 12}}
h1 em{color:var(--sage)}
p{margin:0;color:var(--muted)}
p.alt{margin-top:8px;font-size:.92rem}
a{display:inline-flex;align-items:center;min-height:50px;margin-top:34px;padding:0 26px;border-radius:999px;background:var(--ink);color:var(--paper);
  text-decoration:none;font-size:.78rem;font-weight:600;letter-spacing:.12em;text-transform:uppercase;transition:background-color .3s ease}
a:hover{background:var(--sage)}
a:focus-visible{outline:2px solid var(--sage);outline-offset:3px}
</style>
</head>
<body>
<main>
  <span class="mark" aria-hidden="true">AR</span>
  <h1>Esta página <em>no existe</em></h1>
  <p lang="es" data-l="es">Es posible que el enlace haya cambiado o que la dirección tenga un error.</p>
  <p class="alt" lang="en" data-l="en">This page does not exist. The link may have changed.</p>
  <p class="alt" lang="nl" data-l="nl">Deze pagina bestaat niet. Mogelijk is de link gewijzigd.</p>
  <a href="${bp}" id="homeLink">Ir al inicio</a>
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

  return `# Instellingen voor Cloudflare (Workers Static Assets): beveiliging en hoe lang browsers bestanden bewaren.
# Dit bestand wordt automatisch bijgewerkt door build.mjs (incl. CSP-hashes).

/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: ${csp}

# HTML altijd controleren op nieuwe versies, zodat updates en cache-busting direct aankomen.
/
  Cache-Control: public, max-age=0, must-revalidate
/index.html
  Cache-Control: public, max-age=0, must-revalidate
/en/
  Cache-Control: public, max-age=0, must-revalidate
/en/index.html
  Cache-Control: public, max-age=0, must-revalidate
/nl/
  Cache-Control: public, max-age=0, must-revalidate
/nl/index.html
  Cache-Control: public, max-age=0, must-revalidate

# CSS en JS worden geladen met ?v=<hash> via build.mjs: 30 dagen veilig te bewaren.
/styles.css
  Cache-Control: public, max-age=2592000
/app.js
  Cache-Control: public, max-age=2592000
/translations.js
  Cache-Control: public, max-age=2592000

# Lettertypen veranderen nooit: een jaar bewaren.
/fonts/*
  Cache-Control: public, max-age=31536000, immutable

# Boekpagina's en PDF's: 30 dagen. Nieuwe versie = nieuwe bestands- of mapnaam.
/libros/*
  Cache-Control: public, max-age=2592000

# Foto's: een week. Vervang je een foto en moet die direct zichtbaar zijn, geef hem dan een nieuwe naam.
/images/*
  Cache-Control: public, max-age=604800

# Cv's: een dag, zodat een bijgewerkt cv snel bij iedereen staat.
/docs/*
  Cache-Control: public, max-age=86400

/favicon.svg
  Cache-Control: public, max-age=604800
/apple-touch-icon.png
  Cache-Control: public, max-age=604800
`;
}

const generated = {
  'index.html': buildPage('es'),
  'en/index.html': buildPage('en'),
  'nl/index.html': buildPage('nl'),
  '404.html': build404(SITE_BASE),
  'sitemap.xml': buildSitemap(),
  _headers: buildHeaders(),
};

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
  console.log(`CHECK GESLAAGD — alle media, reeksen, vertalingen en ${Object.keys(generated).length} gegenereerde bestanden zijn actueel.`);
  process.exit(0);
}

// Bij --out=<dir>: schone publicatiemap zonder build.mjs, README of .git
if (OUT_DIR !== ROOT) {
  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const copyFile = (rel) => {
    const dest = path.join(OUT_DIR, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(path.join(ROOT, rel), dest);
  };
  const copyDir = (rel) => {
    fs.cpSync(path.join(ROOT, rel), path.join(OUT_DIR, rel), {
      recursive: true,
      filter: (src) => path.basename(src) !== '.DS_Store',
    });
  };
  for (const f of ['styles.css', 'app.js', 'translations.js', 'favicon.svg', 'apple-touch-icon.png', 'robots.txt']) {
    copyFile(f);
  }
  for (const d of ['fonts', 'images', 'docs', 'libros']) {
    copyDir(d);
  }
}

for (const [rel, content] of Object.entries(generated)) {
  const dest = path.join(OUT_DIR, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, content);
}

console.log(
  `Built -> ${path.relative(ROOT, OUT_DIR) || '.'} (base=${SITE_BASE}, css=${vCss}, tr=${vTr}, app=${vApp}, lastmod=${LAST_MOD})`
);
