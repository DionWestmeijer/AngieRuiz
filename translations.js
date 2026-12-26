/**
 * ================================================================
 *  INHOUD & VERTALINGEN — portfolio Angie Paola Ruiz Tapias
 * ================================================================
 *
 *  Alle teksten en gegevens van de site staan in dit bestand.
 *  Draai na aanpassingen `node build.mjs`: dat controleert de inhoud en werkt
 *  de pagina's in alle drie de talen bij. Alleen de build leest dit bestand;
 *  bezoekers laden het niet, want alle tekst staat al in de HTML.
 *
 *  1. SITE          algemene instellingen, contactgegevens en cv-links
 *  2. translations  korte teksten per taal — es is de hoofdtaal
 *  3. Lijsten       expertise, cases, experience, publications,
 *                   publicationNotes, education, additionalEducation, courses
 *
 *  Opmaak in teksten:  <em>…</em> = cursief in accentkleur
 *
 *  Bron van de gegevens: haar hoja de vida (versie augustus 2026).
 *  Houd site en cv gelijk: werkgevers in Colombia vergelijken ze.
 */

// ── 1. ALGEMEEN ────────────────────────────────────────────────
const SITE = {
  siteUrl: "https://angieruizconsulting.com",
  siteName: "Angie Ruiz Consulting",
  authorName: "Angie Paola Ruiz Tapias",
  shortName: "Angie Ruiz Tapias", // naast het logo, en als tweede naam voor zoekmachines
  givenName: "Angie Paola",
  familyName: "Ruiz Tapias",

  // Contactgegevens (op één plek beheerd voor HTML, knoppen en JSON-LD).
  // Tip: zodra Cloudflare Email Routing actief is, kun je dit wijzigen naar
  // bv. "contacto@angieruizconsulting.com".
  email: "angiepaolaruiz@gmail.com",
  phone: "+573043635747",
  phoneDisplay: "+57 304 363 5747",
  whatsapp: "573043635747",
  location: "Barranquilla, Colombia",
  linkedinUrl: "https://www.linkedin.com/in/angie-ruiz-tapias-a456001ba/",
  instagramUrl: "https://www.instagram.com/angieruizt_/",
  instagramHandle: "@angieruizt_",

  // Controleerbare gegevens voor universiteiten en overheden: ORCID en CvLAC staan onder Publicaties.
  // CvLAC: plak hier het openbare adres van haar cv bij Minciencias. Leeg laten = niet tonen.
  orcidUrl: "https://orcid.org/0009-0003-1795-9955",
  cvlacUrl: "",

  // Vierkante pasfoto die meegaat met de knop "Guardar contacto" (.vcf, gemaakt door build.mjs)
  contactPhoto: "images/angie-contacto.jpg",

  // Pad naar haar cv als PDF in dit project, bv. "docs/Hoja-de-vida-Angie-Paola-Ruiz-Tapias.pdf".
  // Leeg laten = de cv-knoppen en -sectie worden niet getoond.
  cvUrl: "docs/Hoja-de-vida-Angie-Paola-Ruiz-Tapias.pdf",

  // Voorbeeld van de eerste pagina en het aantal pagina's voor de cv-sectie boven Contact.
  // Bestandsgroottes in bytes worden automatisch vanaf schijf gelezen door `build.mjs`.
  cvThumb: "docs/hoja-de-vida-p1.webp",
  cvPages: 4,

  // Engelse versie van het cv (leeg laten = alleen de Spaanse versie, zonder keuzeknop; pas dan ook
  // de teksten aan die twee talen noemen: "hero.cv" in het Nederlands en "cv.desc" in alle talen)
  cvEnUrl: "docs/CV-Angie-Paola-Ruiz-Tapias-English.pdf",
  cvEnThumb: "docs/cv-english-p1.webp",
  cvEnPages: 4,

  // Knop "Descargar PDF" in de boekenlezer (bestanden staan in libros/).
  // Zet op false als de boeken alleen bekeken mogen worden.
  bookDownloads: true,

  // Adres van haar blog. Staat alleen in de voettekst; de gekozen taal gaat mee
  // (?lang=es/en/nl). Leeg laten ("") = geen verwijzing.
  blogUrl: "https://blog.angieruizconsulting.com/",

  // Jaartal in de voettekst (© 2026). Loopt in de browser vanzelf mee met het lopende jaar.
  copyrightYear: 2026
};

