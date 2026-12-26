/* Alle tekst staat al in de HTML (gemaakt door build.mjs uit translations.js).
   Dit script voegt alleen gedrag toe; zonder JavaScript blijft de pagina volledig leesbaar. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fx = !reduce && !root.hasAttribute('data-bot'); // zoekmachines scrollen niet: die krijgen meteen alles
  var STORE_KEY = 'ar-portfolio-lang';
  var SCROLL_KEY = 'ar-portfolio-scroll';
  var BASE = root.getAttribute('data-base') || '';
  var IS_FILE = location.protocol === 'file:';
  var $ = function (id) { return document.getElementById(id); };

  // Teksten die pas na een handeling verschijnen, in de taal van de pagina
  var uiText = {};
  try { uiText = JSON.parse($('uiText').textContent); } catch (e) {}
  function t(key) { return uiText[key] || ''; }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  // Klik met een toets of de middelste muisknop: de browser opent de link zelf (nieuw tabblad)
  function opensElsewhere(e) { return e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1; }

  // Focus verplaatsen zonder te scrollen. Wie met muis of vinger werkt, krijgt daarbij geen focusrand (Safari toont
  // die anders toch); wie het toetsenbord gebruikt altijd wel. Wat het laatst gebruikt is, telt.
  var usesPointer = false;
  document.addEventListener('pointerdown', function () { usesPointer = true; }, true);
  document.addEventListener('keydown', function () { usesPointer = false; }, true);
  function moveFocus(el) {
    el.focus(usesPointer ? { preventScroll: true, focusVisible: false } : { preventScroll: true });
  }

  // ── Taalkeuze (echte links, versterkt met voorkeur + positiebehoud) ──
  // Positie vastleggen voor de taalwissel. Alle taalversies hebben exact dezelfde opbouw
  // (zelfde secties, functies, boeken, opleidingen …). We onthouden welk onderdeel op de leeslijn
  // (net onder de kop) staat en hoe ver daarin; de nieuwe pagina zet datzelfde punt weer op die
  // hoogte. Is een vertaling langer of korter, dan schuift de positie naar rato mee.
  // Wat in een dichte <details> zit, heeft geen plek op de pagina en telt niet mee; of de oudere functies
  // openstaan gaat daarom ook mee naar de andere taal.
  var ANCHOR_SEL = 'main > section, .section-head, .profile-figure, .profile-copy > *, .area, .case, .t-item, .t-more-row, .book, .pub-notes li, .pub-ids, .degree, .courses li, .c-item';
  var more = $('timelineMore');
  function onPage(n) { return !n.closest('[hidden], details:not([open]) > :not(summary)'); }
  function anchorList() {
    return [].slice.call(document.querySelectorAll(ANCHOR_SEL)).filter(onPage);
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

  document.querySelectorAll('.lang a[data-lang]').forEach(function (a) {
    // Lokaal geopend (file://) toont een map geen pagina: verwijs dan naar index.html zelf
    if (IS_FILE) a.href += 'index.html';
    a.addEventListener('click', function (e) {
      if (opensElsewhere(e)) return;
      e.preventDefault();
      var next = a.getAttribute('data-lang'), dest = a.href;
      try { localStorage.setItem(STORE_KEY, next); } catch (err) {}
      if (next === root.lang) return;
      try {
        var state = captureScrollState();
        if (more && more.open) state.m = 1;
        sessionStorage.setItem(SCROLL_KEY, JSON.stringify(state));
      } catch (err) {}
      // Behoud overige URL-parameters (bv. utm_source), maar verwijder lang en verouderde ankers
      try {
        var sp = new URLSearchParams(location.search);
        sp.delete('lang');
        var qs = sp.toString();
        if (qs) dest += '?' + qs;
      } catch (err) {}
      // Het anker gaat alleen mee zolang de bezoeker nog bij het begin van dat onderdeel staat. Wie verder las,
      // zou in de andere taal anders weer naar dat begin springen.
      var target = location.hash.length > 1 && $(location.hash.slice(1));
      if (target && header && Math.abs(target.getBoundingClientRect().top - header.getBoundingClientRect().bottom) < 40) dest += location.hash;
      location.href = dest;
    });
  });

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

  // Aan het einde van de pagina verschijnt alles: verder scrollen kan dan niet (heel hoge vensters)
  function checkReveals(vh, atEnd) {
    if (!pending.length) return;
    pending = pending.filter(function (n) {
      if (atEnd || n.getBoundingClientRect().top < vh * 0.9) { n.classList.add('in'); return false; }
      return true;
    });
  }

  // ── Tellers ──
  // De tekst in de pagina blijft altijd het echte cijfer (voor zoekmachines, schermlezers en kopiëren);
  // tijdens het oplopen toont de stylesheet het tussengetal uit data-now eroverheen.
  var counters = [];

  function setupCounters() {
    if (!fx) return;
    document.querySelectorAll('[data-count]').forEach(function (n) {
      if (n.getBoundingClientRect().top >= window.innerHeight) counters.push(n);
    });
  }

  function checkCounters(vh) {
    if (!counters.length) return;
    counters = counters.filter(function (n) {
      if (n.getBoundingClientRect().top > vh * 0.97) return true;
      var target = parseInt(n.textContent, 10);
      var t0 = performance.now(), dur = 1500;
      (function step(now) {
        var p = Math.min(1, Math.max(0, (now - t0) / dur));
        if (p === 1) { n.removeAttribute('data-now'); return; }
        n.setAttribute('data-now', Math.round(target * (1 - Math.pow(1 - p, 3))));
        requestAnimationFrame(step);
      })(t0);
      return false;
    });
  }

  // ── Scroll-gekoppelde effecten ──
  var header = $('siteHeader'), bar = $('progressBar');
  var parallax = [], words = [], dots = [], navLinks = [], sections = [];
  var stmtBox = $('statementBox'), rail = $('timelineRail'), fill = $('timelineFill');
  var lastLit = -1, lastBar = -1, lastCurrent = null;

  // Kernzin: de woorden kleuren mee met het scrollen. In de HTML staat de zin één keer; hier komt er een
  // versie per woord naast. Schermlezers houden de hele zin, anders lezen sommige elk woord los voor.
  function splitStatement() {
    if (!fx || !stmtBox) return;
    var text = stmtBox.textContent.trim();
    stmtBox.innerHTML = '<span class="sr-only">' + esc(text) + '</span><span aria-hidden="true">' +
      text.split(/\s+/).map(function (w) { return '<span class="w">' + esc(w) + '</span>'; }).join(' ') + '</span>';
    words = [].slice.call(stmtBox.querySelectorAll('.w'));
  }

  function collect() {
    parallax = [].slice.call(document.querySelectorAll('[data-parallax]'));
    dots = [].slice.call(document.querySelectorAll('.t-dot')).filter(onPage);
    navLinks = [].slice.call(document.querySelectorAll('.nav a, .mobile-nav a'));
    sections = ['perfil', 'proyectos', 'trayectoria', 'publicaciones', 'formacion', 'hoja-de-vida', 'contacto'].map($);
    lastLit = -1; lastCurrent = null;
  }

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  // Telefoons: contact en cv blijven onder in beeld. De balk maakt plaats zodra dezelfde knoppen al op het scherm
  // staan: bovenaan de pagina en vanaf het onderdeel met het cv, waar contact direct onder staat.
  var quick = $('quickBar'), heroActions = $('heroActions');
  var quickEnd = $('hoja-de-vida') && !$('hoja-de-vida').hidden ? $('hoja-de-vida') : $('contacto');
  function updateQuick(vh) {
    if (!quick || !heroActions || !quickEnd || getComputedStyle(quick).display === 'none') return;
    var top = heroActions.getBoundingClientRect();
    var line = header ? header.getBoundingClientRect().bottom : 0;
    var away = top.bottom < line + 12 || top.top > vh - 24;
    quick.classList.toggle('on', away && quickEnd.getBoundingClientRect().top > vh * 0.7);
  }

  var ticking = false;
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }

  function update() {
    ticking = false;
    var y = window.pageYOffset || document.documentElement.scrollTop;
    var vh = window.innerHeight;
    var max = document.documentElement.scrollHeight - vh, atEnd = y >= max - 4;

    var prog = max > 0 ? Math.round(clamp01(y / max) * 1000) / 1000 : 0;
    if (prog !== lastBar) { lastBar = prog; if (bar) bar.style.transform = 'scaleX(' + prog + ')'; }
    if (header) header.classList.toggle('scrolled', y > 24);

    if (fx) {
      checkReveals(vh, atEnd);
      checkCounters(vh);

      // De foto's schuiven iets trager mee. Niet verder dan ze buiten hun kader uitsteken, anders blijft er een strook
      // leeg, en alleen over hele beeldpunten: daartussenin tekent de browser een foto wazig.
      var dpr = window.devicePixelRatio || 1;
      parallax.forEach(function (n) {
        var r = n.parentElement.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var move = (vh / 2 - r.top - r.height / 2) * parseFloat(n.getAttribute('data-parallax'));
        var most = -n.offsetTop - 1, least = r.height - n.offsetHeight + most + 2;
        move = Math.round(Math.max(least, Math.min(most, move)) * dpr) / dpr;
        n.style.transform = 'translate3d(0,' + move.toFixed(3) + 'px,0)';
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

    updateQuick(vh);

    var current = '';
    if (max > 0 && atEnd) {
      current = 'contacto';
    } else {
      sections.forEach(function (s) { if (s && s.getBoundingClientRect().top <= vh * 0.4) current = s.id; });
      if (current === 'proyectos') current = 'trayectoria'; // geen eigen menu-item: de projecten horen bij de ervaring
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
    var label = t(menuOpen() ? 'nav.menuClose' : 'nav.menu');
    if (label) menuBtn.setAttribute('aria-label', label);
  }
  function setMenu(open, restoreFocus) {
    if (!menuBtn || !mnav) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    syncMenuLabel();
    mnav.classList.toggle('open', open);
    mnav.setAttribute('aria-hidden', String(!open));
    if (open) { mnav.removeAttribute('inert'); mnav.scrollTop = 0; }
    else mnav.setAttribute('inert', '');
    [$('inicio'), quick, document.querySelector('footer'), document.querySelector('.skip')].forEach(function (n) {
      if (!n) return;
      if (open) n.setAttribute('inert', ''); else if (!book) n.removeAttribute('inert');
    });
    if (header) header.classList.toggle('menu-open', open);
    document.body.style.overflow = open || book ? 'hidden' : '';
    if (!open && restoreFocus) moveFocus(menuBtn);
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
    var closeWhenWide = function () { if (!navMq.matches && menuOpen()) setMenu(false); };
    window.addEventListener('resize', function () { closeWhenWide(); onScroll(); });
    // Safari en Firefox melden 'resize' soms vóór navMq is bijgewerkt (tablet draaien): daarom telt ook de melding van navMq zelf
    if (navMq.addEventListener) navMq.addEventListener('change', closeWhenWide);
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
    var label = t(currentTheme() === 'dark' ? 'theme.toLight' : 'theme.toDark');
    if (themeBtn && label) {
      themeBtn.setAttribute('aria-label', label);
      themeBtn.setAttribute('title', label);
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
  // Met 'terug' komt een pagina soms uit het geheugen van de browser: dan geldt wat de bezoeker intussen heeft gekozen
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    var saved;
    try { saved = localStorage.getItem(THEME_KEY); } catch (err) { return; }
    if (saved === 'light' || saved === 'dark') root.setAttribute('data-theme', saved);
    else root.removeAttribute('data-theme');
  });

  // ── Boekenlezer (boekgegevens staan als data-attributen op .book-open) ──
  var reader = $('reader'), rStage = $('readerStage'), rPages = $('readerPages');
  var rRange = $('readerRange'), rCount = $('readerCount'), rZoom = $('readerZoom'), rPdf = $('readerPdf');
  var PAGE_W = 1100, PAGE_H = 1556, ASPECT = PAGE_W / PAGE_H;
  var book = null, bookIdx = -1, cur = 0, zoomed = false, lastFocus = null, bookTop = 0, wasSpread = null, pushedHistory = false;
  var rangeTimer = null, closeTimer = null, backTimer = null, hintTimer = null, openRaf = 0;
  var behind = function () { return [$('inicio'), header, quick, document.querySelector('footer'), $('mobileNav'), document.querySelector('.skip')]; };

  function getBookData(idx) {
    var el = document.querySelector('.book-open[data-book="' + idx + '"]');
    var pages = el ? parseInt(el.getAttribute('data-pages'), 10) : 0;
    var folder = el && el.getAttribute('data-folder');
    if (!folder || !pages || !reader) return null;
    // Zonder styles.css (haperende verbinding) staat de lezer onderaan de pagina: dan opent de link gewoon de pdf
    if (getComputedStyle(reader).position !== 'fixed') return null;
    var skipped = el.getAttribute('data-skipped-pages');
    var pdfSize = el.getAttribute('data-pdf-size') || '';
    return {
      el: el,
      title: el.getAttribute('data-title') || '',
      year: el.getAttribute('data-year') || '',
      isbn: el.getAttribute('data-isbn') || '',
      folder: folder,
      pages: pages,
      skippedPdfPages: skipped ? skipped.split(',').map(Number) : null,
      // Alleen met een downloadbare pdf is er een bestandsgrootte en wijst de link naar die pdf
      pdf: pdfSize ? el.getAttribute('href') : '',
      pdfSize: pdfSize
    };
  }

  // Koppelt leesbeeld-index (0-based) aan de officiële PDF-pagina wanneer blanco pagina's zijn overgeslagen
  function pdfPageFor(b, readerIdx) {
    var skipped = b.skippedPdfPages;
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
  function pageUrl(b, i) { return BASE + 'libros/' + b.folder + '/' + (i < 9 ? '0' : '') + (i + 1) + '.webp'; }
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
    var ph = Math.max(100, Math.min(h, w / ASPECT));
    return ph * ASPECT;
  }
  function sizePages() {
    if (!book || !rStage || !rPages) return;
    if (zoomed) {
      var fitW = fitSingleWidth();
      // Altijd daadwerkelijk vergroten (~1,6× vanaf actuele maat, min. 640 px op mobiel, max. 2200 px)
      var zoomW = Math.min(2200, Math.round(Math.max(fitW * 1.6, 640)));
      // Telefoon op zijn kant: de pagina over de volle breedte, dan passen hele regels in beeld
      if (rStage.clientHeight < 500) zoomW = Math.max(zoomW, Math.min(1000, rStage.clientWidth - 24));
      rPages.style.setProperty('--zoom-w', zoomW + 'px');
      return;
    }
    var cs = getComputedStyle(rStage);
    var w = rStage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    var h = rStage.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    var k = rPages.children.length || 1;
    var ph = Math.max(100, Math.min(h, w / (k * ASPECT)));
    rPages.style.setProperty('--ph', ph.toFixed(1) + 'px');
    rPages.style.setProperty('--pw', (ph * ASPECT).toFixed(1) + 'px');
  }
  function preload(i) {
    if (navigator.connection && navigator.connection.saveData) return;
    if (book && i >= 0 && i < book.pages) { var im = new Image(); im.src = pageUrl(book, i); }
  }
  function formatCount(pages) {
    var first = pages[0] + 1, last = pages[pages.length - 1] + 1;
    var base = t('reader.page') + ' ' + (first === last ? first : first + '–' + last) + ' ' + t('reader.of') + ' ' + book.pages;
    if (book.skippedPdfPages) {
      var p1 = pdfPageFor(book, pages[0]), p2 = pdfPageFor(book, pages[pages.length - 1]);
      base += ' (' + t('reader.pdfPage') + ' ' + (p1 === p2 ? p1 : p1 + '–' + p2) + ')';
    }
    return base;
  }
  function syncReaderUi(silent) {
    if (!rZoom) return;
    rZoom.setAttribute('aria-pressed', String(zoomed));
    // Vergroot schuift de pagina in haar eigen vlak: dan moet dat vlak ook met de Tab-toets te bereiken zijn
    [['tabindex', '0'], ['role', 'group'], ['aria-labelledby', 'readerCount']].forEach(function (a) {
      if (zoomed) rStage.setAttribute(a[0], a[1]); else rStage.removeAttribute(a[0]);
    });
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
    status.innerHTML = '<span class="r-spinner" aria-hidden="true"></span><span>' + esc(t('reader.loading')) + '</span>';
    img.onload = function () {
      img.classList.add('ld');
      pageEl.classList.add('loaded');
      // Verwijder laadtekst volledig uit de toegankelijkheidsboom na succes
      status.innerHTML = '';
      status.hidden = true;
    };
    img.onerror = function () {
      var errTxt = t('reader.error');
      pageEl.classList.add('err');
      status.hidden = false;
      status.setAttribute('role', 'alert');
      status.innerHTML = '<span>' + esc(errTxt) + '</span>' +
        '<button type="button" class="r-retry">' + esc(t('reader.retry')) + '</button>';
      status.querySelector('.r-retry').addEventListener('click', function () {
        moveFocus($('readerClose')); // deze knop verdwijnt zo
        loadPageImage(pageEl, pageIdx, true);
      });
    };
    img.src = pageUrl(book, pageIdx) + (bust ? '?r=' + Date.now() : '');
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
    // Een pagina die al in beeld staat, blijft staan (vergroten en verkleinen zonder knippering)
    var shown = {};
    [].slice.call(rPages.children).forEach(function (n) {
      if (n.classList.contains('loaded')) shown[n.getAttribute('data-page')] = n;
      rPages.removeChild(n);
    });
    pages.forEach(function (i) {
      var key = book.folder + '/' + i, pageEl = shown[key];
      if (pageEl) { rPages.appendChild(pageEl); return; }
      pageEl = document.createElement('div');
      pageEl.className = 'r-page';
      pageEl.setAttribute('data-page', key);
      pageEl.innerHTML = '<div class="r-page-status"></div>' +
        '<img width="' + PAGE_W + '" height="' + PAGE_H + '" alt="' +
        esc(book.title + ' — ' + t('reader.page') + ' ' + (i + 1) + ' ' + t('reader.of') + ' ' + book.pages) +
        '" draggable="false" decoding="async">';
      rPages.appendChild(pageEl);
      loadPageImage(pageEl, i, false);
    });
    syncReaderUi(false); // eerst de teller: die bepaalt hoeveel hoogte er voor de bladzijde overblijft
    sizePages();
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
  // inHistory: deze stap staat al in de browsergeschiedenis (terug/vooruit of herladen)
  // Sluiten zet één stap terug in de geschiedenis en die komt pas even later aan (popstate). Opent iemand juist dan
  // een boek, dan krijgt dat zijn eigen stap na aankomst; anders zou de late stap terug het meteen weer sluiten.
  var backAt = 0;
  // Zolang de lezer open is, laat de browser de pagina erachter staan. Anders springt hij bij het sluiten naar het
  // onderdeel dat nog in het adres staat (#publicaciones), weg van het boek.
  function keepPlace(on) { try { history.scrollRestoration = on ? 'manual' : 'auto'; } catch (e) {} }
  function pushReader() {
    keepPlace(true);
    try { history.pushState({ arReader: true, bookIdx: bookIdx, page: cur }, ''); pushedHistory = true; } catch (e) { pushedHistory = false; keepPlace(false); }
  }
  function openReader(idx, startPage, inHistory) {
    var nextBook = reader && getBookData(idx);
    if (!nextBook) return;
    book = nextBook;
    bookIdx = idx;
    if (menuOpen()) setMenu(false); // met 'vooruit' kan de lezer over een open menu heen komen
    clearTimeout(closeTimer);
    clearTimeout(backTimer);
    if (openRaf) cancelAnimationFrame(openRaf);
    cur = Math.max(0, Math.min(book.pages - 1, startPage || 0));
    zoomed = false;
    lastFocus = book.el;
    // Hoogte van het boek in beeld: daar komt het na het sluiten weer. Staat het buiten beeld ('vooruit', herladen), dan bovenaan.
    var box = lastFocus.getBoundingClientRect();
    bookTop = box.bottom > 0 && box.top < window.innerHeight ? box.top : 120;
    reader.classList.remove('zoomed');
    $('readerTitle').textContent = book.title;
    $('readerTitle').setAttribute('lang', 'es');
    $('readerKicker').innerHTML = esc(t('pubs.kicker') + (book.year ? ' · ' + book.year : '')) +
      (book.isbn ? '<span class="reader-isbn"> · ISBN ' + esc(book.isbn) + '</span>' : '');
    rPdf.hidden = !book.pdf;
    if (book.pdf) {
      rPdf.href = book.pdf;
      rPdf.setAttribute('download', book.pdf.split('/').pop());
      rPdf.querySelector('.r-pill-size').textContent = ' · ' + book.pdfSize;
    }
    reader.hidden = false;
    reader.removeAttribute('inert');
    behind().forEach(function (n) { if (n) n.setAttribute('inert', ''); });
    document.body.style.overflow = 'hidden';
    if (!IS_FILE && history.pushState) {
      if (inHistory) {
        pushedHistory = true;
      } else if (!pushedHistory) {
        if (Date.now() - backAt > 1000) pushReader();
      } else {
        syncHistoryState();
      }
    }
    renderReader(0);
    // De tikaanwijzing verdwijnt met een animatie; bij "minder beweging" doet deze klok dat
    clearTimeout(hintTimer);
    if (reduce) hintTimer = setTimeout(function () { reader.classList.add('tapped'); }, 5000);
    openRaf = requestAnimationFrame(function () {
      openRaf = 0;
      if (!book) return;
      reader.classList.add('open');
      openRaf = requestAnimationFrame(function () {
        openRaf = 0;
        if (book && $('readerClose')) moveFocus($('readerClose'));
      });
    });
  }
  function closeReader(fromPopstate) {
    if (!book) return;
    clearTimeout(rangeTimer);
    clearTimeout(closeTimer);
    clearTimeout(backTimer);
    clearTimeout(hintTimer);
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
          backAt = Date.now();
          try { history.back(); } catch (e) { backAt = 0; }
        }
      }, 60);
    } else if (fromPopstate) {
      pushedHistory = false;
    }
    if (lastFocus) moveFocus(lastFocus);
    closeTimer = setTimeout(function () { if (!book) { reader.hidden = true; rPages.innerHTML = ''; } }, 380);
  }

  window.addEventListener('popstate', function (e) {
    var ownStep = backAt, late = ownStep && book && !pushedHistory;
    backAt = 0;
    if (late) { pushReader(); return; }
    if (e.state && e.state.arReader && typeof e.state.bookIdx === 'number') {
      if (!book || bookIdx !== e.state.bookIdx || cur !== (e.state.page || 0)) {
        openReader(e.state.bookIdx, e.state.page, true);
      }
      return;
    }
    if (!book && !ownStep) return;
    if (book) closeReader(true);
    // De browser rondt de stap terug pas hierna af. Zet het boek dan weer op zijn plek, met de focus erop.
    setTimeout(function () {
      if (book) return;
      keepPlace(false);
      var top = Math.min(bookTop, window.innerHeight - 120); // het scherm kan intussen gedraaid zijn
      window.scrollBy({ top: lastFocus.getBoundingClientRect().top - top, behavior: 'instant' });
      if (document.activeElement === document.body) moveFocus(lastFocus);
    }, 0);
  });

  document.addEventListener('click', function (e) {
    var b = e.target.closest('.book-open');
    if (!b || opensElsewhere(e)) return;
    var idx = parseInt(b.getAttribute('data-book'), 10);
    if (getBookData(idx)) {
      e.preventDefault();
      openReader(idx, 0, false);
    }
  });

  // Eerste pagina's alvast ophalen bij aanwijzen/focus (respecteert Save-Data en aantal pagina's)
  var warmed = {};
  function warmBook(e) {
    if (navigator.connection && navigator.connection.saveData) return;
    var b = e.target.closest && e.target.closest('.book-open');
    if (!b) return;
    var pub = getBookData(b.getAttribute('data-book'));
    if (!pub || warmed[pub.folder]) return;
    warmed[pub.folder] = true;
    for (var i = 0; i < Math.min(3, pub.pages); i++) new Image().src = pageUrl(pub, i);
  }
  document.addEventListener('pointerover', warmBook, { passive: true });
  document.addEventListener('focusin', warmBook);

  if (reader) {
    $('readerClose').addEventListener('click', function () { closeReader(false); });

    // Vergroten en weer verkleinen. Met een pagina en een punt erop blijft dat punt onder de vinger of de cursor;
    // met de knop begint de vergrote pagina linksboven, bij de eerste regel.
    function toggleZoom(pageEl, x, y) {
      var pages = visiblePages();
      var at = pageEl ? [].indexOf.call(rPages.children, pageEl) : 0;
      var before = rPages.children[at].getBoundingClientRect();
      if (!zoomed) cur = pages[at];
      zoomed = !zoomed;
      reader.classList.toggle('zoomed', zoomed);
      reader.classList.add('tapped');
      renderReader(0);
      var after = rPages.children[Math.max(0, visiblePages().indexOf(cur))].getBoundingClientRect();
      if (zoomed && pageEl) {
        rStage.scrollLeft += after.left + (x - before.left) / before.width * after.width - x;
        rStage.scrollTop += after.top + (y - before.top) / before.height * after.height - y;
        after = rPages.children[0].getBoundingClientRect();
      }
      if (reduce || !rPages.animate) return;
      // De pagina groeit of krimpt vanaf de plek en de maat die ze net had
      var box = rPages.getBoundingClientRect(), k = before.width / after.width;
      rPages.animate([
        { transformOrigin: '0 0', filter: 'none', transform: 'translate(' + (before.left - box.left - k * (after.left - box.left)) + 'px,' +
          (before.top - box.top - k * (after.top - box.top)) + 'px) scale(' + k + ')' },
        { transformOrigin: '0 0', filter: 'none', transform: 'none' }
      ], { duration: 320, easing: 'cubic-bezier(.16,1,.3,1)' });
    }

    var downX = 0, downY = 0, zoomedAt = 0;
    rStage.addEventListener('pointerdown', function (e) { downX = e.clientX; downY = e.clientY; }, { passive: true });
    rStage.addEventListener('click', function (e) {
      if (!book) return;
      var pageEl = e.target.closest('.r-page.loaded');
      if (!pageEl) {
        if (!zoomed && e.target === rStage) closeReader(false);
        return;
      }
      // Geen tik: vegen of slepen, de tweede helft van een dubbeltik, of een pagina die met twee vingers is vergroot
      if (Math.abs(e.clientX - downX) > 10 || Math.abs(e.clientY - downY) > 10) return;
      if (e.timeStamp - zoomedAt < 400) return;
      if (window.visualViewport && window.visualViewport.scale > 1.02) return;
      zoomedAt = e.timeStamp;
      toggleZoom(pageEl, e.clientX, e.clientY);
    });
    reader.querySelectorAll('[data-dir]').forEach(function (b) {
      b.addEventListener('click', function () { turn(parseInt(b.getAttribute('data-dir'), 10)); });
    });
    rZoom.addEventListener('click', function () { toggleZoom(null); });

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
      var msg = t(msgKey);
      if ($('liveStatus')) {
        $('liveStatus').textContent = msg;
        clearTimeout($('liveStatus')._t);
        $('liveStatus')._t = setTimeout(function () { $('liveStatus').textContent = ''; }, 2000);
      }
      if (label) label.textContent = msg;
      b.classList.toggle('ok', isOk);
      clearTimeout(b._t);
      b._t = setTimeout(function () {
        if (label) label.textContent = t('contact.copy');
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

  // ── Afdrukken: alles tonen (ook de oudere functies) en cijfers op hun eindwaarde ──
  var moreWasOpen = false;
  window.addEventListener('beforeprint', function () {
    document.querySelectorAll('[data-now]').forEach(function (n) { n.removeAttribute('data-now'); });
    counters = [];
    pending.forEach(function (n) { n.classList.add('in'); });
    pending = [];
    if (more) { moreWasOpen = more.open; more.open = true; }
  });
  window.addEventListener('afterprint', function () { if (more) more.open = moreWasOpen; });

  // ── Cv-keuze (echte links; met JavaScript wisselen voorbeeld, gegevens en knoppen direct) ──
  // De cv-knop bovenaan blijft bij de taal van de pagina: het opschrift noemt die versie.
  var cvSwitch = $('cvSwitch'), thumb = $('cvThumb'), thumbTimer = null;
  function showThumb(ok) {
    thumb.hidden = !ok;
    thumb.previousElementSibling.hidden = ok; // getekend reservevoorbeeld
    thumb.classList.remove('swap');
  }
  if (thumb) {
    thumb.addEventListener('load', function () { showThumb(true); });
    thumb.addEventListener('error', function () { showThumb(false); });
    if (thumb.complete && thumb.naturalWidth) showThumb(true);
  }
  if (cvSwitch) {
    cvSwitch.addEventListener('click', function (e) {
      var a = e.target.closest('a[data-cv]');
      if (!a || opensElsewhere(e)) return;
      e.preventDefault();
      cvSwitch.querySelectorAll('a[data-cv]').forEach(function (n) {
        if (n === a) n.setAttribute('aria-current', 'true'); else n.removeAttribute('aria-current');
      });
      ['cvDownload', 'cvView', 'cvDoc'].forEach(function (id) { $(id).href = a.href; });
      $('cvDownload').setAttribute('download', a.getAttribute('data-file'));
      $('cvMeta').innerHTML = a.getAttribute('data-meta').split('|').map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('');
      // Voorbeeld: oude vervaagt, nieuwe komt in beeld zodra die geladen is
      var src = a.getAttribute('data-thumb');
      clearTimeout(thumbTimer);
      if (thumb.getAttribute('src') === src) { thumb.classList.remove('swap'); return; }
      thumb.classList.add('swap');
      thumbTimer = setTimeout(function () {
        thumb.loading = 'eager'; // nu gevraagd, dus niet wachten op scrollen
        thumb.hidden = false;
        thumb.src = src;
      }, 200);
    });
  }

  // ── Voettekst: © loopt vanzelf mee met het jaar ──
  if ($('year')) $('year').textContent = Math.max(Number($('year').textContent), new Date().getFullYear());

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
      if (parsed && parsed.m && more) more.open = true;
      var anchors = parsed && typeof parsed.a === 'number' ? anchorList() : null;
      if (anchors && anchors.length === parsed.n && anchors[parsed.a]) {
        var ar = anchors[parsed.a].getBoundingClientRect();
        var spot = (window.pageYOffset || document.documentElement.scrollTop || 0) + ar.top + clamp01(+parsed.f || 0) * ar.height;
        targetY = Math.max(0, Math.round(spot - (+parsed.at || 0)));
      } else if (parsed && parsed.y > 0) {
        targetY = parsed.y;
      }
      if (targetY > 0) {
        window.scrollTo(0, targetY);
        restoredScroll = true;
      }
    }
  } catch (e) {}

  splitStatement();
  collect();
  setupReveals();
  if (!restoredScroll) setupCounters();
  syncThemeUi();
  syncMenuLabel();
  syncReaderUi(true);
  if (fx) root.classList.add('fx');
  update();
  window.addEventListener('scroll', onScroll, { passive: true });
  // Tijdlijn open- of dichtgeklapt: de lijn en de stippen opnieuw uitlijnen
  if (more) more.addEventListener('toggle', function () { collect(); onScroll(); });
  window.addEventListener('load', onScroll);
  // Vloeiend scrollen begint pas bij de eerste klik op een geladen pagina. Een directe link (#contacto) springt zo
  // meteen naar de goede plek en de browser houdt die vast, ook als de lettertypen later komen en de tekst verschuift.
  document.addEventListener('click', function () {
    if (document.readyState === 'complete') root.classList.add('smooth');
  }, true);
  // Herladen met een open boek: weer openen op dezelfde pagina, zodat ook sluiten en "terug" blijven kloppen
  if (!IS_FILE && history.state && history.state.arReader) openReader(history.state.bookIdx, history.state.page, true);
})();
