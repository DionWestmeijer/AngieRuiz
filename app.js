(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fx = !reduce;
  var LANGS = ['es', 'en', 'nl'];
  var STORE_KEY = 'ar-portfolio-lang';
  var SCROLL_KEY = 'ar-portfolio-scroll';
  var BASE = root.getAttribute('data-base') || '';
  var IS_FILE = location.protocol === 'file:';
  var HAS_TR = typeof translations !== 'undefined';
  var HAS_SITE = typeof SITE !== 'undefined';
  var $ = function (id) { return document.getElementById(id); };

  function assetUrl(p) {
    if (!p) return '';
    if (/^(https?:|mailto:|tel:|\/)/i.test(p)) return p;
    return BASE + p;
  }

  // ── Iconen voor de expertisegebieden ──
  var ICONS = {
    consult: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="17" cy="9.5" r="2.4"/><path d="M15.8 14.2c2.3-.1 4.1 1.3 4.7 4.3"/>',
    projects: '<path d="M12 20v-8"/><path d="M12 12c0-4 2.7-6.5 7-6.5 0 4.2-2.8 6.5-7 6.5Z"/><path d="M12 14.5C12 11.3 9.9 9.5 5 9.5c0 3.4 2.2 5 7 5Z"/><path d="M7.5 20h9"/>',
    procurement: '<rect x="5.5" y="3.5" width="13" height="17" rx="1.6"/><path d="M9 8.5h6M9 12h6M9 16l1.8 1.7 3.7-3.7"/>',
    teaching: '<path d="M3.5 6.5c2.8-1 5.6-1 8.5 1 2.9-2 5.7-2 8.5-1V18c-2.8-1-5.6-1-8.5 1-2.9-2-5.7-2-8.5-1Z"/><path d="M12 7.5V19"/>',
    research: '<path d="M4 20h16"/><path d="M7 17v-5M11.5 17V7M16 17v-8"/>',
    marketing: '<path d="M4 10v4a1 1 0 0 0 1 1h2l5 4V5L7 9H5a1 1 0 0 0-1 1Z"/><path d="M16 9a4 4 0 0 1 0 6M18.6 6.5a7.5 7.5 0 0 1 0 11"/>'
  };
  var COVERS = ['var(--cover-1)', 'var(--cover-2)', 'var(--cover-3)'];

  // ── Taal ──
  function detectBrowserLang() {
    var ls = navigator.languages && navigator.languages.length ? navigator.languages : (navigator.language ? [navigator.language] : []);
    for (var i = 0; i < ls.length; i++) {
      var c = String(ls[i]).toLowerCase().slice(0, 2);
      if (LANGS.indexOf(c) > -1) return c;
    }
    return ls.length ? 'en' : 'es';
  }
  var initialLang = LANGS.indexOf(root.lang) > -1 ? root.lang : 'es';
  var lang = (function () {
    var q = null;
    try { q = new URLSearchParams(location.search).get('lang'); } catch (e) {}
    if (q && LANGS.indexOf(q) > -1) return q;
    if (IS_FILE) {
      try { var s = localStorage.getItem(STORE_KEY); if (s && LANGS.indexOf(s) > -1) return s; } catch (e) {}
      if (initialLang === 'es') return detectBrowserLang();
    }
    return initialLang || (HAS_SITE && SITE.defaultLang) || 'es';
  })();

  function t(key) {
    if (!HAS_TR) return '';
    var d = translations[lang] || {};
    return d[key] != null ? d[key] : (translations.es && translations.es[key] != null ? translations.es[key] : '');
  }
  function L(v) {
    if (v == null) return '';
    if (typeof v === 'string') return v;
    return v[lang] != null ? v[lang] : (v.es || '');
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function svg(paths, sw) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (sw || 1.5) +
      '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
  }
  // Decimale SI-eenheden (1000 bytes = 1 KB, 1.000.000 bytes = 1 MB) — gelijk aan macOS/web
  function formatBytes(bytes) {
    if (!bytes) return '';
    if (bytes < 1000000) return Math.max(1, Math.round(bytes / 1000)) + ' KB';
    return (bytes / 1000000).toLocaleString(lang, { maximumFractionDigits: 1 }) + ' MB';
  }

  // Lees de actuele bestandsgroottes vanaf de door build.mjs gegenereerde HTML (enige waarheid)
  var DOM_CV_SIZES = {};
  if ($('cvSwitch')) {
    $('cvSwitch').querySelectorAll('a[data-cv]').forEach(function (el) {
      var sz = parseInt(el.getAttribute('data-cv-size') || '0', 10);
      if (sz) DOM_CV_SIZES[el.getAttribute('data-cv')] = sz;
    });
  }
  var DOM_BOOK_SIZES = {};
  document.querySelectorAll('.book-open[data-book]').forEach(function (el) {
    var sz = parseInt(el.getAttribute('data-pdf-size') || '0', 10);
    if (sz) DOM_BOOK_SIZES[el.getAttribute('data-book')] = sz;
  });

  // ── Lijsten opbouwen (voor in-page taalwissel op file://) ──
  function renderLists() {
    if (!HAS_TR) return;

    if (typeof expertise !== 'undefined' && $('areasGrid')) {
      $('areasGrid').innerHTML = expertise.map(function (a, i) {
        return '<article class="area reveal" style="--i:' + (i % 3) + '">' +
          '<span class="area-icon">' + svg(ICONS[a.icon] || '') + '</span>' +
          '<h3>' + esc(L(a.title)) + '</h3>' +
          '<p>' + esc(L(a.text)) + '</p>' +
          '<p class="area-tags">' + esc(L(a.tags)) + '</p></article>';
      }).join('');
    }

    if (typeof experience !== 'undefined' && $('timeline')) {
      $('timeline').innerHTML = experience.map(function (x, i) {
        var now = i === 0 && /actual|present|heden/i.test(L(x.date));
        return '<li class="t-item reveal' + (now ? ' current' : '') + '">' +
          '<span class="t-dot" aria-hidden="true"></span>' +
          '<p class="t-date">' + esc(L(x.date)) + '</p>' +
          '<div class="t-body">' +
            '<h3 class="t-role">' + esc(L(x.role)) + '</h3>' +
            '<p class="t-org">' + esc(x.org) + (x.place ? ' <span>· ' + esc(x.place) + '</span>' : '') + '</p>' +
            '<p class="t-text">' + esc(L(x.text)) + '</p>' +
          '</div></li>';
      }).join('');
    }

    if (typeof publications !== 'undefined' && $('books')) {
      var langNote = t('pubs.langNote');
      $('books').innerHTML = publications.map(function (b, i) {
        var readable = !!(b.folder && b.pages);
        var below = lang === 'es' ? b.subtitle : (b.translated && b.translated[lang]);
        var tr = below ? '<p class="book-tr"' + (lang === 'es' ? ' lang="es"' : '') + '>' + esc(below) + '</p>' : '';
        var sum = b.summary && L(b.summary) ? '<p class="book-summary">' + esc(L(b.summary)) + '</p>' : '';
        var kicker = t('pubs.kicker') + (b.year ? ' · ' + b.year : '');
        var cover =
          '<span class="book-cover" style="--cover:' + COVERS[i % COVERS.length] + '">' +
            '<span class="book-kicker">' + esc(kicker) + '</span>' +
            '<span class="book-title" lang="es">' + esc(b.title) + '</span>' +
            '<span class="book-pub">' + esc(b.publisher) + '</span>' +
          '</span>';
        var canPdf = HAS_SITE && SITE.bookDownloads && b.pdf;
        var bookHref = canPdf ? assetUrl(b.pdf) : '#' + (b.id || ('libro-' + (i + 1)));
        var diskSize = DOM_BOOK_SIZES[String(i)] || b.pdfSize || 0;
        var dataAttrs =
          ' data-book="' + i + '"' +
          ' data-folder="' + esc(b.folder || '') + '"' +
          ' data-pages="' + esc(b.pages || 0) + '"' +
          ' data-official-pages="' + esc(b.officialPages || b.pages || 0) + '"' +
          (b.skippedPdfPages ? ' data-skipped-pages="' + esc(b.skippedPdfPages.join(',')) + '"' : '') +
          (canPdf ? ' data-pdf="' + esc(b.pdf) + '" data-pdf-size="' + esc(diskSize) + '"' : '') +
          ' data-title="' + esc(b.title) + '"' +
          ' data-year="' + esc(b.year || '') + '"' +
          ' data-isbn="' + esc(b.isbn || '') + '"';
        var inner = readable
          ? '<a class="book-open" href="' + esc(bookHref) + '"' + dataAttrs + '>' + cover +
              '<span class="book-cta">' + esc(t('pubs.read')) +
              svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 1.7) + '</span></a>'
          : '<div class="book-static">' + cover + '</div>';
        var displayPages = b.officialPages || b.pages;
        var metaParts = [];
        if (b.isbn) metaParts.push('ISBN ' + esc(b.isbn));
        if (displayPages) metaParts.push(esc(displayPages + ' ' + t('pubs.pages')));
        var metaHtml = metaParts.join(' · ') + (langNote ? ' <span class="book-lang-tag">' + esc(langNote) + '</span>' : '');
        return '<article class="book reveal"' + (b.id ? ' id="' + esc(b.id) + '"' : '') + ' style="--i:' + i + '">' + inner + tr + sum +
          (metaHtml ? '<p class="book-isbn">' + metaHtml + '</p>' : '') + '</article>';
      }).join('');
    }

    if (typeof publicationNotes !== 'undefined' && $('pubNotes')) {
      $('pubNotes').innerHTML = publicationNotes.map(function (n, i) {
        return '<li class="reveal" style="--i:' + i + '"><strong>' + esc(L(n.title)) + '</strong><span>' + esc(L(n.meta)) + '</span></li>';
      }).join('');
    }

    if (typeof education !== 'undefined' && $('degrees')) {
      $('degrees').innerHTML = education.map(function (d) {
        var ongoing = d.status === 'ongoing';
        return '<li class="degree">' +
          '<div class="degree-top"><span class="degree-years">' + esc(L(d.years)) + '</span>' +
          '<span class="chip' + (ongoing ? ' ongoing' : '') + '">' + esc(t(ongoing ? 'edu.ongoing' : 'edu.done')) + '</span></div>' +
          '<h3 class="degree-title">' + esc(L(d.title)) + '</h3>' +
          '<p class="degree-school">' + esc(d.school) + ' · ' + esc(L(d.place)) + '</p></li>';
      }).join('');
    }

    if (typeof additionalEducation !== 'undefined' && $('additionalEdu')) {
      $('additionalEdu').innerHTML = additionalEducation.map(function (item, i) {
        return '<li class="reveal" style="--i:' + (i % 2) + '"><span class="course-name">' + esc(L(item.title)) +
          '<span class="course-org">' + esc(item.org) + '</span></span>' +
          '<span class="course-year">' + esc(L(item.years)) + '</span></li>';
      }).join('');
    }

    if (typeof courses !== 'undefined' && $('courses')) {
      $('courses').innerHTML = courses.map(function (c, i) {
        var name = esc(L(c.name)).replace(/(\d) (h|uur)\b/g, '$1&nbsp;$2');
        return '<li class="reveal" style="--i:' + (i % 2) + '"><span class="course-name">' + name +
          '<span class="course-org">' + esc(c.org) + '</span></span>' +
          '<span class="course-year">' + esc(c.year) + '</span></li>';
      }).join('');
    }
  }

  // ── Cv (werkt ook wanneer translations.js niet laadt via DOM data-attributen) ──
  var CVS = {}, cvPick = null, wantedThumb = null;
  if (HAS_SITE) {
    if (SITE.cvUrl) CVS.es = { url: assetUrl(SITE.cvUrl), thumb: assetUrl(SITE.cvThumb), pages: SITE.cvPages, size: DOM_CV_SIZES.es || SITE.cvSize || 0, file: 'Hoja-de-vida-Angie-Paola-Ruiz-Tapias.pdf' };
    if (SITE.cvEnUrl) CVS.en = { url: assetUrl(SITE.cvEnUrl), thumb: assetUrl(SITE.cvEnThumb), pages: SITE.cvEnPages, size: DOM_CV_SIZES.en || SITE.cvEnSize || 0, file: 'CV-Angie-Paola-Ruiz-Tapias-English.pdf' };
  } else if ($('cvSwitch')) {
    $('cvSwitch').querySelectorAll('a[data-cv]').forEach(function (el) {
      var key = el.getAttribute('data-cv');
      var url = el.getAttribute('href');
      if (key && url && url !== '#') {
        CVS[key] = {
          url: url,
          thumb: el.getAttribute('data-cv-thumb') || '',
          pages: parseInt(el.getAttribute('data-cv-pages') || '0', 10),
          size: parseInt(el.getAttribute('data-cv-size') || '0', 10),
          file: el.getAttribute('data-cv-file') || url.split('/').pop(),
          pageWord: el.getAttribute('data-cv-pageword') || ''
        };
      }
    });
  }

  function showThumbError(th, mock) {
    th.classList.remove('swap');
    th.hidden = true;
    th.removeAttribute('src');
    if (mock) mock.hidden = false;
  }

  function syncCv() {
    if (!CVS || !(CVS.es || CVS.en)) return;
    var k = cvPick || (lang === 'es' ? 'es' : 'en');
    if (!CVS[k]) k = CVS.es ? 'es' : 'en';
    var cv = CVS[k];
    if ($('cvBtn')) {
      $('cvBtn').href = cv.url;
      $('cvBtn').setAttribute('download', cv.file);
    }
    ['cvDownload', 'cvView', 'cvDoc'].forEach(function (id) { if ($(id)) $(id).href = cv.url; });
    if ($('cvDownload')) $('cvDownload').setAttribute('download', cv.file);
    if ($('cvSwitch')) {
      $('cvSwitch').querySelectorAll('a[data-cv]').forEach(function (el) {
        if (el.getAttribute('data-cv') === k) el.setAttribute('aria-current', 'true');
        else el.removeAttribute('aria-current');
      });
    }
    if ($('cvMeta')) {
      var meta = ['PDF'];
      var pw = HAS_TR ? t(cv.pages === 1 ? 'cv.page' : 'cv.pages') : cv.pageWord;
      if (cv.pages && pw) meta.push(cv.pages + ' ' + pw);
      if (HAS_TR && !(CVS.es && CVS.en) && t('cv.' + k)) meta.push(t('cv.' + k));
      if (cv.size) meta.push(formatBytes(cv.size));
      if (meta.length > 1) {
        $('cvMeta').innerHTML = meta.map(function (m) { return '<li>' + esc(String(m)) + '</li>'; }).join('');
      }
    }
    var th = $('cvThumb');
    if (!th) return;
    var mock = th.previousElementSibling;
    if (!cv.thumb) { showThumbError(th, mock); return; }
    wantedThumb = cv.thumb;
    var currentSrc = th.getAttribute('src');
    if (!currentSrc) {
      th.onload = function () {
        if (wantedThumb !== cv.thumb) return;
        th.hidden = false;
        if (mock) mock.hidden = true;
      };
      th.onerror = function () { showThumbError(th, mock); };
      th.src = cv.thumb;
      if (th.complete && th.naturalWidth) { th.hidden = false; if (mock) mock.hidden = true; }
    } else if (currentSrc !== cv.thumb) {
      th.classList.add('swap');
      var pre = new Image();
      pre.onload = function () {
        setTimeout(function () {
          if (wantedThumb !== cv.thumb) return;
          th.src = cv.thumb;
          th.hidden = false;
          if (mock) mock.hidden = true;
          th.classList.remove('swap');
        }, 200);
      };
      pre.onerror = function () {
        if (wantedThumb !== cv.thumb) return;
        showThumbError(th, mock);
      };
      pre.src = cv.thumb;
    } else {
      th.classList.remove('swap');
      if (th.complete) {
        if (th.naturalWidth) { th.hidden = false; if (mock) mock.hidden = true; }
        else showThumbError(th, mock);
      } else {
        th.onload = function () { if (wantedThumb === cv.thumb) { th.hidden = false; if (mock) mock.hidden = true; } };
        th.onerror = function () { showThumbError(th, mock); };
      }
    }
  }

  // Pijltje van de bloglink vast aan het laatste woord
  var blogArrow = null;
  function glueBlogArrow() {
    document.querySelectorAll('.blog-link [data-i18n]').forEach(function (n) {
      var loose = n.parentNode.querySelector(':scope > svg');
      if (loose) { blogArrow = loose.outerHTML; loose.remove(); }
      if (blogArrow && !n.querySelector('svg')) {
        n.innerHTML = n.innerHTML.replace(/(\S+)\s*$/, '<span class="nw">$1' + blogArrow + '</span>');
      }
    });
  }

  function syncBlog() {
    if (!HAS_SITE) return;
    var url = SITE.blogUrl || '';
    document.querySelectorAll('[data-blog-wrap]').forEach(function (n) { n.hidden = !url; });
    if (!url) return;
    var href = url;
    try { var u = new URL(url); u.searchParams.set('lang', lang); href = u.href; } catch (e) {}
    document.querySelectorAll('[data-blog]').forEach(function (a) { a.href = href; });
  }

  function syncWhatsApp() {
    if (!HAS_TR) return;
    var num = (HAS_SITE && SITE.whatsapp) || '573043635747';
    var msg = t('contact.waText');
    var href = 'https://wa.me/' + num + (msg ? '?text=' + encodeURIComponent(msg) : '');
    document.querySelectorAll('[data-wa]').forEach(function (a) { a.href = href; });
  }

  function applyStrings() {
    if (!HAS_TR) return;
    document.querySelectorAll('[data-i18n]').forEach(function (n) {
      var v = t(n.getAttribute('data-i18n'));
      if (v) n.innerHTML = v;
    });
    document.querySelectorAll('[data-i18n-attr]').forEach(function (n) {
      n.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var p = pair.split(':');
        if (p.length === 2) {
          var v = t(p[1].trim());
          if (v) n.setAttribute(p[0].trim(), v);
        }
      });
    });
    glueBlogArrow();
    if (t('meta.title')) document.title = t('meta.title');
    if (t('meta.desc') && $('metaDesc')) $('metaDesc').setAttribute('content', t('meta.desc'));
    if ($('statementWords') && t('statement.text')) {
      var words = t('statement.text').trim().split(/\s+/);
      $('statementWords').innerHTML = words.map(function (w) { return '<span class="w">' + esc(w) + '</span>'; }).join(' ');
    }
    syncCv();
    syncBlog();
    syncWhatsApp();
  }

  function langPath(target) {
    return BASE + (target === 'es' ? (BASE ? '' : './') : target + '/');
  }

  // Positie vastleggen voor de taalwissel. Alle taalversies hebben exact dezelfde opbouw
  // (zelfde secties, functies, boeken, opleidingen …). We onthouden welk onderdeel op de leeslijn
  // (net onder de kop) staat en hoe ver daarin; de nieuwe pagina zet datzelfde punt weer op die
  // hoogte. Is een vertaling langer of korter, dan schuift de positie naar rato mee.
  var ANCHOR_SEL = 'main > section, .section-head, .profile-figure, .profile-copy > *, .area, .t-item, .book, .pub-notes li, .degree, .courses li, .c-item';
  function anchorList() {
    return [].slice.call(document.querySelectorAll(ANCHOR_SEL)).filter(function (n) { return !n.closest('[hidden]'); });
  }
  function captureScrollState() {
    var y = Math.round(window.pageYOffset || document.documentElement.scrollTop || 0);
    if (y < 1) return { y: 0 };
    var line = header ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
    var list = anchorList(), pick = -1, next = -1, r;
    for (var i = 0; i < list.length; i++) {
      r = list[i].getBoundingClientRect();
      if (r.top <= line && r.bottom > line) pick = i;        // diepste onderdeel op de leeslijn
      else if (next < 0 && r.top > line) next = i;            // eerste onderdeel daaronder
    }
    // Valt de leeslijn in witruimte van een sectie, dan is het onderdeel dat daar vlak onder
    // begint een preciezer houvast dan de sectie als geheel.
    if (next >= 0 && (pick < 0 || list[pick].contains(list[next]))) {
      r = list[next].getBoundingClientRect();
      if (pick < 0 || r.top - line < (window.innerHeight || 0) * 0.25) return { a: next, n: list.length, f: 0, at: Math.round(r.top), y: y };
    }
    if (pick < 0) return { y: y };
    r = list[pick].getBoundingClientRect();
    return { a: pick, n: list.length, f: r.height ? (line - r.top) / r.height : 0, at: Math.round(line), y: y };
  }

  function setLang(next) {
    if (LANGS.indexOf(next) === -1) return;
    try { localStorage.setItem(STORE_KEY, next); } catch (e) {}
    // Huidige taal opnieuw gekozen: alleen de voorkeur onthouden, niets opnieuw opbouwen
    if (next === lang) return;

    if (!IS_FILE && next !== initialLang) {
      var st = captureScrollState();
      try { sessionStorage.setItem(SCROLL_KEY, JSON.stringify(st)); } catch (e) {}
      var dest = langPath(next);
      // Behoud overige URL-parameters (bv. utm_source), maar verwijder lang en verouderde ankers
      try {
        var sp = new URLSearchParams(location.search);
        sp.delete('lang');
        var qs = sp.toString();
        if (qs) dest += '?' + qs;
      } catch (e) {}
      var hash = location.hash;
      if (hash && hash.length > 1) {
        var hEl = $(hash.slice(1));
        if (hEl && Math.abs(hEl.getBoundingClientRect().top) < 220) dest += hash;
      }
      location.href = dest;
      return;
    }

    // Lokaal via file:// (of al op dezelfde statische pagina)
    lang = next;
    root.lang = next;
    document.querySelectorAll('.lang a[data-lang]').forEach(function (a) {
      if (a.getAttribute('data-lang') === next) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    applyStrings();
    renderLists();
    collect();
    setupReveals();
    syncThemeUi();
    syncMenuLabel();
    syncReaderUi(true);
    update();
  }

  // ── Onthullen bij scrollen ──
  var pending = [];

  function setupReveals() {
    var vh = window.innerHeight;
    document.querySelectorAll('.reveal:not([data-r]), .reveal-clip:not([data-r])').forEach(function (n) {
      n.setAttribute('data-r', '');
      if (!fx || n.getBoundingClientRect().top < vh * 0.94) n.classList.add('in');
      else pending.push(n);
    });
  }

  function checkReveals(vh) {
    if (!pending.length) return;
    pending = pending.filter(function (n) {
      if (!n.isConnected) return false;
      if (n.getBoundingClientRect().top < vh * 0.9) { n.classList.add('in'); return false; }
      return true;
    });
  }

  // ── Tellers ──
  var counters = [];

  function setupCounters() {
    if (!fx) return;
    document.querySelectorAll('[data-count]').forEach(function (n) {
      if (n.getBoundingClientRect().top < window.innerHeight) return;
      n.textContent = '0';
      counters.push(n);
    });
  }

  function checkCounters(vh) {
    if (!counters.length) return;
    counters = counters.filter(function (n) {
      if (n.getBoundingClientRect().top > vh * 0.97) return true;
      var target = parseInt(n.getAttribute('data-count'), 10);
      var t0 = performance.now(), dur = 1500;
      (function step(now) {
        var p = Math.min(1, Math.max(0, (now - t0) / dur));
        n.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(step);
      })(t0);
      return false;
    });
  }

  // ── Scroll-gekoppelde effecten ──
  var header = $('siteHeader'), bar = $('progressBar');
  var parallax = [], words = [], dots = [], navLinks = [], sections = [];
  var stmtBox = $('statementBox'), rail = $('timelineRail'), fill = $('timelineFill');
  var lastLit = -1, lastBar = -1, lastCurrent = null;

  function collect() {
    parallax = [].slice.call(document.querySelectorAll('[data-parallax]'));
    words = [].slice.call(document.querySelectorAll('#statementWords .w'));
    dots = [].slice.call(document.querySelectorAll('.t-dot'));
    navLinks = [].slice.call(document.querySelectorAll('.nav a, .mobile-nav a'));
    sections = ['perfil', 'trayectoria', 'publicaciones', 'formacion', 'contacto'].map($);
    lastLit = -1; lastCurrent = null;
  }

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  var ticking = false;
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }

  function update() {
    ticking = false;
    var y = window.pageYOffset || document.documentElement.scrollTop;
    var vh = window.innerHeight;
    var max = document.documentElement.scrollHeight - vh;

    var prog = max > 0 ? Math.round(clamp01(y / max) * 1000) / 1000 : 0;
    if (prog !== lastBar) { lastBar = prog; if (bar) bar.style.transform = 'scaleX(' + prog + ')'; }
    if (header) header.classList.toggle('scrolled', y > 24);

    if (fx) {
      checkReveals(vh);
      checkCounters(vh);

      parallax.forEach(function (n) {
        var r = n.parentElement.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var c = r.top + r.height / 2 - vh / 2;
        n.style.transform = 'translate3d(0,' + (-c * parseFloat(n.getAttribute('data-parallax'))).toFixed(1) + 'px,0)';
      });

      if (words.length && stmtBox) {
        var sr = stmtBox.getBoundingClientRect();
        var p = clamp01((vh * 0.86 - sr.top) / (sr.height + vh * 0.32));
        var lit = Math.round(p * words.length);
        if (lit !== lastLit) {
          lastLit = lit;
          for (var i = 0; i < words.length; i++) words[i].classList.toggle('on', i < lit);
        }
      }

      if (rail && fill) {
        var rr = rail.getBoundingClientRect();
        var px = Math.max(0, Math.min(rr.height, vh * 0.62 - rr.top));
        fill.style.transform = 'scaleY(' + (rr.height ? px / rr.height : 0) + ')';
        dots.forEach(function (d) {
          var dt = d.getBoundingClientRect();
          d.classList.toggle('on', dt.top + dt.height / 2 - rr.top <= px + 2);
        });
      }
    }

    var current = '';
    if (max > 0 && y >= max - 4) {
      current = 'contacto';
    } else {
      sections.forEach(function (s) { if (s && s.getBoundingClientRect().top <= vh * 0.4) current = s.id; });
    }
    if (current !== lastCurrent) {
      lastCurrent = current;
      navLinks.forEach(function (a) {
        if (a.getAttribute('href') === '#' + current) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    }
  }

  // ── Mobiel menu ──
  var menuBtn = $('menuBtn'), mnav = $('mobileNav');
  function menuOpen() { return menuBtn && menuBtn.getAttribute('aria-expanded') === 'true'; }
  function syncMenuLabel() {
    if (!menuBtn) return;
    var open = menuOpen();
    var lbl = (HAS_TR && t(open ? 'nav.menuClose' : 'nav.menu')) ||
      menuBtn.getAttribute(open ? 'data-label-close' : 'data-label-open') || '';
    if (lbl) menuBtn.setAttribute('aria-label', lbl);
  }
  function setMenu(open, restoreFocus) {
    if (!menuBtn || !mnav) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    syncMenuLabel();
    mnav.classList.toggle('open', open);
    mnav.setAttribute('aria-hidden', String(!open));
    if (open) { mnav.removeAttribute('inert'); mnav.scrollTop = 0; }
    else mnav.setAttribute('inert', '');
    [$('inicio'), document.querySelector('footer'), document.querySelector('.skip')].forEach(function (n) {
      if (!n) return;
      if (open) n.setAttribute('inert', ''); else if (!book) n.removeAttribute('inert');
    });
    if (header) header.classList.toggle('menu-open', open);
    document.body.style.overflow = open || book ? 'hidden' : '';
    if (!open && restoreFocus) menuBtn.focus({ preventScroll: true });
  }
  if (menuBtn && mnav) {
    menuBtn.addEventListener('click', function () { setMenu(!menuOpen()); });
    mnav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    if (header) {
      header.addEventListener('click', function (e) {
        if (menuOpen() && e.target.closest('.brand')) setMenu(false);
      });
    }
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menuOpen()) setMenu(false, true); });
    // Zelfde breekpunt als in styles.css (76.25em = 1220px bij standaardlettergrootte):
    // schaalt mee met de lettergrootte die de bezoeker in de browser heeft ingesteld.
    var navMq = window.matchMedia('(max-width: 76.25em)');
    window.addEventListener('resize', function () { if (!navMq.matches && menuOpen()) setMenu(false); onScroll(); });
  }

  // ── Licht/donker ──
  var THEME_KEY = 'ar-portfolio-theme';
  var themeBtn = $('themeBtn');
  var darkMq = window.matchMedia('(prefers-color-scheme: dark)');
  var themeMetas = [].slice.call(document.querySelectorAll('meta[name="theme-color"]'));
  themeMetas.forEach(function (m) { m.setAttribute('data-default', m.getAttribute('content')); });

  function systemTheme() { return darkMq.matches ? 'dark' : 'light'; }
  function currentTheme() {
    var a = root.getAttribute('data-theme');
    return a === 'dark' || a === 'light' ? a : systemTheme();
  }
  function syncThemeUi() {
    if (themeBtn && HAS_TR) {
      var label = t(currentTheme() === 'dark' ? 'theme.toLight' : 'theme.toDark');
      if (label) {
        themeBtn.setAttribute('aria-label', label);
        themeBtn.setAttribute('title', label);
      }
    }
    var forced = root.hasAttribute('data-theme');
    var paper = getComputedStyle(root).getPropertyValue('--paper').trim();
    themeMetas.forEach(function (m) {
      m.setAttribute('content', forced && paper ? paper : m.getAttribute('data-default'));
    });
  }
  function applyTheme(next) {
    if (next === systemTheme()) {
      root.removeAttribute('data-theme');
      try { localStorage.removeItem(THEME_KEY); } catch (e) {}
    } else {
      root.setAttribute('data-theme', next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    }
    syncThemeUi();
  }
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      if (reduce || !document.startViewTransition) { applyTheme(next); return; }
      var r = themeBtn.getBoundingClientRect();
      var x = r.left + r.width / 2, y = r.top + r.height / 2;
      var radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
      var vt = document.startViewTransition(function () { applyTheme(next); });
      vt.ready.then(function () {
        root.animate(
          { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + radius + 'px at ' + x + 'px ' + y + 'px)'] },
          { duration: 700, easing: 'cubic-bezier(.16,1,.3,1)', pseudoElement: '::view-transition-new(root)' }
        );
      }).catch(function () {});
    });
  }
  if (darkMq.addEventListener) darkMq.addEventListener('change', syncThemeUi);
  new MutationObserver(syncThemeUi).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  // ── Boekenlezer (werkt ook zonder translations.js via data-attributen op .book-open) ──
  var reader = $('reader'), rStage = $('readerStage'), rPages = $('readerPages');
  var rRange = $('readerRange'), rCount = $('readerCount'), rZoom = $('readerZoom'), rPdf = $('readerPdf');
  var PAGE_W = 1100, PAGE_H = 1556, ASPECT = PAGE_W / PAGE_H;
  var book = null, bookIdx = -1, cur = 0, zoomed = false, lastFocus = null, wasSpread = null, pushedHistory = false;
  var rangeTimer = null, closeTimer = null, backTimer = null, openRaf = 0;
  var behind = function () { return [$('inicio'), header, document.querySelector('footer'), $('mobileNav'), document.querySelector('.skip')]; };

  function getBookData(idx, trigger) {
    var el = trigger || document.querySelector('.book-open[data-book="' + idx + '"]');
    var domSize = DOM_BOOK_SIZES[String(idx)] || (el ? parseInt(el.getAttribute('data-pdf-size') || '0', 10) : 0);
    if (typeof publications !== 'undefined' && publications[idx]) {
      var pub = publications[idx];
      return {
        title: pub.title,
        year: pub.year,
        isbn: pub.isbn,
        folder: pub.folder,
        pages: pub.pages,
        officialPages: pub.officialPages || pub.pages,
        skippedPdfPages: pub.skippedPdfPages || null,
        pdf: pub.pdf,
        pdfSize: domSize || pub.pdfSize || 0
      };
    }
    if (!el) return null;
    var pages = parseInt(el.getAttribute('data-pages') || '0', 10);
    var folder = el.getAttribute('data-folder') || '';
    if (!folder || !pages) return null;
    var skipAttr = el.getAttribute('data-skipped-pages') || '';
    return {
      title: el.getAttribute('data-title') || '',
      year: el.getAttribute('data-year') || '',
      isbn: el.getAttribute('data-isbn') || '',
      folder: folder,
      pages: pages,
      officialPages: parseInt(el.getAttribute('data-official-pages') || String(pages), 10),
      skippedPdfPages: skipAttr ? skipAttr.split(',').map(function (n) { return parseInt(n, 10); }) : null,
      pdf: el.getAttribute('data-pdf') || '',
      pdfSize: domSize
    };
  }

  // Koppelt leesbeeld-index (0-based) aan de officiële PDF-pagina wanneer blanco pagina's zijn overgeslagen
  function pdfPageFor(b, readerIdx) {
    var skipped = b && b.skippedPdfPages;
    if (!skipped || !skipped.length) return readerIdx + 1;
    var pdfP = 0, seen = 0;
    while (seen <= readerIdx) {
      pdfP++;
      if (skipped.indexOf(pdfP) === -1) seen++;
    }
    return pdfP;
  }

  function isSpread() {
    if (zoomed || !rStage) return false;
    var w = rStage.clientWidth, h = rStage.clientHeight;
    return w >= 900 && w / Math.max(h, 1) > 1.15;
  }
  function pageUrl(i) { return assetUrl('libros/' + book.folder + '/' + (i < 9 ? '0' : '') + (i + 1) + '.webp'); }
  function visiblePages(idx) {
    var c = idx != null ? idx : cur;
    if (!isSpread() || c === 0) return [c];
    var s = c % 2 === 1 ? c : c - 1;
    return s + 1 < book.pages ? [s, s + 1] : [s];
  }
  function fitSingleWidth() {
    if (!rStage) return 400;
    var cs = getComputedStyle(rStage);
    var w = rStage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    var h = rStage.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    var ph = Math.max(120, Math.min(h, w / ASPECT));
    return ph * ASPECT;
  }
  function sizePages() {
    if (!book || !rStage || !rPages) return;
    if (zoomed) {
      var fitW = fitSingleWidth();
      // Altijd daadwerkelijk vergroten (~1,6× vanaf actuele maat, min. 640 px op mobiel, max. 2200 px)
      var zoomW = Math.min(2200, Math.round(Math.max(fitW * 1.6, 640)));
      rPages.style.setProperty('--zoom-w', zoomW + 'px');
      return;
    }
    var cs = getComputedStyle(rStage);
    var w = rStage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    var h = rStage.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    var k = rPages.children.length || 1;
    var ph = Math.max(120, Math.min(h, w / (k * ASPECT)));
    rPages.style.setProperty('--ph', ph.toFixed(1) + 'px');
    rPages.style.setProperty('--pw', (ph * ASPECT).toFixed(1) + 'px');
  }
  function preload(i) {
    if (navigator.connection && navigator.connection.saveData) return;
    if (book && i >= 0 && i < book.pages) { var im = new Image(); im.src = pageUrl(i); }
  }
  function formatCount(pages) {
    var first = pages[0] + 1, last = pages[pages.length - 1] + 1;
    var base = (t('reader.page') || 'Página') + ' ' + (first === last ? first : first + '–' + last) + ' ' + (t('reader.of') || 'de') + ' ' + book.pages;
    if (book.skippedPdfPages && book.skippedPdfPages.length) {
      var p1 = pdfPageFor(book, pages[0]), p2 = pdfPageFor(book, pages[pages.length - 1]);
      var pdfLbl = t('reader.pdfPage') || 'PDF p.';
      base += ' (' + pdfLbl + ' ' + (p1 === p2 ? p1 : p1 + '–' + p2) + ')';
    }
    return base;
  }
  function syncReaderUi(silent) {
    if (!rZoom) return;
    rZoom.setAttribute('aria-pressed', String(zoomed));
    var zl = t(zoomed ? 'reader.fit' : 'reader.zoom');
    if (zl) { rZoom.setAttribute('aria-label', zl); rZoom.setAttribute('title', zl); }
    if (!book) return;
    var pages = visiblePages(), first = pages[0] + 1, last = pages[pages.length - 1] + 1;
    if (silent) rCount.setAttribute('aria-live', 'off');
    else rCount.setAttribute('aria-live', 'polite');
    rCount.textContent = formatCount(pages);
    rRange.max = String(book.pages);
    rRange.value = String(first);
    reader.querySelectorAll('[data-dir]').forEach(function (b) {
      b.disabled = b.getAttribute('data-dir') === '-1' ? first <= 1 : last >= book.pages;
    });
  }
  function loadPageImage(pageEl, pageIdx, bust) {
    var img = pageEl.querySelector('img');
    var status = pageEl.querySelector('.r-page-status');
    pageEl.classList.remove('loaded', 'err');
    img.classList.remove('ld');
    status.hidden = false;
    status.setAttribute('role', 'status');
    status.innerHTML = '<span class="r-spinner" aria-hidden="true"></span><span>' + esc(t('reader.loading') || 'Cargando…') + '</span>';
    img.onload = function () {
      img.classList.add('ld');
      pageEl.classList.add('loaded');
      // Verwijder laadtekst volledig uit de toegankelijkheidsboom na succes
      status.innerHTML = '';
      status.hidden = true;
    };
    img.onerror = function () {
      var errTxt = t('reader.error') || 'No se pudo cargar esta página.';
      pageEl.classList.add('err');
      status.hidden = false;
      status.setAttribute('role', 'alert');
      status.innerHTML = '<span>' + esc(errTxt) + '</span>' +
        '<button type="button" class="r-retry">' + esc(t('reader.retry') || 'Reintentar') + '</button>';
      status.querySelector('.r-retry').addEventListener('click', function () {
        loadPageImage(pageEl, pageIdx, true);
      });
      if ($('liveStatus')) $('liveStatus').textContent = errTxt;
    };
    img.src = pageUrl(pageIdx) + (bust ? '?r=' + Date.now() : '');
    if (img.complete && img.naturalWidth) {
      img.classList.add('ld');
      pageEl.classList.add('loaded');
      status.innerHTML = '';
      status.hidden = true;
    }
  }
  function syncHistoryState() {
    if (!IS_FILE && pushedHistory && history.replaceState && book) {
      try { history.replaceState({ arReader: true, bookIdx: bookIdx, page: cur }, ''); } catch (e) {}
    }
  }
  function renderReader(dir) {
    if (!book) return;
    var pages = visiblePages();
    wasSpread = pages.length === 2 || isSpread();
    rPages.className = 'reader-pages' + (pages.length === 2 ? ' spread' : '');
    rPages.innerHTML = pages.map(function (i) {
      var pAlt = (book.title ? book.title + ' — ' : '') + (t('reader.page') || 'Página') + ' ' + (i + 1) + ' ' + (t('reader.of') || 'de') + ' ' + book.pages;
      return '<div class="r-page"><div class="r-page-status"></div>' +
        '<img width="' + PAGE_W + '" height="' + PAGE_H +
        '" alt="' + esc(pAlt) + '" draggable="false" decoding="async"></div>';
    }).join('');
    [].slice.call(rPages.querySelectorAll('.r-page')).forEach(function (pageEl, idx) {
      loadPageImage(pageEl, pages[idx], false);
    });
    sizePages();
    syncReaderUi(false);
    syncHistoryState();
    if (zoomed) { rStage.scrollTop = 0; rStage.scrollLeft = 0; }
    if (dir && !reduce && rPages.animate) {
      rPages.animate([{ opacity: 0, transform: 'translateX(' + (dir * 26) + 'px)' }, { opacity: 1, transform: 'none' }],
        { duration: 360, easing: 'cubic-bezier(.16,1,.3,1)' });
    }
    var lastShown = pages[pages.length - 1];
    preload(lastShown + 1); preload(lastShown + 2); preload(pages[0] - 1);
  }
  function turn(dir) {
    if (!book) return;
    var pages = visiblePages(), target;
    if (dir > 0) target = pages[pages.length - 1] + 1;
    else {
      if (pages[0] === 0) return;
      target = isSpread() ? Math.max(0, pages[0] - 2) : pages[0] - 1;
    }
    if (target < 0 || target >= book.pages) return;
    cur = target;
    renderReader(dir);
  }
  function openReader(idx, trigger, fromPopstate, startPage) {
    if (!reader) return;
    var nextBook = getBookData(idx, trigger);
    if (!nextBook) return;
    book = nextBook;
    bookIdx = idx;
    clearTimeout(closeTimer);
    clearTimeout(backTimer);
    if (openRaf) cancelAnimationFrame(openRaf);
    cur = Math.max(0, Math.min(book.pages - 1, startPage || 0));
    zoomed = false;
    lastFocus = trigger || lastFocus;
    reader.classList.remove('zoomed');
    $('readerTitle').textContent = book.title;
    $('readerTitle').setAttribute('lang', 'es');
    $('readerKicker').innerHTML = esc((t('pubs.kicker') || 'Libro') + (book.year ? ' · ' + book.year : '')) +
      (book.isbn ? ' · <span class="nw">ISBN ' + esc(book.isbn) + '</span>' : '');
    var canDownload = (!HAS_SITE || SITE.bookDownloads) && book.pdf;
    rPdf.hidden = !canDownload;
    if (canDownload) {
      var pdfHref = assetUrl(book.pdf);
      var pdfName = book.pdf.split('/').pop();
      var sizeText = book.pdfSize ? formatBytes(book.pdfSize) : '';
      rPdf.href = pdfHref;
      rPdf.setAttribute('download', pdfName);
      var sizeEl = rPdf.querySelector('.r-pill-size');
      if (sizeEl) sizeEl.textContent = sizeText ? ' · ' + sizeText : '';
    }
    reader.hidden = false;
    reader.removeAttribute('inert');
    behind().forEach(function (n) { if (n) n.setAttribute('inert', ''); });
    document.body.style.overflow = 'hidden';
    if (!IS_FILE && history.pushState) {
      if (fromPopstate) {
        pushedHistory = true;
      } else if (!pushedHistory) {
        try { history.pushState({ arReader: true, bookIdx: idx, page: cur }, ''); pushedHistory = true; } catch (e) { pushedHistory = false; }
      } else {
        syncHistoryState();
      }
    }
    renderReader(0);
    openRaf = requestAnimationFrame(function () {
      openRaf = 0;
      if (!book) return;
      reader.classList.add('open');
      openRaf = requestAnimationFrame(function () {
        openRaf = 0;
        if (book && $('readerClose')) $('readerClose').focus({ preventScroll: true });
      });
    });
  }
  function closeReader(fromPopstate) {
    if (!book) return;
    clearTimeout(rangeTimer);
    clearTimeout(closeTimer);
    clearTimeout(backTimer);
    if (openRaf) { cancelAnimationFrame(openRaf); openRaf = 0; }
    book = null;
    bookIdx = -1;
    reader.classList.remove('open');
    reader.setAttribute('inert', '');
    behind().forEach(function (n) { if (n && n.id !== 'mobileNav') n.removeAttribute('inert'); });
    document.body.style.overflow = '';
    if (pushedHistory && !fromPopstate) {
      backTimer = setTimeout(function () {
        if (!book && pushedHistory) {
          pushedHistory = false;
          try { history.back(); } catch (e) {}
        }
      }, 60);
    } else if (fromPopstate) {
      pushedHistory = false;
    }
    if (lastFocus) lastFocus.focus({ preventScroll: true });
    closeTimer = setTimeout(function () { if (!book) { reader.hidden = true; rPages.innerHTML = ''; } }, 380);
  }

  window.addEventListener('popstate', function (e) {
    if (e.state && e.state.arReader && typeof e.state.bookIdx === 'number') {
      if (!book || bookIdx !== e.state.bookIdx || cur !== (e.state.page || 0)) {
        openReader(e.state.bookIdx, null, true, e.state.page || 0);
      }
      return;
    }
    if (book) closeReader(true);
  });

  document.addEventListener('click', function (e) {
    var b = e.target.closest('.book-open');
    if (!b || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1) return;
    var idx = parseInt(b.getAttribute('data-book'), 10);
    if (getBookData(idx, b)) {
      e.preventDefault();
      openReader(idx, b, false, 0);
    }
  });

  // Eerste pagina's alvast ophalen bij aanwijzen/focus (respecteert Save-Data en aantal pagina's)
  var warmed = {};
  function warmBook(e) {
    if (navigator.connection && navigator.connection.saveData) return;
    var b = e.target.closest && e.target.closest('.book-open');
    if (!b) return;
    var pub = getBookData(parseInt(b.getAttribute('data-book'), 10), b);
    if (!pub || !pub.folder || !pub.pages || warmed[pub.folder]) return;
    warmed[pub.folder] = true;
    var count = Math.min(3, pub.pages);
    for (var i = 1; i <= count; i++) {
      var im = new Image();
      im.src = assetUrl('libros/' + pub.folder + '/' + (i < 10 ? '0' : '') + i + '.webp');
    }
  }
  document.addEventListener('pointerover', warmBook, { passive: true });
  document.addEventListener('focusin', warmBook);

  if (reader) {
    $('readerClose').addEventListener('click', function () { closeReader(false); });
    rStage.addEventListener('click', function (e) {
      if (!zoomed && e.target === rStage) closeReader(false);
    });
    reader.querySelectorAll('[data-dir]').forEach(function (b) {
      b.addEventListener('click', function () { turn(parseInt(b.getAttribute('data-dir'), 10)); });
    });
    rZoom.addEventListener('click', function () {
      zoomed = !zoomed;
      reader.classList.toggle('zoomed', zoomed);
      renderReader(0);
    });

    function resolveSliderTarget(rawVal) {
      var target = Math.max(0, Math.min(book.pages - 1, rawVal - 1));
      var currentPages = visiblePages();
      if (currentPages.length === 2 && target === currentPages[1] && currentPages[1] + 1 < book.pages) {
        target = currentPages[1] + 1;
      }
      return target;
    }

    rRange.addEventListener('input', function () {
      if (!book) return;
      var target = resolveSliderTarget(parseInt(rRange.value, 10));
      var nextPages = visiblePages(target);
      rCount.setAttribute('aria-live', 'off');
      rCount.textContent = formatCount(nextPages);
      clearTimeout(rangeTimer);
      rangeTimer = setTimeout(function () {
        if (!book) return;
        if (visiblePages().indexOf(target) > -1) { syncReaderUi(false); return; }
        var dir = target > cur ? 1 : -1;
        cur = target;
        renderReader(dir);
      }, 90);
    });
    rRange.addEventListener('change', function () {
      if (!book) return;
      clearTimeout(rangeTimer);
      var target = resolveSliderTarget(parseInt(rRange.value, 10));
      if (visiblePages().indexOf(target) > -1) { syncReaderUi(false); return; }
      var dir = target > cur ? 1 : -1;
      cur = target;
      renderReader(dir);
    });

    document.addEventListener('keydown', function (e) {
      if (!book) return;
      if (e.key === 'Escape') { e.preventDefault(); closeReader(false); return; }
      if (e.key === 'Tab') {
        var f = [].slice.call(reader.querySelectorAll('button, a[href], input')).filter(function (n) {
          return !n.disabled && !n.hidden && n.offsetParent !== null;
        });
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
        return;
      }
      if (e.target === rRange) return;
      // Ingezoomd: pijltjestoetsen scrollen verticaal én horizontaal door de pagina; PageUp/PageDown bladeren
      if (zoomed) {
        var beh = reduce ? 'auto' : 'smooth';
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          rStage.scrollBy({ top: (e.key === 'ArrowDown' ? 1 : -1) * Math.round(rStage.clientHeight * 0.25), behavior: beh });
          return;
        }
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          rStage.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * Math.round(rStage.clientWidth * 0.25), behavior: beh });
          return;
        }
      }
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); turn(1); }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); turn(-1); }
      else if (e.key === 'Home') { e.preventDefault(); cur = 0; renderReader(-1); }
      else if (e.key === 'End') { e.preventDefault(); cur = book.pages - 1; renderReader(1); }
    });

    var touchX = null, touchY = 0;
    rStage.addEventListener('touchstart', function (e) {
      touchX = e.touches.length === 1 ? e.touches[0].clientX : null;
      touchY = e.touches.length === 1 ? e.touches[0].clientY : 0;
    }, { passive: true });
    rStage.addEventListener('touchend', function (e) {
      if (touchX === null || zoomed) return;
      var pinched = window.visualViewport && window.visualViewport.scale > 1.02;
      var dx = e.changedTouches[0].clientX - touchX, dy = e.changedTouches[0].clientY - touchY;
      touchX = null;
      if (!pinched && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) turn(dx < 0 ? 1 : -1);
    }, { passive: true });

    window.addEventListener('resize', function () {
      if (!book) return;
      if (isSpread() !== wasSpread) renderReader(0); else sizePages();
    });
  }

  // ── Taalknoppen (echte links, versterkt met voorkeur + positiebehoud) ──
  document.querySelectorAll('.lang a[data-lang]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1) return;
      e.preventDefault();
      setLang(a.getAttribute('data-lang'));
    });
  });

  // ── Kopieerknoppen (platformspecifieke hulptekst als klembord niet beschikbaar is) ──
  function fallbackCopyKey() {
    if (window.matchMedia('(pointer: coarse)').matches) return 'contact.selectedTouch';
    if (/Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '')) return 'contact.selectedMac';
    return 'contact.selected';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-copy]');
    if (!b) return;
    var label = b.querySelector('span');
    var showFeedback = function (msgKey, isOk) {
      var msg = t(msgKey) || (isOk ? 'Copiado' : 'Ctrl+C');
      if ($('liveStatus')) {
        $('liveStatus').textContent = msg;
        clearTimeout($('liveStatus')._t);
        $('liveStatus')._t = setTimeout(function () { $('liveStatus').textContent = ''; }, 2000);
      }
      if (label) label.textContent = msg;
      b.classList.toggle('ok', isOk);
      clearTimeout(b._t);
      b._t = setTimeout(function () {
        if (label) label.textContent = t('contact.copy') || b.getAttribute('data-copy-label') || 'Copiar';
        b.classList.remove('ok');
      }, 1800);
    };
    var selectText = function () {
      var target = $(b.getAttribute('data-target'));
      if (target) {
        var range = document.createRange();
        range.selectNodeContents(target);
        var sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }
      showFeedback(fallbackCopyKey(), false);
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(b.getAttribute('data-copy')).then(
          function () { showFeedback('contact.copied', true); },
          selectText
        );
      } else { selectText(); }
    } catch (err) { selectText(); }
  });

  // ── Afdrukken: alles tonen en cijfers op hun eindwaarde ──
  window.addEventListener('beforeprint', function () {
    document.querySelectorAll('[data-count]').forEach(function (n) { n.textContent = n.getAttribute('data-count'); });
    counters = [];
    pending.forEach(function (n) { n.classList.add('in'); });
    pending = [];
  });

  // ── Cv-wisselknop (echte links, met JS wisselt voorbeeld + knoppen direct) ──
  if (CVS.es || CVS.en) {
    if ($('hoja-de-vida')) $('hoja-de-vida').hidden = false;
    if ($('cvBtn')) $('cvBtn').hidden = false;
    if ($('footerCvItem')) $('footerCvItem').hidden = false;
    if ($('cvSwitch')) {
      $('cvSwitch').hidden = !(CVS.es && CVS.en);
      $('cvSwitch').addEventListener('click', function (e) {
        var a = e.target.closest('a[data-cv]');
        if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1) return;
        e.preventDefault();
        cvPick = a.getAttribute('data-cv');
        syncCv();
      });
    }
  } else if (HAS_SITE) {
    if ($('hoja-de-vida')) $('hoja-de-vida').hidden = true;
    if ($('cvBtn')) $('cvBtn').hidden = true;
    if ($('footerCvItem')) $('footerCvItem').hidden = true;
  }

  // ── Start ──
  root.lang = lang;
  document.querySelectorAll('.lang a[data-lang]').forEach(function (a) {
    if (a.getAttribute('data-lang') === lang) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  if (lang !== initialLang) {
    applyStrings();
    renderLists();
  } else {
    glueBlogArrow();
    syncCv();
    syncBlog();
    syncWhatsApp();
  }

  // ── Scrollpositie herstellen na taalwissel (zelfde plek in hetzelfde onderdeel) ──
  // Pas nu de pagina compleet is, en vóór de reveal-animaties die van de positie afhangen.
  var restoredScroll = false;
  try {
    var savedRaw = sessionStorage.getItem(SCROLL_KEY);
    if (savedRaw != null) {
      sessionStorage.removeItem(SCROLL_KEY);
      var parsed = null;
      try { parsed = JSON.parse(savedRaw); } catch (e) { parsed = { y: parseInt(savedRaw, 10) || 0 }; }
      var targetY = 0;
      var anchors = parsed && typeof parsed.a === 'number' ? anchorList() : null;
      if (anchors && anchors.length === parsed.n && anchors[parsed.a]) {
        var ar = anchors[parsed.a].getBoundingClientRect();
        var spot = (window.pageYOffset || document.documentElement.scrollTop || 0) + ar.top + clamp01(+parsed.f || 0) * ar.height;
        targetY = Math.max(0, Math.round(spot - (+parsed.at || 0)));
      } else if (parsed && parsed.y > 0) {
        targetY = parsed.y;
      }
      if (targetY > 0) {
        window.scrollTo({ top: targetY, behavior: 'instant' });
        restoredScroll = true;
      }
    }
  } catch (e) {}

  collect();
  setupReveals();
  if (!restoredScroll) setupCounters();
  syncThemeUi();
  syncMenuLabel();
  syncReaderUi(true);
  if (fx) root.classList.add('fx');
  update();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('load', onScroll);
})();