// ── 2. KORTE TEKSTEN ───────────────────────────────────────────
const translations = {

  es: {
    "nav.profile":      "Perfil",
    "nav.career":       "Trayectoria",
    "nav.pubs":         "Publicaciones",
    "nav.edu":          "Formación",
    "nav.cv":           "Hoja de vida",
    "nav.contact":      "Contacto",
    "nav.menu":         "Abrir menú",
    "nav.menuClose":    "Cerrar menú",
    "nav.lang":         "Idioma",
    "nav.main":         "Secciones",
    "nav.mobile":       "Menú de secciones",
    "nav.quick":        "Contacto y hoja de vida",
    "nav.skip":         "Ir al contenido",
    "a11y.newTab":      "abre en una nueva pestaña",
    // Titel van het browsertabblad en de omschrijving voor zoekmachines & social media
    "meta.title":       "Angie Paola Ruiz Tapias · Economista y consultora, Barranquilla",
    "meta.desc":        "Economista y MBA en Barranquilla, Colombia: consultoría socioempresarial, gestión de proyectos, contratación pública y docencia universitaria.",
    "meta.ogTitle":     "Angie Paola Ruiz Tapias · Economista, MBA",
    "meta.ogDesc":      "Consultoría socioempresarial, gestión de proyectos, contratación pública y docencia universitaria.",
    "meta.ogImage":     "images/og-image.jpg",
    "meta.locale":      "es_CO",
    "meta.jobTitle":    "Economista, consultora socioempresarial y docente universitaria",
    "meta.ldDesc":      "Economista, MBA y doctorante en Psicología Empresarial. Consultoría socioempresarial, gestión de proyectos, contratación pública y docencia universitaria.",
    "theme.toDark":     "Activar modo oscuro",
    "theme.toLight":    "Activar modo claro",

    "hero.eyebrow":     "Economista · MBA · Doctorante en Psicología Empresarial",
    "hero.lede":        "Consultora socioempresarial, docente universitaria e investigadora. Conecto el análisis económico con la gestión de proyectos, alianzas y equipos en los sectores público, privado y académico.",
    "hero.cta1":        "Ver trayectoria",
    "hero.cta2":        "Contactar",
    // De knop met het cv: op telefoons vallen het voor- en achtervoegsel weg ("Hoja de vida")
    "hero.cvPrefix":    "Descargar ",
    "hero.cv":          "hoja de vida",
    "hero.cvSuffix":    "",
    "cv.label":         "Hoja de vida",
    "cv.title":         "¿Desea conocer <em>mi perfil completo</em>?",
    "cv.desc":          "Descargue mi hoja de vida en PDF, en español o en inglés: formación, experiencia, publicaciones y cursos, lista para imprimir o compartir con su equipo de selección.",
    "cv.download":      "Descargar PDF",
    "cv.view":          "Ver en línea",
    "cv.page":          "página",
    "cv.pages":         "páginas",
    "cv.es":            "En español",
    "cv.en":            "En inglés",
    "cv.version":       "Idioma de la hoja de vida",
    "hero.fact":        "Sector público · Consultoría · Academia",
    "hero.badge":       "libros académicos publicados en 2025 y 2026",
    "hero.alt":         "Retrato de Angie Paola Ruiz Tapias",

    "statement.label":  "En pocas palabras",
    "statement.text":   "Uno el rigor del análisis económico con la experiencia en el territorio y en el aula para convertir proyectos, alianzas y equipos en resultados concretos para organizaciones y comunidades.",

    "profile.label":    "Perfil profesional",
    "profile.title":    "Análisis, gestión <em>y docencia</em>",
    "profile.p1":       "Soy economista de la Universidad del Atlántico, Magíster en Administración (MBA) de la Universidad Autónoma del Caribe y Especialista en Gerencia Empresarial y Competitividad de la Institución Universitaria Americana. Actualmente curso el Doctorado en Psicología Empresarial en la Universidad Americana de Europa (UNADE).",
    "profile.p2":       "Mi experiencia abarca la consultoría socioempresarial, la formulación y el seguimiento de proyectos productivos, la supervisión de contratos y convenios públicos y la docencia universitaria. Soy coautora de tres libros académicos publicados con la Universidad del Atlántico y coordiné el semillero de investigación ECOLAB.",
    "profile.p3":       "Mis viajes por Europa, África y Latinoamérica han fortalecido mi capacidad de adaptación intercultural y mi visión global de los procesos de desarrollo.",
    "profile.langsLabel": "Idiomas",
    "profile.langs":    "Español (nativo) · Inglés (básico, en formación)",
    "profile.alt":      "Angie Paola Ruiz Tapias sentada en un auditorio con un documento en las manos",
    "stats.years":      "años de experiencia profesional",
    "stats.books":      "libros académicos publicados",
    "stats.orgs":       "organizaciones públicas, privadas y académicas",

    "areas.label":      "Áreas de experticia",
    "areas.title":      "Dónde <em>aporto valor</em>",
    "areas.intro":      "Seis frentes en los que combino formación académica y experiencia práctica.",

    "cases.label":      "Proyectos",
    "cases.title":      "En la <em>práctica</em>",
    "cases.intro":      "Tres trabajos concretos en el agro, el sector público y la formación de directivos.",
    "cases.result":     "Resultado",

    "career.label":     "Trayectoria",
    "career.title":     "Experiencia <em>profesional</em>",
    "career.intro":     "Sector público, consultoría y academia, de lo más reciente a lo más antiguo.",
    // {n} = aantal functies achter de knop (berekend door build.mjs)
    "career.more":      "Ver {n} cargos anteriores",
    "career.less":      "Ocultar cargos anteriores",

    "pubs.label":       "Producción académica",
    "pubs.title":       "Investigación y <em>publicaciones</em>",
    "pubs.intro":       "Tres libros publicados en 2025 y 2026 por el Sello Editorial CUL, en coautoría con Graciela Esther Villamil y Hugo Gaspar Hernández Palma. Seleccione un libro para leerlo.",
    "pubs.kicker":      "Libro",
    "pubs.read":        "Leer el libro",
    "pubs.langNote":    "",
    "pubs.pages":       "págs.",
    "pubs.ids":         "Registro de investigadora",
    "reader.close":     "Cerrar",
    "reader.prev":      "Página anterior",
    "reader.next":      "Página siguiente",
    "reader.zoom":      "Ampliar página",
    "reader.fit":       "Ver página completa",
    "reader.tapHint":   "Toque la página para ampliarla",
    "reader.goto":      "Ir a la página",
    "reader.pdfPrefix": "Descargar ",
    "reader.pdfSuffix": "",
    "reader.defaultTitle": "Lector de publicaciones",
    "reader.srHint":    "Las páginas se muestran como imágenes. Use Descargar PDF para acceder al documento completo con texto seleccionable.",
    "reader.pdfPage":   "p. PDF",
    "reader.page":      "Página",
    "reader.of":        "de",
    "reader.loading":   "Cargando página…",
    "reader.error":     "No se pudo cargar esta página.",
    "reader.retry":     "Reintentar",

    "edu.label":        "Formación",
    "edu.title":        "Formación <em>académica</em>",
    "edu.intro":        "Del pregrado en Economía al doctorado, con énfasis en gerencia, competitividad y comportamiento organizacional.",
    "edu.additional":   "Otros estudios universitarios y técnicos",
    "edu.more":         "Formación complementaria",
    "edu.done":         "Título obtenido",
    "edu.ongoing":      "En curso",
    "edu.license":      "Matrícula profesional n.º",

    "contact.label":    "Contacto",
    "contact.title":    "Abierta a nuevos <em>retos profesionales</em>",
    "contact.desc":     "Disponible para cargos en consultoría, gestión de proyectos, sector público y docencia, en modalidad presencial, híbrida o remota. Con gusto conversamos sobre cómo puedo aportar a su organización.",
    "contact.email":    "Correo",
    "contact.phone":    "Teléfono y WhatsApp",
    "contact.location": "Ubicación",
    "contact.copy":     "Copiar",
    "contact.copied":   "Copiado",
    "contact.selected": "Seleccionado — pulse Ctrl+C",
    "contact.selectedMac": "Seleccionado — pulse ⌘+C",
    "contact.selectedTouch": "Seleccionado — mantenga pulsado para copiar",
    "contact.copyEmail":"Copiar correo electrónico",
    "contact.copyPhone":"Copiar número de teléfono",
    "contact.whatsapp": "WhatsApp",
    "contact.openWhatsapp": "Escribir por WhatsApp",
    "contact.waText":   "Hola, Angie. Vi tu portafolio profesional y me gustaría conversar contigo.",
    "contact.open":     "Abrir",
    "contact.write":    "Escribir un correo",
    "contact.save":     "Guardar contacto",

    "footer.top":       "Volver arriba",

    // Pagina bij een onbekend adres (404.html)
    "error.title":      "Página no encontrada",
    "error.heading":    "Esta página <em>no existe</em>",
    "error.text":       "Es posible que el enlace haya cambiado o que la dirección tenga un error.",
    "error.home":       "Ir al inicio"
  },

  en: {
    "nav.profile":      "Profile",
    "nav.career":       "Experience",
    "nav.pubs":         "Publications",
    "nav.edu":          "Education",
    "nav.cv":           "CV",
    "nav.contact":      "Contact",
    "nav.menu":         "Open menu",
    "nav.menuClose":    "Close menu",
    "nav.lang":         "Language",
    "nav.main":         "Sections",
    "nav.mobile":       "Section menu",
    "nav.quick":        "Contact and CV",
    "nav.skip":         "Skip to content",
    "a11y.newTab":      "opens in a new tab",
    "meta.title":       "Angie Paola Ruiz Tapias · Economist & consultant in Barranquilla",
    "meta.desc":        "Economist and MBA in Barranquilla, Colombia: socio-business consulting, project management, public procurement and university teaching.",
    "meta.ogTitle":     "Angie Paola Ruiz Tapias · Economist, MBA",
    "meta.ogDesc":      "Socio-business consulting, project management, public procurement and university teaching.",
    "meta.ogImage":     "images/og-image-en.jpg",
    "meta.locale":      "en_US",
    "meta.jobTitle":    "Economist, socio-business consultant and university lecturer",
    "meta.ldDesc":      "Economist, MBA and doctoral candidate in Business Psychology. Socio-business consulting, project management, public procurement and university teaching.",
    "theme.toDark":     "Switch to dark mode",
    "theme.toLight":    "Switch to light mode",

    "hero.eyebrow":     "Economist · MBA · Doctoral candidate in Business Psychology",
    "hero.lede":        "Socio-business consultant, university lecturer and researcher. I connect economic analysis with the management of projects, partnerships and teams across the public, private and academic sectors.",
    "hero.cta1":        "View experience",
    "hero.cta2":        "Get in touch",
    "hero.cvPrefix":    "",
    "hero.cv":          "Download CV",
    "hero.cvSuffix":    "",
    "cv.label":         "Curriculum vitae",
    "cv.title":         "Would you like to see <em>my full profile</em>?",
    "cv.desc":          "Download my CV as a PDF, in English or Spanish: education, experience, publications and courses, ready to print or share with your hiring team.",
    "cv.download":      "Download PDF",
    "cv.view":          "View online",
    "cv.page":          "page",
    "cv.pages":         "pages",
    "cv.es":            "In Spanish",
    "cv.en":            "In English",
    "cv.version":       "CV language",
    "hero.fact":        "Public sector · Consulting · Academia",
    "hero.badge":       "academic books published in 2025 and 2026",
    "hero.alt":         "Portrait of Angie Paola Ruiz Tapias",

    "statement.label":  "In short",
    "statement.text":   "I combine the rigor of economic analysis with experience in the field and in the classroom to turn projects, partnerships and teams into concrete results for organizations and communities.",

    "profile.label":    "Professional profile",
    "profile.title":    "Analysis, management <em>and teaching</em>",
    "profile.p1":       "I am an economist from Universidad del Atlántico and hold a Master of Business Administration (MBA) from Universidad Autónoma del Caribe and a postgraduate specialization in Business Management and Competitiveness from Institución Universitaria Americana. I am currently pursuing a Doctorate in Business Psychology at Universidad Americana de Europa (UNADE).",
    "profile.p2":       "My experience spans socio-business consulting, the design and monitoring of productive projects, supervision of public contracts and agreements, and university teaching. I co-authored three academic books published with Universidad del Atlántico and coordinated the ECOLAB research group.",
    "profile.p3":       "Travel across Europe, Africa and Latin America has strengthened my intercultural adaptability and my global view of development.",
    "profile.langsLabel": "Languages",
    "profile.langs":    "Spanish (native) · English (basic, in progress)",
    "profile.alt":      "Angie Paola Ruiz Tapias seated in an auditorium, holding a document",
    "stats.years":      "years of professional experience",
    "stats.books":      "academic books published",
    "stats.orgs":       "public, private and academic organizations",

    "areas.label":      "Areas of expertise",
    "areas.title":      "Where I <em>add value</em>",
    "areas.intro":      "Six fields where I combine academic training with hands-on experience.",

    "cases.label":      "Projects",
    "cases.title":      "In <em>practice</em>",
    "cases.intro":      "Three concrete assignments in agribusiness, the public sector and executive training.",
    "cases.result":     "Result",

    "career.label":     "Experience",
    "career.title":     "Professional <em>experience</em>",
    "career.intro":     "Public sector, consulting and academia, most recent first.",
    "career.more":      "Show {n} earlier positions",
    "career.less":      "Hide earlier positions",

    "pubs.label":       "Academic work",
    "pubs.title":       "Research and <em>publications</em>",
    "pubs.intro":       "Three books published in 2025 and 2026 by Sello Editorial CUL, co-authored with Graciela Esther Villamil and Hugo Gaspar Hernández Palma. Select a book to read it.",
    "pubs.kicker":      "Book",
    "pubs.read":        "Read the book",
    "pubs.langNote":    "In Spanish",
    "pubs.pages":       "pp.",
    "pubs.ids":         "Researcher profile",
    "reader.close":     "Close",
    "reader.prev":      "Previous page",
    "reader.next":      "Next page",
    "reader.zoom":      "Zoom in",
    "reader.fit":       "Show full page",
    "reader.tapHint":   "Tap the page to zoom in",
    "reader.goto":      "Go to page",
    "reader.pdfPrefix": "Download ",
    "reader.pdfSuffix": "",
    "reader.defaultTitle": "Publication reader",
    "reader.srHint":    "Pages are displayed as images. Use Download PDF for the full text-selectable PDF document.",
    "reader.pdfPage":   "PDF p.",
    "reader.page":      "Page",
    "reader.of":        "of",
    "reader.loading":   "Loading page…",
    "reader.error":     "Could not load this page.",
    "reader.retry":     "Retry",

    "edu.label":        "Education",
    "edu.title":        "Academic <em>background</em>",
    "edu.intro":        "From a degree in Economics to a doctorate, with a focus on management, competitiveness and organizational behavior.",
    "edu.additional":   "Additional university and technical studies",
    "edu.more":         "Further training",
    "edu.done":         "Degree awarded",
    "edu.ongoing":      "In progress",
    "edu.license":      "Professional license no.",

    "contact.label":    "Contact",
    "contact.title":    "Open to new <em>professional challenges</em>",
    "contact.desc":     "Available for roles in consulting, project management, the public sector and teaching, on-site, hybrid or remote. I would be glad to talk about how I can contribute to your organization.",
    "contact.email":    "Email",
    "contact.phone":    "Phone and WhatsApp",
    "contact.location": "Location",
    "contact.copy":     "Copy",
    "contact.copied":   "Copied",
    "contact.selected": "Selected — press Ctrl+C",
    "contact.selectedMac": "Selected — press ⌘+C",
    "contact.selectedTouch": "Selected — long-press to copy",
    "contact.copyEmail":"Copy email address",
    "contact.copyPhone":"Copy phone number",
    "contact.whatsapp": "WhatsApp",
    "contact.openWhatsapp": "Message on WhatsApp",
    "contact.waText":   "Hello Angie, I visited your portfolio and would like to get in touch.",
    "contact.open":     "Open",
    "contact.write":    "Send an email",
    "contact.save":     "Save contact",

    "footer.top":       "Back to top",

    "error.title":      "Page not found",
    "error.heading":    "This page <em>does not exist</em>",
    "error.text":       "The link may have changed, or the address may contain a typo.",
    "error.home":       "Back to home"
  },

  nl: {
    "nav.profile":      "Profiel",
    "nav.career":       "Ervaring",
    "nav.pubs":         "Publicaties",
    "nav.edu":          "Opleiding",
    "nav.cv":           "Cv",
    "nav.contact":      "Contact",
    "nav.menu":         "Menu openen",
    "nav.menuClose":    "Menu sluiten",
    "nav.lang":         "Taal",
    "nav.main":         "Hoofdnavigatie",
    "nav.mobile":       "Navigatiemenu",
    "nav.quick":        "Contact en cv",
    "nav.skip":         "Naar de inhoud",
    "a11y.newTab":      "opent in een nieuw tabblad",
    "meta.title":       "Angie Paola Ruiz Tapias · Econoom & consultant in Barranquilla",
    "meta.desc":        "Econoom en MBA in Barranquilla, Colombia: sociaal-economisch advies, projectmanagement, overheidscontracten en universitair onderwijs.",
    "meta.ogTitle":     "Angie Paola Ruiz Tapias · Econoom, MBA",
    "meta.ogDesc":      "Sociaal-economisch advies, projectmanagement, overheidscontracten en universitair onderwijs.",
    "meta.ogImage":     "images/og-image-nl.jpg",
    "meta.locale":      "nl_NL",
    "meta.jobTitle":    "Econoom, sociaal-economisch adviseur en universitair docent",
    "meta.ldDesc":      "Econoom, MBA en promovendus Bedrijfspsychologie. Sociaal-economisch advies, projectmanagement, overheidscontracten en universitair onderwijs.",
    "theme.toDark":     "Donkere modus aanzetten",
    "theme.toLight":    "Lichte modus aanzetten",

    "hero.eyebrow":     "Econoom · MBA · Promovendus Bedrijfspsychologie",
    "hero.lede":        "Sociaal-economisch adviseur, universitair docent en onderzoeker. Ik verbind economische analyse met het managen van projecten, samenwerkingen en teams in de publieke, private en academische sector.",
    "hero.cta1":        "Bekijk ervaring",
    "hero.cta2":        "Contact",
    "hero.cvPrefix":    "",
    "hero.cv":          "Engelstalig cv",
    "hero.cvSuffix":    " downloaden",
    "cv.label":         "Cv",
    "cv.title":         "Benieuwd naar <em>mijn volledige profiel</em>?",
    "cv.desc":          "Download mijn cv als PDF, in het Engels of Spaans: opleiding, ervaring, publicaties en cursussen, klaar om te printen of te delen met uw selectiecommissie.",
    "cv.download":      "PDF downloaden",
    "cv.view":          "Online bekijken",
    "cv.page":          "pagina",
    "cv.pages":         "pagina's",
    "cv.es":            "In het Spaans",
    "cv.en":            "In het Engels",
    "cv.version":       "Taal van het cv",
    "hero.fact":        "Overheid · Advies · Onderwijs",
    "hero.badge":       "academische boeken gepubliceerd in 2025 en 2026",
    "hero.alt":         "Portret van Angie Paola Ruiz Tapias",

    "statement.label":  "In het kort",
    "statement.text":   "Ik verbind de nauwkeurigheid van economische analyse met ervaring in het veld en in de collegezaal, en zet projecten, samenwerkingen en teams om in concrete resultaten voor organisaties en gemeenschappen.",

    "profile.label":    "Professioneel profiel",
    "profile.title":    "Analyse, management <em>en onderwijs</em>",
    "profile.p1":       "Ik ben econoom (Universidad del Atlántico) en heb een Master of Business Administration (MBA) van de Universidad Autónoma del Caribe en een specialisatie in Bedrijfsmanagement en Concurrentiekracht van de Institución Universitaria Americana. Momenteel volg ik het doctoraatsprogramma Bedrijfspsychologie aan de Universidad Americana de Europa (UNADE).",
    "profile.p2":       "Mijn ervaring omvat sociaal-economisch advies, het ontwikkelen en monitoren van productieve projecten, toezicht op overheidscontracten en ‑convenanten, en universitair onderwijs. Ik ben co-auteur van drie academische boeken, uitgegeven met de Universidad del Atlántico, en coördineerde onderzoeksgroep ECOLAB.",
    "profile.p3":       "Mijn reizen door Europa, Afrika en Latijns-Amerika hebben mijn interculturele aanpassingsvermogen en mijn brede kijk op ontwikkeling versterkt.",
    "profile.langsLabel": "Talen",
    "profile.langs":    "Spaans (moedertaal) · Engels (basis, in opleiding)",
    "profile.alt":      "Angie Paola Ruiz Tapias zittend in een zaal met een document in haar handen",
    "stats.years":      "jaar werkervaring",
    "stats.books":      "academische boeken gepubliceerd",
    "stats.orgs":       "publieke, private en academische organisaties",

    "areas.label":      "Expertise",
    "areas.title":      "Waar ik <em>waarde toevoeg</em>",
    "areas.intro":      "Zes terreinen waarop ik academische kennis combineer met praktijkervaring.",

    "cases.label":      "Projecten",
    "cases.title":      "In de <em>praktijk</em>",
    "cases.intro":      "Drie concrete opdrachten in de agrosector, de publieke sector en managementonderwijs.",
    "cases.result":     "Resultaat",

    "career.label":     "Ervaring",
    "career.title":     "Professionele <em>loopbaan</em>",
    "career.intro":     "Overheid, advies en onderwijs, meest recente eerst.",
    "career.more":      "Toon {n} eerdere functies",
    "career.less":      "Eerdere functies verbergen",

    "pubs.label":       "Academisch werk",
    "pubs.title":       "Onderzoek en <em>publicaties</em>",
    "pubs.intro":       "Drie boeken, verschenen in 2025 en 2026 bij Sello Editorial CUL, geschreven met Graciela Esther Villamil en Hugo Gaspar Hernández Palma. Klik op een boek om het te lezen.",
    "pubs.kicker":      "Boek",
    "pubs.read":        "Lees het boek",
    "pubs.langNote":    "In het Spaans",
    "pubs.pages":       "p.",
    "pubs.ids":         "Onderzoeksprofiel",
    "reader.close":     "Sluiten",
    "reader.prev":      "Vorige pagina",
    "reader.next":      "Volgende pagina",
    "reader.zoom":      "Pagina vergroten",
    "reader.fit":       "Hele pagina tonen",
    "reader.tapHint":   "Tik op de pagina om te vergroten",
    "reader.goto":      "Ga naar pagina",
    "reader.pdfPrefix": "",
    "reader.pdfSuffix": " downloaden",
    "reader.defaultTitle": "Publicatielezer",
    "reader.srHint":    "Pagina's worden als afbeelding getoond. Gebruik PDF downloaden voor de volledige versie met selecteerbare tekst.",
    "reader.pdfPage":   "PDF-p.",
    "reader.page":      "Pagina",
    "reader.of":        "van",
    "reader.loading":   "Pagina laden…",
    "reader.error":     "Deze pagina kon niet worden geladen.",
    "reader.retry":     "Opnieuw proberen",

    "edu.label":        "Opleiding",
    "edu.title":        "Academische <em>achtergrond</em>",
    "edu.intro":        "Van een bachelor Economie tot een doctoraat, met nadruk op management, concurrentiekracht en organisatiegedrag.",
    "edu.additional":   "Aanvullende universitaire en vakopleidingen",
    "edu.more":         "Aanvullende opleidingen",
    "edu.done":         "Diploma behaald",
    "edu.ongoing":      "Lopend",
    "edu.license":      "Beroepsregistratie nr.",

    "contact.label":    "Contact",
    "contact.title":    "Open voor nieuwe <em>uitdagingen</em>",
    "contact.desc":     "Beschikbaar voor functies in advies, projectmanagement, de publieke sector en onderwijs, op locatie, hybride of op afstand. Ik vertel u graag hoe ik kan bijdragen aan uw organisatie.",
    "contact.email":    "E-mail",
    "contact.phone":    "Telefoon en WhatsApp",
    "contact.location": "Locatie",
    "contact.copy":     "Kopiëren",
    "contact.copied":   "Gekopieerd",
    "contact.selected": "Geselecteerd — druk op Ctrl+C",
    "contact.selectedMac": "Geselecteerd — druk op ⌘+C",
    "contact.selectedTouch": "Geselecteerd — houd ingedrukt om te kopiëren",
    "contact.copyEmail":"E-mailadres kopiëren",
    "contact.copyPhone":"Telefoonnummer kopiëren",
    "contact.whatsapp": "WhatsApp",
    "contact.openWhatsapp": "Bericht sturen via WhatsApp",
    "contact.waText":   "Hallo Angie, ik heb je portfolio bekeken en kom graag met je in contact.",
    "contact.open":     "Openen",
    "contact.write":    "E-mail sturen",
    "contact.save":     "Contact opslaan",

    "footer.top":       "Terug naar boven",

    "error.title":      "Pagina niet gevonden",
    "error.heading":    "Deze pagina <em>bestaat niet</em>",
    "error.text":       "Mogelijk is de link gewijzigd of bevat het adres een typefout.",
    "error.home":       "Naar de startpagina"
  }
};

// ── 3. LIJSTEN ─────────────────────────────────────────────────

// Áreas de experticia. icon: consult, projects, procurement,
// teaching, research of marketing.
const expertise = [
  {
    icon: "consult",
    title: { es: "Consultoría socioempresarial", en: "Socio-business consulting", nl: "Sociaal-economisch advies" },
    text: {
      es: "Acompañamiento a empresas y comunidades en desarrollo territorial, emprendimiento y fortalecimiento organizacional.",
      en: "Advising companies and communities on territorial development, entrepreneurship and organizational strengthening.",
      nl: "Begeleiding van bedrijven en gemeenschappen bij regionale ontwikkeling, ondernemerschap en organisatieversterking."
    },
    tags: { es: "Desarrollo territorial · Emprendimiento", en: "Territorial development · Entrepreneurship", nl: "Regionale ontwikkeling · Ondernemerschap" }
  },
  {
    icon: "projects",
    title: { es: "Proyectos y alianzas", en: "Projects and partnerships", nl: "Projecten en allianties" },
    text: {
      es: "Formulación, ejecución y seguimiento de proyectos productivos y de alianzas público-privadas e interinstitucionales.",
      en: "Designing, running and monitoring productive projects and public-private and inter-institutional partnerships.",
      nl: "Ontwikkeling, uitvoering en monitoring van productieve projecten en publiek-private en interinstitutionele samenwerkingen."
    },
    tags: { es: "Alianzas Productivas · Agroindustria", en: "Productive Partnerships · Agribusiness", nl: "Productieve allianties · Agro-industrie" }
  },
  {
    icon: "procurement",
    title: { es: "Contratación pública", en: "Public procurement", nl: "Overheidscontracten" },
    text: {
      es: "Supervisión técnica, financiera y normativa de contratos y convenios, con trazabilidad del ciclo contractual.",
      en: "Technical, financial and legal supervision of contracts and agreements, with full traceability of the contract cycle.",
      nl: "Technisch, financieel en juridisch toezicht op contracten en convenanten, met volledig zicht op de contractcyclus."
    },
    tags: { es: "SECOP I · SECOP II", en: "SECOP I · SECOP II", nl: "SECOP I · SECOP II" }
  },
  {
    icon: "teaching",
    title: { es: "Docencia y formación", en: "Teaching and training", nl: "Onderwijs en training" },
    text: {
      es: "Docencia universitaria, diplomados de alta gerencia y formación por competencias en el SENA, presencial y virtual.",
      en: "University teaching, executive diploma programs and competency-based training at SENA, on-site and online.",
      nl: "Universitair onderwijs, managementopleidingen en competentiegericht beroepsonderwijs bij SENA, fysiek en online."
    },
    tags: { es: "Diseño curricular · Formación por competencias", en: "Curriculum design · Competency-based training", nl: "Curriculumontwerp · Competentiegericht onderwijs" }
  },
  {
    icon: "research",
    title: { es: "Investigación y datos", en: "Research and data", nl: "Onderzoek en data" },
    text: {
      es: "Investigación aplicada, análisis estadístico y econométrico y producción académica.",
      en: "Applied research, statistical and econometric analysis, and academic publishing.",
      nl: "Toegepast onderzoek, statistische en econometrische analyse en academische publicaties."
    },
    tags: { es: "Stata · EViews · Access", en: "Stata · EViews · Access", nl: "Stata · EViews · Access" }
  },
  {
    icon: "marketing",
    title: { es: "Marketing y comunicación", en: "Marketing and communication", nl: "Marketing en communicatie" },
    text: {
      es: "Neuromarketing, marketing estratégico y diseño de contenido para proyectos, formación y redes sociales.",
      en: "Neuromarketing, strategic marketing and content design for projects, training and social media.",
      nl: "Neuromarketing, strategische marketing en contentontwerp voor projecten, opleidingen en sociale media."
    },
    tags: { es: "Neuromarketing · Canva", en: "Neuromarketing · Canva", nl: "Neuromarketing · Canva" }
  }
];

// Praktijkvoorbeelden: één cijfer dat de schaal toont, wat haar rol was, wat het opleverde en voor wie.
// Alleen feiten die ook in het cv staan. NOG NIET OP DE SITE: het blok verschijnt vanzelf zodra bij elk
// project het echte resultaat staat, in één zin (Angie levert die aan):
//   result: { es: "…", en: "…", nl: "…" }
const cases = [
  {
    figure: "120",
    unit: { es: "hectáreas", en: "hectares", nl: "hectare" },
    title: { es: "Batata para exportación", en: "Sweet potato for export", nl: "Zoete aardappelen voor de export" },
    text: {
      es: "Asesoré el proyecto en una finca certificada: seguimiento, reportes técnicos y actividades de desarrollo social.",
      en: "I advised the project on a certified farm: monitoring, technical reports and social development activities.",
      nl: "Ik adviseerde het project op een gecertificeerde boerderij: monitoring, technische rapportages en activiteiten voor sociale ontwikkeling."
    },
    org: "Puro Finca S.A.S.",
    place: "Lorica, Córdoba",
    date: { es: "2021 – 2024", en: "2021 – 2024", nl: "2021 – 2024" }
  },
  {
    figure: "5",
    unit: { es: "municipios", en: "municipalities", nl: "gemeenten" },
    title: { es: "Repoblamiento de peces", en: "Fish restocking", nl: "Vis uitzetten" },
    text: {
      es: "Coordiné el proyecto para la Gobernación y apoyé el emprendimiento juvenil desde la Secretaría de Desarrollo Económico.",
      en: "I coordinated the project for the department government and supported youth entrepreneurship at its Economic Development Secretariat.",
      nl: "Ik coördineerde het project voor het departement en ondersteunde jonge ondernemers vanuit de afdeling Economische Ontwikkeling."
    },
    org: "Gobernación del Atlántico · CINDES",
    place: "Atlántico",
    date: { es: "2022", en: "2022", nl: "2022" }
  },
  {
    figure: "3",
    unit: { es: "diplomados", en: "diploma programs", nl: "diplomaprogramma's" },
    title: { es: "Formación de directivos", en: "Training for executives", nl: "Opleiding voor leidinggevenden" },
    text: {
      es: "Fui docente de Alta Gerencia, Finanzas para no Financieros y Direccionamiento Estratégico para Directivos, de 120 horas cada uno.",
      en: "I taught Senior Management, Finance for Non-Financial Managers and Strategic Direction for Executives, 120 hours each.",
      nl: "Ik gaf les in Senior Management, Financiën voor niet-financiële managers en Strategische sturing voor bestuurders, elk 120 uur."
    },
    org: "Grupo Educativo Avanzar S.A.S.",
    place: "Barranquilla",
    date: { es: "2023 – 2025", en: "2023 – 2025", nl: "2023 – 2025" }
  }
];

// Experiencia — chronologisch op meest recente einddatum (gelijk aan het cv).
// De eerste vijf staan open op de pagina, de rest achter een knop (VISIBLE_ROLES in build.mjs).
const experience = [
  {
    date: { es: "Ago. 2026 – actual", en: "Aug 2026 – present", nl: "aug. 2026 – heden" },
    role: { es: "Docente Catedrática · Hora Cátedra", en: "Adjunct Lecturer (hourly appointment)", nl: "Docent op uurbasis" },
    org: "Universidad del Atlántico · Facultad de Ciencias Económicas",
    place: "Puerto Colombia",
    text: {
      es: "Docente hora cátedra (categoría Auxiliar, formación Magíster) de la Facultad de Ciencias Económicas para el segundo periodo académico de 2026, con una asignación de 192 horas semestrales de docencia.",
      en: "Hourly adjunct lecturer (Assistant category, Master's level) at the Faculty of Economic Sciences for the second academic term of 2026, with a teaching load of 192 hours per semester.",
      nl: "Docent op uurbasis (categorie Auxiliar, masterniveau) aan de Faculteit Economische Wetenschappen in het tweede semester van 2026, met een onderwijsopdracht van 192 uur per semester."
    }
  },
  {
    date: { es: "Ene. 2026 – Jun. 2026", en: "Jan 2026 – Jun 2026", nl: "jan. 2026 – jun. 2026" },
    role: {
      es: "Profesional de Apoyo a la Gestión · Supervisión de Contratos y Convenios",
      en: "Management Support Professional · Contract and Agreement Supervision",
      nl: "Stafmedewerker · Toezicht op contracten en convenanten"
    },
    org: "Puerta de Oro Empresa de Desarrollo Caribe S.A.S.",
    place: "Barranquilla",
    text: {
      es: "Supervisión del cumplimiento normativo, técnico y financiero de contratos y convenios, seguimiento del ciclo contractual en SECOP I y II e informes técnicos para la toma de decisiones.",
      en: "Oversaw legal, technical and financial compliance of contracts and agreements, tracked the contract cycle in SECOP I and II, and prepared technical reports for decision-making.",
      nl: "Toezicht op de juridische, technische en financiële naleving van contracten en convenanten, monitoring van de contractcyclus in SECOP I en II en technische rapportages voor besluitvorming."
    }
  },
  {
    date: { es: "Abr. 2026", en: "Apr 2026", nl: "apr. 2026" },
    role: { es: "Coordinadora Pedagógica", en: "Pedagogical Coordinator", nl: "Pedagogisch coördinator" },
    org: "Fundación Integral para el Desarrollo Social EMPRENDER",
    place: "Barranquilla",
    text: {
      es: "Coordinación pedagógica del convenio entre el Ministerio de las Culturas, las Artes y los Saberes y la Universidad del Atlántico, incluido el diseño de su plan de contingencia.",
      en: "Led the pedagogical implementation of the agreement between Colombia's Ministry of Cultures, Arts and Knowledge and Universidad del Atlántico, including its contingency plan.",
      nl: "Pedagogische coördinatie van het convenant tussen het Colombiaanse ministerie van Cultuur en de Universidad del Atlántico, inclusief het ontwerp van het continuïteitsplan."
    }
  },
  {
    date: { es: "Ene. 2025 – Dic. 2025", en: "Jan 2025 – Dec 2025", nl: "jan. 2025 – dec. 2025" },
    role: { es: "Docente Ocasional de Tiempo Completo", en: "Full-time Lecturer (fixed-term)", nl: "Docent, voltijds (tijdelijke aanstelling)" },
    org: "Universidad del Atlántico · Facultad de Ciencias Económicas",
    place: "Puerto Colombia",
    text: {
      es: "Docencia en Administración de Empresas, Ingeniería Industrial y Ciencias Jurídicas: neuromarketing, marketing estratégico, gestión del talento y desarrollo empresarial. Coordinación del semillero de investigación ECOLAB.",
      en: "Taught Business Administration, Industrial Engineering and Law students in neuromarketing, strategic marketing, talent management and business development. Coordinated the ECOLAB undergraduate research group.",
      nl: "Onderwijs aan studenten Bedrijfskunde, Technische Bedrijfskunde en Rechten: neuromarketing, strategische marketing, talentmanagement en bedrijfsontwikkeling. Coördinator van onderzoeksgroep ECOLAB."
    }
  },
  {
    date: { es: "Abr. 2025 – Dic. 2025", en: "Apr 2025 – Dec 2025", nl: "apr. 2025 – dec. 2025" },
    role: { es: "Instructora de Formación Profesional Integral", en: "Vocational Training Instructor", nl: "Docent beroepsonderwijs" },
    org: "SENA · Centro Industrial y de Aviación",
    place: "Barranquilla",
    text: {
      es: "Diseño y desarrollo curricular del programa de Distribución Física Internacional con enfoque de formación por competencias, en modalidad presencial y virtual.",
      en: "Designed and delivered the International Physical Distribution (logistics) program with a competency-based approach, on-site and online.",
      nl: "Ontwerp en uitvoering van het curriculum Internationale Fysieke Distributie (logistiek) volgens competentiegericht onderwijs, fysiek en online."
    }
  },
  {
    date: { es: "2023 – 2025", en: "2023 – 2025", nl: "2023 – 2025" },
    role: { es: "Docente de Diplomados en Alta Gerencia", en: "Lecturer, Executive Diploma Programs", nl: "Docent managementopleidingen" },
    org: "Grupo Educativo Avanzar S.A.S.",
    place: "Barranquilla",
    text: {
      es: "Diplomados de 120 horas en Alta Gerencia, Finanzas para no Financieros y Direccionamiento Estratégico para Directivos, además de cursos de atención al cliente y emprendimiento ágil.",
      en: "Taught 120-hour diploma programs in Senior Management, Finance for Non-Financial Managers and Strategic Direction for Executives, plus courses in customer service and agile entrepreneurship.",
      nl: "Diplomaprogramma's van 120 uur in Senior Management, Financiën voor niet-financiële managers en Strategische sturing voor bestuurders, plus cursussen klantenservice en agile ondernemerschap."
    }
  },
  {
    date: { es: "Feb. 2021 – Dic. 2024", en: "Feb 2021 – Dec 2024", nl: "feb. 2021 – dec. 2024" },
    role: { es: "Asesora de Desarrollo Social", en: "Social Development Advisor", nl: "Adviseur sociale ontwikkeling" },
    org: "Puro Finca S.A.S.",
    place: "Lorica, Córdoba",
    text: {
      es: "Asesoría socioempresarial en una finca certificada de 120 hectáreas para un proyecto agroindustrial de exportación de batata, con seguimiento y reportes técnicos.",
      en: "Socio-business advisory for an export-oriented sweet potato project on a 120-hectare certified farm, including monitoring and technical reporting.",
      nl: "Sociaal-economisch advies voor een exportgericht zoete-aardappelproject op een gecertificeerde boerderij van 120 hectare, met monitoring en technische rapportages."
    }
  },
  {
    date: { es: "2020 – 2024", en: "2020 – 2024", nl: "2020 – 2024" },
    role: {
      es: "Representante Estudiantil · Consejo Académico y Consejo Ético de Admisiones",
      en: "Student Representative · Academic Council and Admissions Ethics Council",
      nl: "Studentenvertegenwoordiger · Academische Raad en Ethische Toelatingscommissie"
    },
    org: "Universidad del Atlántico",
    place: "Barranquilla",
    text: {
      es: "Representación estudiantil ante la administración universitaria: miembro del Consejo Ético de Admisiones (2020–2022) y del Consejo Académico (2022–2024).",
      en: "Represented students before the university administration as a member of the Admissions Ethics Council (2020–2022) and the Academic Council (2022–2024).",
      nl: "Vertegenwoordiging van studenten bij het universiteitsbestuur als lid van de Ethische Toelatingscommissie (2020–2022) en de Academische Raad (2022–2024)."
    }
  },
  {
    date: { es: "Feb. 2022 – Dic. 2023", en: "Feb 2022 – Dec 2023", nl: "feb. 2022 – dec. 2023" },
    role: { es: "Docente Catedrática", en: "Adjunct Lecturer", nl: "Docent op uurbasis" },
    org: "Fundación Educativa La Oriental",
    place: "Malambo",
    text: {
      es: "Formación técnica en Auxiliar Administrativo y Auxiliar Contable: comercio internacional, emprendimiento, micro- y macroeconomía, mercadeo y ventas.",
      en: "Technical training for administrative and accounting assistant programs: international trade, entrepreneurship, micro- and macroeconomics, marketing and sales.",
      nl: "Technisch beroepsonderwijs voor administratief en boekhoudkundig medewerkers: internationale handel, ondernemerschap, micro- en macro-economie, marketing en verkoop."
    }
  },
  {
    date: { es: "Mar. 2021 – 2023", en: "Mar 2021 – 2023", nl: "mrt. 2021 – 2023" },
    role: {
      es: "Coordinadora de Alianzas Productivas y Coordinadora Académica",
      en: "Productive Partnerships and Academic Coordinator",
      nl: "Coördinator productieve allianties en academisch coördinator"
    },
    org: "CINDES · Corporación Internacional de Altos Estudios",
    place: "Barranquilla",
    text: {
      es: "Coordinación de equipos socioempresariales en proyectos con entidades públicas como la Gobernación del Atlántico, asesoría al Programa de Alianzas Productivas del Ministerio de Agricultura y docencia en el Diplomado en Gestión de Competitividad e Innovación.",
      en: "Coordinated socio-business teams on projects with public bodies such as the Atlántico Department Government, advised the Ministry of Agriculture's Productive Partnerships Program and taught a diploma course in Competitiveness and Innovation Management.",
      nl: "Coördinatie van sociaal-economische teams in projecten met overheden zoals het departement Atlántico, advies aan het programma Productieve Allianties van het ministerie van Landbouw en onderwijs in de diplomacursus Concurrentiekracht en Innovatie."
    }
  },
  {
    date: { es: "2022", en: "2022", nl: "2022" },
    role: {
      es: "Coordinadora de Proyecto y Asesora de Desarrollo Económico",
      en: "Project Coordinator and Economic Development Advisor",
      nl: "Projectcoördinator en adviseur economische ontwikkeling"
    },
    org: "Gobernación del Atlántico · CINDES",
    place: "Barranquilla",
    text: {
      es: "Gestión de un proyecto de repoblamiento íctico en cinco municipios del Atlántico y apoyo a la Secretaría de Desarrollo Económico en el fomento del emprendimiento juvenil.",
      en: "Managed a fish restocking project across five municipalities in Atlántico and supported the Economic Development Secretariat on youth entrepreneurship.",
      nl: "Leiding van een visuitzettingsproject in vijf gemeenten van Atlántico en ondersteuning van de afdeling Economische Ontwikkeling bij jongerenondernemerschap."
    }
  },
  {
    date: { es: "2021", en: "2021", nl: "2021" },
    role: { es: "Asesora de Gestión Documental", en: "Records Management Advisor", nl: "Adviseur documentbeheer" },
    org: "ZIBA Gestión Documental",
    place: "Barranquilla",
    text: {
      es: "Organización y digitalización de archivos de la Corporación Autónoma Regional del Atlántico con los sistemas ORFEO y ZIDOC.",
      en: "Organized and digitized archives of the Atlántico Regional Autonomous Corporation using the ORFEO and ZIDOC systems.",
      nl: "Ordening en digitalisering van archieven van de regionale milieuautoriteit van Atlántico met de systemen ORFEO en ZIDOC."
    }
  },
  {
    date: { es: "Sep. 2020 – Feb. 2021", en: "Sep 2020 – Feb 2021", nl: "sep. 2020 – feb. 2021" },
    role: { es: "Investigadora Auxiliar", en: "Research Assistant", nl: "Onderzoeksassistent" },
    org: "ORMET Atlántico · Children International Colombia",
    place: "Barranquilla",
    text: {
      es: "Estudio de empleabilidad juvenil: revisión de literatura, mapeo de actores y análisis cualitativo y cuantitativo, con presentación de hallazgos en espacios técnicos.",
      en: "Youth employability study: literature review, stakeholder mapping and qualitative and quantitative analysis, with findings presented at technical forums.",
      nl: "Onderzoek naar de arbeidsmarktkansen van jongeren: literatuurstudie, stakeholdermapping en kwalitatieve en kwantitatieve analyse, gepresenteerd in technische overleggen."
    }
  },
  {
    date: { es: "May. 2019 – Jul. 2020", en: "May 2019 – Jul 2020", nl: "mei 2019 – jul. 2020" },
    role: { es: "Estructuradora de Proyectos", en: "Project Structuring Analyst", nl: "Projectontwikkelaar" },
    org: "COROZO CZO S.A.S.",
    place: "Barranquilla",
    text: {
      es: "Seguimiento a proyectos y estudios de prefactibilidad financiera, con participación en comités y en la gestión administrativa.",
      en: "Monitored projects and financial pre-feasibility studies, and took part in committees and administrative management.",
      nl: "Monitoring van projecten en financiële voorhaalbaarheidsstudies, deelname aan commissies en administratief beheer."
    }
  }
];

// Libros. title = originele (Spaanse) titel op de kaft.
// subtitle = ondertitel, alleen in het Spaans onder het boek getoond.
// translated = volledige vertaalde titel, alleen in EN en NL onder het boek.
// summary = korte toelichting in één zin.
// officialPages = officieel aantal pagina's (colofon/PDF); pages = aantal leesbeelden in libros/<folder>/.
// skippedPdfPages = overgeslagen blanco PDF-pagina's (voor paginamapping in de lezer).
// publisher = uitgever volgens colofon.
// authors = exacte auteursvolgorde volgens het colofon.
const publications = [
  {
    id: "libro-estrategias",
    title: "Estrategias para el Fortalecimiento del Bienestar Educativo",
    subtitle: "Diagnóstico, acompañamiento y formación integral en la educación superior",
    translated: {
      en: "Strategies for Strengthening Educational Well-being: Diagnosis, Student Support and Holistic Education in Higher Education",
      nl: "Strategieën voor het versterken van welzijn in het onderwijs: diagnose, begeleiding en brede vorming in het hoger onderwijs"
    },
    summary: {
      es: "Estrategias de diagnóstico, tutoría y acompañamiento para fortalecer el bienestar estudiantil universitario.",
      en: "Diagnosis, mentoring and support strategies to strengthen student well-being in higher education.",
      nl: "Strategieën voor diagnose, begeleiding en studentenwelzijn in het hoger onderwijs."
    },
    year: "2026",
    publisher: "Sello Editorial CUL",
    authors: ["Graciela Esther Villamil", "Angie Paola Ruiz Tapias", "Hugo Gaspar Hernández Palma"],
    isbn: "978-628-95468-8-0",
    folder: "estrategias-2026",
    officialPages: 41,
    pages: 41,
    pdf: "libros/estrategias-bienestar-educativo-2026.pdf"
  },
  {
    id: "libro-sinergias",
    title: "Sinergias de Innovación Abierta",
    subtitle: "Acciones estratégicas desde la ciencia y la tecnología para el emprendimiento",
    translated: {
      en: "Open Innovation Synergies: Strategic Actions from Science and Technology for Entrepreneurship",
      nl: "Synergieën van open innovatie: strategische acties vanuit wetenschap en technologie voor ondernemerschap"
    },
    summary: {
      es: "Analiza cómo la innovación abierta y social impulsan el turismo deportivo y los emprendimientos turísticos rurales en el Caribe colombiano.",
      en: "Explores how open and social innovation support sports tourism and rural tourism entrepreneurship in the Colombian Caribbean.",
      nl: "Onderzoekt hoe open en sociale innovatie sporttoerisme en ondernemerschap in het plattelandstoerisme ondersteunen in het Caribische deel van Colombia."
    },
    year: "2026",
    publisher: "Sello Editorial CUL",
    authors: ["Graciela Esther Villamil", "Angie Paola Ruiz Tapias", "Hugo Gaspar Hernández Palma"],
    isbn: "978-628-95468-9-7",
    folder: "sinergias-2026",
    officialPages: 32,
    pages: 32,
    pdf: "libros/sinergias-innovacion-abierta-2026.pdf"
  },
  {
    id: "libro-costos",
    title: "Fundamentos y Clasificación de Costos en la Producción Textil para el Sector Salud",
    translated: {
      en: "Cost Fundamentals and Classification in Textile Production for the Health Sector",
      nl: "Grondbeginselen en classificatie van kosten in de textielproductie voor de zorgsector"
    },
    summary: {
      es: "Análisis técnico y clasificación de estructuras de costos en la confección textil para el sector salud.",
      en: "Technical analysis and classification of cost structures in specialized healthcare textile manufacturing.",
      nl: "Technische analyse en classificatie van kostenstructuren in textielproductie voor de zorgsector."
    },
    year: "2025",
    publisher: "Sello Editorial CUL",
    authors: ["Graciela Esther Villamil", "Angie Paola Ruiz Tapias", "Hugo Gaspar Hernández Palma"],
    isbn: "978-628-95468-5-9",
    folder: "costos",
    officialPages: 58,
    pages: 52,
    skippedPdfPages: [2, 6, 8, 12, 54, 58],
    pdf: "libros/costos-produccion-textil-salud.pdf"
  }
];

const publicationNotes = [
  {
    title: {
      es: "Coordinadora del semillero de investigación ECOLAB",
      en: "Coordinator of the ECOLAB undergraduate research group",
      nl: "Coördinator van onderzoeksgroep ECOLAB"
    },
    meta: { es: "Universidad del Atlántico · 2023 – 2025", en: "Universidad del Atlántico · 2023 – 2025", nl: "Universidad del Atlántico · 2023 – 2025" }
  },
  {
    title: {
      es: "Póster «Una Perspectiva para la Divulgación Científica», con reconocimiento de la Facultad de Ciencias Económicas",
      en: "Poster “Una Perspectiva para la Divulgación Científica”, recognized by the Faculty of Economic Sciences",
      nl: "Poster “Una Perspectiva para la Divulgación Científica”, onderscheiden door de Faculteit Economische Wetenschappen"
    },
    meta: {
      es: "Encuentro Internacional de Semilleros de Investigación · 2021",
      en: "International Meeting of Undergraduate Research Groups · 2021",
      nl: "Internationale bijeenkomst van onderzoeksgroepen · 2021"
    }
  }
];

// Formación académica. status: "ongoing" of "done".
// license = nummer van de matrícula profesional; staat bij de opleiding zodra het is ingevuld.
const education = [
  {
    years: { es: "2024 – actual", en: "2024 – present", nl: "2024 – heden" },
    status: "ongoing",
    title: { es: "Doctorado en Psicología Empresarial", en: "Doctorate in Business Psychology", nl: "Doctoraat Bedrijfspsychologie" },
    school: "Universidad Americana de Europa (UNADE)",
    place: { es: "Virtual", en: "Online", nl: "Online" }
  },
  {
    years: { es: "2022 – 2024", en: "2022 – 2024", nl: "2022 – 2024" },
    status: "done",
    title: { es: "Magíster en Administración (MBA)", en: "Master of Business Administration (MBA)", nl: "Master of Business Administration (MBA)" },
    school: "Universidad Autónoma del Caribe",
    place: { es: "Barranquilla", en: "Barranquilla", nl: "Barranquilla" }
  },
  {
    years: { es: "2022 – 2023", en: "2022 – 2023", nl: "2022 – 2023" },
    status: "done",
    title: {
      es: "Especialización en Gerencia Empresarial y Competitividad",
      en: "Postgraduate Specialization in Business Management and Competitiveness",
      nl: "Specialisatie Bedrijfsmanagement en Concurrentiekracht"
    },
    school: "Institución Universitaria Americana",
    place: { es: "Barranquilla", en: "Barranquilla", nl: "Barranquilla" }
  },
  {
    years: { es: "2017 – 2021", en: "2017 – 2021", nl: "2017 – 2021" },
    status: "done",
    title: { es: "Economista", en: "Bachelor's degree in Economics", nl: "Bachelor Economie" },
    school: "Universidad del Atlántico",
    place: { es: "Barranquilla", en: "Barranquilla", nl: "Barranquilla" },
    license: ""
  }
];

// Overige universitaire en vakopleidingen (zoals op p. 1 van haar cv).
const additionalEducation = [
  {
    years: { es: "2022 – actual", en: "2022 – present", nl: "2022 – heden" },
    title: {
      es: "Cursando Contaduría Pública (sexto semestre) e Inglés (tercer semestre)",
      en: "In progress: Public Accounting (6th semester) and English (3rd semester)",
      nl: "Lopend: Accountancy (6e semester) en Engels (3e semester)"
    },
    org: "Universidad del Atlántico · Barranquilla"
  },
  {
    years: { es: "2015 – 2016", en: "2015 – 2016", nl: "2015 – 2016" },
    title: {
      es: "Técnico Laboral · Auxiliar en Comercio Exterior",
      en: "Technical Certificate · Foreign Trade Assistant",
      nl: "Vakopleiding · Assistent Internationale Handel"
    },
    org: "ITSA · Institución Universitaria · Barranquilla"
  }
];

// Formación complementaria (selectie uit het cv).
const courses = [
  {
    year: "2026",
    name: {
      es: "Tres diplomados de 144 h: Investigación y Gestión del Conocimiento; Artes, Paz y Educación; Economías Creativas y Culturales",
      en: "Three 144-hour diplomas: Research and Knowledge Management; Arts, Peace and Education; Creative and Cultural Economies",
      nl: "Drie diplomacursussen van 144 uur: Onderzoek en kennismanagement; Kunst, vrede en onderwijs; Creatieve en culturele economie"
    },
    org: "Ministerio de las Culturas · Universidad del Atlántico"
  },
  {
    year: "2026",
    name: {
      es: "Desarrollo de Habilidades para el Desempeño del Instructor",
      en: "Instructor Performance Skills Development",
      nl: "Vaardigheden voor docenten in het beroepsonderwijs"
    },
    org: "SENA · Regional Atlántico"
  },
  {
    year: "2025",
    name: {
      es: "Competencia laboral: Orientar formación presencial, nivel intermedio",
      en: "Occupational competency certification: delivering in-person training, intermediate level",
      nl: "Certificering beroepscompetentie: fysiek onderwijs verzorgen, middelniveau"
    },
    org: "SENA · Regional Atlántico"
  },
  {
    year: "2025",
    name: {
      es: "Integridad, Transparencia y Lucha contra la Corrupción (20 h)",
      en: "Integrity, Transparency and Anti-Corruption (20 h)",
      nl: "Integriteit, transparantie en corruptiebestrijding (20 uur)"
    },
    org: "Función Pública"
  },
  {
    year: "2024",
    name: {
      es: "Diplomado en Docencia Universitaria (120 h)",
      en: "Diploma in University Teaching (120 h)",
      nl: "Diploma Universitair onderwijs (120 uur)"
    },
    org: "Corporación Desarrollo Social Cayenas · Fundehem"
  },
  {
    year: "2024",
    name: {
      es: "Diplomado en Finanzas para no Financieros (120 h)",
      en: "Diploma in Finance for Non-Financial Managers (120 h)",
      nl: "Diploma Financiën voor niet-financiële managers (120 uur)"
    },
    org: "Grupo Educativo Avanzar S.A.S."
  }
];
