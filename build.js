const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const SRC = path.join(ROOT, 'src');
const CONTENT = path.join(SRC, 'content');
const OUT = path.join(ROOT, '_site');

function readJson(name) {
  return JSON.parse(fs.readFileSync(path.join(CONTENT, name), 'utf8'));
}

function esc(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function nl2br(value = '') {
  return esc(value).replaceAll('\n', '<br>');
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function copyDir(source, destination) {
  ensureDir(destination);
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    const from = path.join(source, entry.name);
    const to = path.join(destination, entry.name);
    if (entry.isDirectory()) copyDir(from, to);
    else fs.copyFileSync(from, to);
  }
}

function writeFile(name, html) {
  ensureDir(path.dirname(path.join(OUT, name)));
  fs.writeFileSync(path.join(OUT, name), html, 'utf8');
}

function paragraphs(items = []) {
  return items.map((item) => `<p>${esc(item)}</p>`).join('');
}

function navLink(active, key, href, label) {
  return `<a${active === key ? ' class="active"' : ''} href="${esc(href)}">${esc(label)}</a>`;
}

function header(settings, active, ctaLabel, ctaUrl, announcementUrl = settings.announcement_link_url) {
  return `
  <a class="skip-link" href="#main">Skip to content</a>
  <div class="announcement">
    <span>${esc(settings.book_title)}</span>
    <strong>${esc(settings.release_label)}</strong>
    <a href="${esc(announcementUrl)}">${esc(settings.announcement_link_label)}</a>
  </div>
  <header class="site-header">
    <a class="brand" href="/index.html" aria-label="Daddy Hunger home">
      <img src="${esc(settings.heart_logo)}" alt="">
      <span><b>${esc(settings.brand_name)}</b><small>${esc(settings.tagline)}</small></span>
    </a>
    <button class="menu-button" type="button" aria-expanded="false" aria-controls="site-nav">Menu</button>
    <nav class="site-nav" id="site-nav" aria-label="Main navigation">
      ${navLink(active, 'about', '/about.html', 'About')}
      ${navLink(active, 'book', '/book.html', 'The Book')}
      ${navLink(active, 'films', '/films/', 'Watch the Films')}
      ${navLink(active, 'guide', '/guide.html', 'Free Guides')}
      ${navLink(active, 'speaking', '/speaking.html', 'Invite Ray')}
      ${navLink(active, 'shop', '/shop.html', 'Shop')}
      <a class="nav-button" href="${esc(ctaUrl)}">${esc(ctaLabel)}</a>
    </nav>
  </header>`;
}

function footer(settings) {
  const mail = `mailto:${settings.contact_email}`;
  return `
  <footer class="site-footer">
    <div class="footer-brand"><strong>${esc(settings.brand_name)}</strong><span>${esc(settings.tagline)}</span></div>
    <div class="footer-links">
      <a href="/about.html">About</a><a href="/book.html">The Book</a><a href="/films/">Watch the Films</a><a href="/guide.html">Free Guides</a><a href="/speaking.html">Invite Ray</a><a href="/shop.html">Shop</a>
    </div>
    <div class="footer-meta">
      <span>${esc(settings.book_title)} · ${esc(settings.release_label)}</span>
      <span>${esc(settings.copyright)}</span>
      <a href="${esc(mail)}">${esc(settings.contact_email)}</a>
      <a class="footer-book-cta" href="/book.html#buy">Get your copy</a>
      <a class="admin-link" href="/admin/">Website Admin</a>
      ${analyticsId() ? `<button type="button" class="analytics-preferences" data-analytics-preferences>Analytics preferences</button>` : ''}
    </div>
  </footer>`;
}

const integrations = readJson('integrations.json');
function analyticsId() {
  const id = String(integrations.ga_measurement_id || '').trim();
  return /^G-[A-Z0-9]+$/.test(id) ? id : '';
}

function pageShell({ settings, title, description, active, ctaLabel, ctaUrl, announcementUrl, body }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${esc(description)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:type" content="website">
  <title>${esc(title)}</title>
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/styles.css">
  <script>
    (function(w, d, t, h, s, n) {
      w.FlodeskObject = n;
      var fn = function() { (w[n].q = w[n].q || []).push(arguments); };
      w[n] = w[n] || fn;
      var f = d.getElementsByTagName(t)[0];
      var v = '?v=' + Math.floor(new Date().getTime() / (120 * 1000)) * 60;
      var sm = d.createElement(t);
      sm.async = true;
      sm.type = 'module';
      sm.src = h + s + '.mjs' + v;
      f.parentNode.insertBefore(sm, f);
      var sn = d.createElement(t);
      sn.async = true;
      sn.noModule = true;
      sn.src = h + s + '.js' + v;
      f.parentNode.insertBefore(sn, f);
    })(window, document, 'script', 'https://assets.flodesk.com', '/universal', 'fd');
  </script>
</head>
<body>
${header(settings, active, ctaLabel, ctaUrl, announcementUrl)}
${body}
${footer(settings)}
  <script src="/script.js"></script>
  ${analyticsId() ? `<script defer src="/analytics.js" data-measurement-id="${esc(analyticsId())}"></script>` : ''}
</body>
</html>`;
}

function photoPanel(src, alt, compact = false, extraClass = '') {
  if (src) {
    return `<div class="ray-portrait-placeholder${compact ? ' compact' : ''}${extraClass ? ` ${esc(extraClass)}` : ''}"><img class="ray-portrait-image${compact ? ' compact' : ''}" src="${esc(src)}" alt="${esc(alt)}"></div>`;
  }
  return `<div class="ray-portrait-placeholder${compact ? ' compact' : ''}${extraClass ? ` ${esc(extraClass)}` : ''}"><span class="portrait-initials">RU</span><small>Add Ray’s photo in the CMS</small></div>`;
}

function portrait(settings, compact = false) {
  return photoPanel(settings.about_photo || settings.author_photo, settings.about_photo_alt || settings.author_photo_alt, compact);
}

function hiddenFormFields(formName) {
  return `<input type="hidden" name="form-name" value="${esc(formName)}"><p hidden><label>Do not fill this out: <input name="bot-field"></label></p>`;
}

function signupForm({ formName, classes = '', download = '', buttonLabel, note = '', interest = '' }) {
  return `<form name="${esc(formName)}" method="POST" action="/thanks.html" data-netlify="true" netlify-honeypot="bot-field" class="signup-form ${esc(classes)}" data-download="${esc(download)}">
    ${hiddenFormFields(formName)}
    ${interest ? `<input type="hidden" name="interest" value="${esc(interest)}">` : ''}
    <label><span>First name</span><input type="text" name="firstName" autocomplete="given-name" required placeholder="First name"></label>
    <label><span>Email address</span><input type="email" name="email" autocomplete="email" required placeholder="you@example.com"></label>
    <button class="button ${classes.includes('light-form') ? 'primary' : 'gold'}" type="submit">${esc(buttonLabel)}</button>
    ${note ? `<p class="form-note">${esc(note)}</p>` : ''}
    <p class="form-message" aria-live="polite"></p>
  </form>`;
}

const FLODESK_FORMS = {
  fivePromises: '6aab0126550f7ff55ab1c843',
  languageGuide: '6aab0093dad3d9ab0d81c8e7',
  oneLastConversation:'6b33492ad40c85de4013f11f',
  belovedBeforePerformance:'6b33ef6de9016eaee477fa89',
};

function flodeskForm(formKey, classes = '') {
  const formId = FLODESK_FORMS[formKey];
  if (!formId) throw new Error(`Unknown Flodesk form: ${formKey}`);
  return `<div class="flodesk-form-shell ${esc(classes)}">
    <div id="fd-form-${formId}"></div>
    <script>
      window.fd('form', {
        formId: '${formId}',
        containerEl: '#fd-form-${formId}'
      });
    <\/script>
  </div>`;
}

function bookPurchaseLinks(book, extraClass = '') {
  if (!book.purchase_url) return '';
  const amazon = book.amazon_url || '';
  return `<div class="book-purchase-block ${esc(extraClass)}">
    <a class="button gold" href="${esc(book.purchase_url)}" target="_blank" rel="noopener noreferrer">${esc(book.purchase_button_label || 'Buy the Book')}</a>
    ${amazon ? `<p class="amazon-note">Amazon Prime member? You can also <a href="${esc(amazon)}" target="_blank" rel="noopener noreferrer">order on Amazon</a> with free Prime shipping.</p>` : ''}
  </div>`;
}

function youtubeId(value) {
  const v = String(value || '').trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(v)) return v;
  try {
    const u = new URL(v);
    if (!['https:', 'http:'].includes(u.protocol)) return '';
    const host = u.hostname.toLowerCase();
    let id = '';
    if (host === 'youtu.be') id = u.pathname.split('/')[1];
    else if (['youtube.com','www.youtube.com','m.youtube.com','www.youtube-nocookie.com','youtube-nocookie.com'].includes(host)) {
      id = u.searchParams.get('v') || (['embed','shorts','live'].includes(u.pathname.split('/')[1]) ? u.pathname.split('/')[2] : '');
    }
    return /^[A-Za-z0-9_-]{11}$/.test(id || '') ? id : '';
  } catch { return ''; }
}
function releasedFilm(film) { return film && film.released !== false && Boolean(youtubeId(film.youtube_url)); }
function filmPath(film) { return `/${film.slug}/`; }
function filmPlayer(url, title) {
  const id = youtubeId(url);
  if (!id) return '';
  return `<div class="film-player"><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="${esc(title)}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div>`;
}
function filmCard(film) {
  const id = youtubeId(film.youtube_url);
  return `<article class="film-card"><a class="film-still" href="${esc(filmPath(film))}" aria-label="Watch ${esc(film.title)}"><img loading="lazy" src="${esc(film.thumbnail || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`)}" alt=""><span class="film-play" aria-hidden="true">▶</span></a><div class="film-card-copy"><p class="eyebrow">Watch the film</p><h3><a href="${esc(filmPath(film))}">${esc(film.title)}</a></h3><p>“${esc(film.promise)}”</p><a class="text-link" href="${esc(filmPath(film))}">Watch the film <span>→</span></a></div></article>`;
}
function endorsementsBlock(heading, entries) {
  return `<section class="section endorsements-section"><div class="section-heading centered"><h2>${esc(heading)}</h2></div><div class="endorsement-grid">${entries.map(e=>`<figure class="endorsement-card"><blockquote>${esc(e.quote)}</blockquote><figcaption>${esc(e.attribution)}</figcaption></figure>`).join('')}</div></section>`;
}
function orderButtons(book, {dark = false, label = 'Get your copy', amazonLabel = ''} = {}) {
  const primary = book.purchase_url ? `<a class="button gold" href="${esc(book.purchase_url)}" target="_blank" rel="noopener noreferrer" data-purchase="bookspace">${esc(label)}</a>` : `<a class="button gold" href="/book.html#buy">${esc(label)}</a>`;
  const secondary = amazonLabel && book.amazon_url ? `<a class="button ${dark ? 'light-outline' : 'outline'}" href="${esc(book.amazon_url)}" target="_blank" rel="noopener noreferrer" data-purchase="amazon">${esc(amazonLabel)}</a>` : '';
  return `<div class="button-row">${primary}${secondary}</div>`;
}
function letterSignup(book, integrations, isFilm = false) {
  const id = String(integrations.letter_form_id || '').trim();
  const valid = /^[a-f0-9]{24}$/i.test(id);
  const content = isFilm ? `<h2>Write your own.</h2><p>${esc(book.letter_paragraphs[0])}</p><p>${esc(book.letter_paragraphs[1])}</p>` : `<h2>${esc(book.letter_heading)}</h2>${paragraphs(book.letter_paragraphs)}`;
  return `<section id="letter" class="section letter-section"><div class="letter-art"><span class="eyebrow light">Daddy Hunger · A free handout</span><h3>One Last<br>Conversation</h3><p>A letter to write for the people you love</p><span class="letter-art-foot">Inspired by The 10 Commandments of Fatherhood</span></div><div class="letter-copy"><p class="eyebrow">${isFilm ? 'Write your own' : 'Read the Letter First'}</p>${content}${valid ? `<div class="flodesk-form-shell"><div id="fd-form-${id}"></div><script>window.fd('form',{formId:'${id}',containerEl:'#fd-form-${id}'});</script></div>` : `<p class="form-note">The letter signup is coming soon. In the meantime, explore our other free resources.</p><a class="button primary" href="/guide.html">Explore free guides</a>`}</div></section>`;
}
function renderHome(settings, home, book, films) {
  const promiseCards = home.promises.map(p=>`<article class="promise-card"><span>${esc(p.number)}</span><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p></article>`).join('');
  const starts = home.start_cards.map(card=>`<article class="start-card"><h3>${esc(card.title)}</h3><p>${esc(card.description)}</p><a class="text-link" href="${esc(card.url)}">${esc(card.link_label)} <span>→</span></a>${card.second_url && releasedFilm(films.films.find(f=>filmPath(f)===card.second_url)) ? `<a class="text-link" href="${esc(card.second_url)}">${esc(card.second_label)} <span>→</span></a>` : ''}</article>`).join('');
  const five = films.films.find(f=>f.slug==='five');
  const trailer = filmPlayer(films.trailer_url,'The 10 Commandments of Fatherhood book trailer');
  const
    VERSE=['And','he','shall','turn','the','heart','of','the','fathers','to','the','children,','and','the','heart','of','the','children','to','their','fathers.'].join('\u0020');
  const
    VERSE_CITE='Malachi'+'\u0020'+'4:6';
  const featured = [trailer ? `<article><h3>Book trailer</h3>${trailer}</article>` : '',releasedFilm(five) ? `<article><h3>${esc(five.title)}</h3>${filmPlayer(five.youtube_url,five.title)}</article>` : ''].join('');
  const body = `<main id="main">
    <section class="hero editorial-hero"><div class="hero-copy reveal"><p class="eyebrow">${esc(home.hero_eyebrow)}</p><h1>${esc(home.hero_title_line_1)}<br><em>${esc(home.hero_title_line_2)}</em></h1><div class="editorial-lead">${paragraphs(home.hero_paragraphs)}</div><p class="author-credit">${esc(home.hero_attribution)}</p><div class="hero-actions"><a class="button primary" href="${esc(book.purchase_url || '/book.html#buy')}"${book.purchase_url ? ' target="_blank" rel="noopener noreferrer" data-purchase="bookspace"' : ''}>Get your copy</a><a class="button outline" href="/films/">Watch the films</a></div></div><div class="hero-photo-stage reveal"><div class="hero-photo-frame"><img src="${esc(settings.home_hero_photo)}" alt="${esc(settings.home_hero_photo_alt)}"></div><div class="hero-photo-caption"><span>Ray Upchurch</span><strong>Creator of Daddy Hunger</strong></div></div></section>
<section${'\u0020'}class="quote-band${'\u0020'}editorial-quote${'\u0020'}verse-band"><blockquote>${esc(VERSE)}</blockquote><p${'\u0020'}class="verse-citation">—${'\u0020'}${esc(VERSE_CITE)}</p></section>
    <section class="section start-section"><div class="section-heading centered narrow"><p class="eyebrow">Start Where You Are</p><h2>${esc(home.start_heading)}</h2></div><div class="start-grid">${starts}</div></section>
    
    <section class="quote-band editorial-quote"><div><p class="eyebrow light">In Ray’s Own Words</p><blockquote>${nl2br(home.featured_quote)}</blockquote><p class="quote-credit">${esc(home.featured_quote_attribution)}</p></div></section>
    <section class="section home-films"><div class="section-heading centered narrow"><p class="eyebrow">Watch the Films</p><h2>${esc(home.films_heading)}</h2><p>${esc(home.films_description)}</p></div>${featured ? `<div class="featured-film-grid">${featured}</div>` : `<p class="film-status">The films will appear here as they are released.</p>`}<div class="button-row centered-actions">${trailer ? `<a class="button outline" href="/films/#trailer">Watch the trailer</a>` : ''}${releasedFilm(five) ? `<a class="button outline" href="/five/">Watch Commandment Five</a>` : ''}<a class="button primary" href="/films/">Watch the films</a></div></section>
    <section class="promises-section"><div class="section-heading centered"><p class="eyebrow">The Five Promises</p><h2>${esc(home.promises_heading)}</h2><p>${esc(home.promises_intro)}</p></div><div class="promise-grid">${promiseCards}</div></section>
    ${endorsementsBlock(home.endorsements_heading,home.endorsements)}
    <section id="guide" class="guide-section"><div class="guide-preview"><div class="guide-sheet guide-sheet-back"></div><div class="guide-sheet guide-sheet-front"><span class="mini-brand">${esc(settings.brand_name)}</span><h3>${esc(home.guide_preview_title)}</h3><p>${esc(home.guide_preview_description)}</p><div class="guide-lines"><i></i><i></i><i></i><i></i><i></i></div><strong>FREE GUIDE</strong></div></div><div class="guide-content"><p class="eyebrow light">Free Fatherhood Guide</p><h2>${esc(home.guide_heading)}</h2><p>${esc(home.guide_description)}</p>${flodeskForm('fivePromises','home-flodesk-form')}<a class="resource-inline-link" href="/guide.html#download">Get the free guide →</a><a class="resource-inline-link" href="/guide.html#language-guide">Also available: The Daddy Hunger Language Guide →</a></div></section>
    <section class="closing-cta"><img src="${esc(settings.heart_logo)}" alt="" class="closing-mark"><p class="eyebrow light">${esc(home.closing_eyebrow)}</p><h2>${esc(home.closing_heading)}</h2><p>${esc(home.closing_line)}</p>${orderButtons(book,{dark:true})}</section></main>`;
  return pageShell({settings,title:home.meta_title,description:home.meta_description,active:'home',ctaLabel:'Get a Free Guide',ctaUrl:'#guide',announcementUrl:'#guide',body});
}
function renderAbout(settings, about) {
  const missionWords = about.mission_words.map((word) => `<span>${esc(word)}</span>`).join('');
  const rayQuestions = about.ray_questions.map((q) => `<blockquote class="inline-quote">${esc(q)}</blockquote>`).join('');
  const impacts = about.journey_impact.map((item) => `<span>${esc(item)}</span>`).join('');
  const promises = about.promises.map((p) => `<article><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p></article>`).join('');
  const platforms = about.platforms.map((item) => `<span>${esc(item)}</span>`).join('');
  const body = `<main id="main">
    <section class="page-hero about-hero"><div><p class="eyebrow">About Daddy Hunger</p><h1>${esc(about.hero_heading)}</h1><p>${esc(about.hero_description)}</p></div><img src="${esc(settings.brand_logo)}" alt="${esc(settings.brand_name)}, ${esc(settings.tagline)}"></section>
    <article class="story-layout">
      <aside class="story-nav"><span>On this page</span><a href="#origin">The Beginning</a><a href="#mission">Our Mission</a><a href="#ray">About Ray</a><a href="#journey">The Journey</a><a href="#book">The Book</a><a href="#promises">Five Promises</a><a href="#vision">The Vision</a><a href="#speak">Invite Ray</a></aside>
      <div class="story-content">
        <section id="origin" class="story-section">${paragraphs(about.origin_paragraphs)}</section>
        <section id="mission" class="story-section emphasized"><p class="eyebrow">Our Mission</p><h2>${esc(about.mission_heading)}</h2><p>${esc(about.mission_intro)}</p><div class="five-word-row">${missionWords}</div>${paragraphs(about.mission_paragraphs)}</section>
        <section id="ray" class="story-section split-story">${portrait(settings, true)}<div><p class="eyebrow">About Ray Upchurch</p><h2>${esc(about.ray_heading)}</h2>${paragraphs(about.ray_intro_paragraphs)}${rayQuestions}${about.ray_body_paragraphs.map((p, i) => i === about.ray_body_paragraphs.length - 1 ? `<p><strong>${esc(p)}</strong></p>` : `<p>${esc(p)}</p>`).join('')}</div></section>
        <section id="journey" class="story-section"><p class="eyebrow">The Daddy Hunger Journey</p><h2>${esc(about.journey_heading)}</h2>${paragraphs(about.journey_paragraphs)}<div class="impact-list">${impacts}</div><p>${esc(about.journey_closing)}</p></section>
        <section id="book" class="story-section book-callout"><div><img src="${esc(settings.book_cover)}" alt="${esc(settings.book_title)} book cover"></div><div><p class="eyebrow light">${esc(settings.book_title)}</p><h2>${esc(settings.book_subtitle)}</h2><p class="release-line">${esc(settings.release_short)}</p>${paragraphs(about.book_description_paragraphs)}<blockquote>${esc(about.featured_quote)}</blockquote><a class="button gold" href="/book.html#buy">Buy the Book</a></div></section>
        <section id="promises" class="story-section"><p class="eyebrow">The Five Promises</p><h2>${esc(about.promises_heading)}</h2><div class="promise-list detailed">${promises}</div><a class="button primary" href="/guide.html">Get the Free Fatherhood Guide</a></section>
        <section id="vision" class="story-section emphasized"><p class="eyebrow">The Vision</p><h2>${esc(about.vision_heading)}</h2><p>${esc(about.vision_intro)}</p><div class="platform-grid">${platforms}</div><p>${esc(about.vision_description)}</p><blockquote class="vision-quote">${esc(about.vision_quote)}</blockquote></section>
        <section id="speak" class="story-section"><p class="eyebrow">Invite Ray to Speak</p><h2>${esc(about.speaking_heading)}</h2><p>${esc(about.speaking_description)}</p><div class="button-row"><a class="button primary" href="/speaking.html">Invite Ray to Speak</a><a class="button outline" href="mailto:${esc(settings.contact_email)}">${esc(settings.contact_email)}</a></div></section>
        <section class="story-section closing-story"><p class="eyebrow light">The Cycle Can Stop Here</p><h2>${esc(about.closing_heading)}</h2><p>${esc(about.closing_description)}</p><p class="keep-becoming">${esc(about.closing_line)}</p><a class="button gold" href="/guide.html">Get the Free Guide</a></section>
      </div>
    </article>
  </main>`;
  return pageShell({ settings, title: about.meta_title, description: about.meta_description, active: 'about', ctaLabel: 'Join the List', ctaUrl: '/guide.html', body });
}

function renderBook(settings, book, integrations) {
  const commandments = book.commandments.map(c=>`<article class="commandment-card" id="commandment-${esc(c.number)}"><span class="commandment-number">${esc(c.number)}</span><div><h3>${esc(c.title)}</h3><blockquote>“${esc(c.promise)}”</blockquote></div></article>`).join('');
  const body = `<main id="main"><section class="book-page-hero editorial-book-hero"><div class="book-page-art"><div class="book-object large"><div class="book-spine"></div><img src="${esc(settings.book_cover)}" alt="${esc(settings.book_title)} book cover"><div class="book-author">RAY UPCHURCH</div></div></div><div class="book-page-copy"><p class="eyebrow">${esc(book.hero_eyebrow)}</p><h1>${esc(settings.book_title)}</h1><p class="hero-subtitle">${esc(settings.book_subtitle)}</p><div class="editorial-lead">${paragraphs(book.hero_paragraphs)}</div><p class="release-pill">${esc(settings.release_short)}</p>${orderButtons(book,{label:'Get your copy — Daddy Hunger Press',amazonLabel:'Get it on Amazon'})}</div></section>
    <section class="section reader-section"><div class="section-heading centered narrow"><h2>${esc(book.reader_heading)}</h2></div><ul class="book-reader-list">${book.reader_items.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></section>
    <section class="section commandments-section"><div class="section-heading centered narrow"><h2>${esc(book.commandments_heading)}</h2><p>${esc(book.commandments_intro)}</p></div><div class="commandments-grid">${commandments}</div><div class="centered-actions button-row">${orderButtons(book)}</div></section>
    ${endorsementsBlock(book.endorsements_heading,book.endorsements)}
    <section>${filmPlayer(book.foreword_video.youtube_url,book.foreword_video.title)}<p>${esc(book.foreword_video.caption)}</p></section>
    ${letterSignup(book,integrations)}
    <section id="buy" class="section buy-editorial"><div class="section-heading"><p class="eyebrow light">The Book</p><h2>${esc(book.purchase_heading)}</h2><p>${esc(book.purchase_description)}</p>${orderButtons(book,{dark:true,label:'Order from Daddy Hunger Press',amazonLabel:'Order on Amazon'})}</div><p class="gift-note">${esc(book.purchase_gift)}</p></section>
    <section class="section book-invite"><div class="section-heading centered narrow"><p class="eyebrow">Invite Ray to Speak</p><h2>${esc(book.speaking_heading)}</h2><p>${esc(book.speaking_description)}</p><a class="button primary" href="/speaking.html#inquiry">Invite Ray — contact form</a></div></section></main>`;
  return pageShell({settings,title:book.meta_title,description:book.meta_description,active:'book',ctaLabel:'Buy the Book',ctaUrl:'#buy',body});
}
function renderFilms(settings,films,book) {
  const trailer = filmPlayer(films.trailer_url,'The 10 Commandments of Fatherhood book trailer');
  const cards = films.films.filter(releasedFilm).map(filmCard).join(''),inAction=(films.in_action&&films.in_action.films||[]).filter(releasedFilm).map(filmCard).join(''),inActionSection=inAction?'<section\u0020class="section"><div\u0020class="section-heading"><h2>'+esc(films.in_action.heading)+'</h2><p>'+esc(films.in_action.opening)+'</p></div><div\u0020class="film-grid">'+inAction+'</div></section>':'';
  const body=`<main id="main"><section class="section film-library-hero"><div class="section-heading centered narrow"><p class="eyebrow">Watch the Films</p><h1>${esc(films.heading)}</h1><p>${esc(films.description)}</p></div>${trailer ? `<div id="trailer" class="film-feature"><h2>Book trailer</h2>${trailer}</div>` : ''}</section><section class="section film-library"><div class="section-heading"><p class="eyebrow">The film series</p><h2>Watch the stories.</h2></div>${cards ? `<div class="film-grid">${cards}</div>` : `<p class="film-status">The film library is being prepared. New films will appear here as they are released.</p>`}</section><section class="closing-cta"><p class="eyebrow light">The 10 Commandments of Fatherhood</p><h2>${esc(films.closing_heading)}</h2><p>${esc(films.closing_description)}</p>${orderButtons(book,{dark:true})}</section></main>`;
  return pageShell({settings,title:'Watch the Films | Daddy Hunger',description:films.description,active:'films',ctaLabel:'Get your copy',ctaUrl:'/book.html#buy',body:body.replace('<section\u0020class="closing-cta">',inActionSection+'<section\u0020class="closing-cta">')});
} 
function renderFilm(settings,film,films,book,integrations) {
  const available = releasedFilm(film);
  const others = films.films.filter(releasedFilm);
  const i=others.findIndex(f=>f.slug===film.slug);
  const prev=i>0?others[i-1]:null;
  const next=i>=0&&i<others.length-1?others[i+1]:null;
  const body=`<main id="main" class="film-detail" data-film-slug="${esc(film.slug)}"><section class="section film-detail-hero"><div class="section-heading narrow"><a class="text-link" href="/films/">All films</a><p class="eyebrow">The 10 Commandments of Fatherhood · Film series</p><h1>${esc(film.title)}</h1></div>${available ? filmPlayer(film.youtube_url,film.title) : `<div class="film-unavailable"><p>This film will be available here when it is released.</p><a class="button outline" href="/films/">See the film library</a></div>`}<div class="film-promise"><p class="eyebrow">The Promise</p><blockquote>“${esc(film.promise)}”</blockquote>${film.description ? `<p>${nl2br(film.description)}</p>` : ''}</div><div class="button-row">${orderButtons(book,{label:'Get the book'})}<a class="button outline" href="/guide.html">Get a free guide</a></div></section>${film.slug==='one-last-conversation' ? letterSignup(book,integrations,true) : ''}<nav class="film-nav" aria-label="Film series navigation">${prev?`<a href="${filmPath(prev)}">← Previous film: ${esc(prev.title)}</a>`:'<span></span>'}<a href="/films/">All films</a>${next?`<a href="${filmPath(next)}">Next film: ${esc(next.title)} →</a>`:'<span></span>'}</nav></main>`;
  return pageShell({settings,title:`${film.title} | Daddy Hunger`,description:film.description||film.promise,active:'films',ctaLabel:'Get your copy',ctaUrl:'/book.html#buy',body});
}
function renderGuide(settings, guide) {
  const checks = guide.checklist.map((item) => `<li>${esc(item)}</li>`).join('');
  const promises = guide.promises.map((p) => `<article class="promise-card"><span>${esc(p.number)}</span><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p></article>`).join('');
  const languageTopics = (guide.language_guide_topics || []).map((item) => `<span>${esc(item)}</span>`).join('');
  const body = `<main id="main">
    <section id="letter-guide" class="section language-guide-section">
      <div class="letter-art"><span class="eyebrow light">Daddy Hunger · A free handout</span><h3>One Last<br>Conversation</h3><p>A letter to write for the people you love</p><span class="letter-art-foot">Inspired by The 10 Commandments of Fatherhood</span></div>
      <div class="language-guide-copy"><p class="eyebrow">A Free Guide</p><h2>One Last Conversation</h2><p>At the end of his book, Ray wrote one last letter to his sons — the things he most needed them to know. This free guide gives you that letter, ten sentence starters, and a blank page to write your own. Put in your email and the guide opens right away. Then live it backwards.</p>${flodeskForm('oneLastConversation', 'guide-flodesk-form')}</div>
    </section>
    <section id="beloved-guide" class="section language-guide-section">
      <div class="letter-art"><span class="eyebrow light">Daddy Hunger · A free guide</span><h3>Beloved<br>Before Performance</h3><p>The Father Who Spoke First</p><span class="letter-art-foot">From Daddy Hunger</span></div>
      <div class="language-guide-copy"><p class="eyebrow">A Free Guide</p><h2>Beloved Before Performance</h2><p>A free guide for the walking wounded — the words you may never hear, and suggestions on how to start healing without ever hearing them.</p>${flodeskForm('belovedBeforePerformance', 'guide-flodesk-form')}</div>
    </section>
    <section id="download" class="guide-page-hero"><div class="guide-cover-large"><span>${esc(settings.brand_name)}</span><h1>${esc(guide.cover_title)}</h1><p>${esc(guide.cover_description)}</p><div class="guide-five"><i>SAFE</i><i>SEEN</i><i>HEARD</i><i>LOVED</i><i>PREPARED</i></div></div><div class="guide-page-copy"><p class="eyebrow">Free Fatherhood Guide</p><h2>${esc(guide.hero_heading)}</h2><p>${esc(guide.hero_description)}</p><ul class="check-list">${checks}</ul>${flodeskForm('fivePromises', 'guide-flodesk-form')}</div></section>
    <section class="section promises-preview"><div class="section-heading centered"><p class="eyebrow">Inside the Guide</p><h2>${esc(guide.preview_heading)}</h2></div><div class="promise-grid">${promises}</div></section>
    <section id="language-guide" class="section language-guide-section">
      <div class="language-guide-art"><img src="${esc(settings.language_guide_cover)}" alt="Cover of ${esc(guide.language_guide_heading)}"></div>
      <div class="language-guide-copy"><p class="eyebrow">Another Free Resource</p><h2>${esc(guide.language_guide_heading)}</h2><p class="language-guide-tagline">${esc(guide.language_guide_tagline)}</p><p>${esc(guide.language_guide_description)}</p><div class="resource-topics">${languageTopics}</div>${flodeskForm('languageGuide', 'guide-flodesk-form')}</div>
    </section>
    <section class="closing-cta"><img src="${esc(settings.heart_logo)}" alt="" class="closing-mark"><p class="eyebrow light">${esc(settings.release_label)}</p><h2>${esc(settings.book_title)}</h2><p>${esc(settings.book_subtitle)}</p><a class="button gold" href="/book.html#buy">Buy the Book</a></section>
  </main>`;
  return pageShell({ settings, title: guide.meta_title, description: guide.meta_description, active: 'guide', ctaLabel: 'Free Guides', ctaUrl: '#letter-guide', announcementUrl: '#letter-guide', body });
}


function renderGuideThanks(settings, { pageTitle, heading, description, pdfUrl }) {
  const body = `<main id="main">
    <section class="guide-thanks-section">
      <img src="${esc(settings.heart_logo)}" alt="" class="closing-mark">
      <p class="eyebrow">Your Guide Is Ready</p>
      <h1>${esc(heading)}</h1>
      <p>${esc(description)}</p>
      <a class="button primary guide-download-button" data-guide-download href="${esc(pdfUrl)}" target="_blank" rel="noopener">Download your guide</a>
      <p class="guide-download-help">A copy is also being sent by email. If it lands in spam, you can download it here immediately.</p>
      <div class="button-row"><a class="button outline" href="/guide.html">Explore Free Guides</a><a class="button text-button" href="/index.html">Return Home</a></div>
    </section>
  </main>`;
  return pageShell({ settings, title: `${pageTitle} | Daddy Hunger`, description, active: 'guide', ctaLabel: 'Buy the Book', ctaUrl: '/book.html#buy', body });
}

function renderSpeaking(settings, speaking) {
  const engagements = speaking.engagements.map((item) => `<article><span>${esc(item.number)}</span><h3>${esc(item.title)}</h3><p>${esc(item.description)}</p></article>`).join('');
  const eventOptions = speaking.event_types.map((item) => `<option value="${esc(item)}">${esc(item)}</option>`).join('');
  const body = `<main id="main">
    <section class="page-hero speaking-hero"><div><p class="eyebrow">Invite Ray to Speak</p><h1>${esc(speaking.hero_heading)}</h1><p>${esc(speaking.hero_description)}</p><a class="button primary" href="#inquiry">Start an Inquiry</a></div>${photoPanel(settings.speaking_photo, settings.speaking_photo_alt, false, 'speaking-photo-panel')}</section>
    <section class="section speaking-types"><div class="section-heading centered"><p class="eyebrow">Engagements</p><h2>${esc(speaking.engagement_heading)}</h2></div><div class="reader-grid">${engagements}</div></section>
    <section class="section media-press-section"><div class="media-photo-card"><img src="${esc(settings.media_photo)}" alt="${esc(settings.media_photo_alt)}"></div><div><p class="eyebrow">Media & Press</p><h2>${esc(speaking.media_heading)}</h2><p>${esc(speaking.media_description)}</p><a class="button outline" href="#inquiry">Request Ray for Media</a></div></section>
    <section id="inquiry" class="inquiry-section"><div><p class="eyebrow light">Speaking Inquiry</p><h2>${esc(speaking.inquiry_heading)}</h2><p>${esc(speaking.inquiry_description)}</p><p><strong>Direct contact:</strong><br><a href="mailto:${esc(settings.contact_email)}">${esc(settings.contact_email)}</a></p></div>
      <form name="speaking-inquiry" method="POST" action="/thanks.html" data-netlify="true" netlify-honeypot="bot-field" class="inquiry-form">
        ${hiddenFormFields('speaking-inquiry')}
        <input type="hidden" name="interest" value="speaking-media">
        <input type="hidden" name="subject" data-remove-prefix value="New Daddy Hunger speaking inquiry">
        <label><span>Name</span><input type="text" name="name" required placeholder="Your name"></label>
        <label><span>Organization</span><input type="text" name="organization" placeholder="Organization name"></label>
        <label><span>Email</span><input type="email" name="email" required placeholder="you@example.com"></label>
        <label><span>Event type</span><select name="eventType">${eventOptions}</select></label>
        <label class="full"><span>Tell us about the opportunity</span><textarea name="details" rows="6" required placeholder="Date, location, audience, goals, and any other details"></textarea></label>
        <button class="button gold" type="submit">Send the Inquiry</button><p class="form-message full" aria-live="polite"></p>
      </form>
    </section>
  </main>`;
  return pageShell({ settings, title: speaking.meta_title, description: speaking.meta_description, active: 'speaking', ctaLabel: 'Start an Inquiry', ctaUrl: '#inquiry', body });
}

function renderShop(settings, shop) {
  const products = shop.products.map((product) => {
    const visual = product.image
      ? `<img class="product-photo" src="${esc(product.image)}" alt="${esc(product.name)}">`
      : `<div class="product-art ${esc(product.art_class)}"><b>${nl2br(product.art_primary)}</b>${product.art_secondary ? `<small>${esc(product.art_secondary)}</small>` : ''}</div>`;
    const action = product.product_url ? `<div class="product-card-actions"><a class="button primary" href="${esc(product.product_url)}">${esc(product.button_label || 'View Product')}</a></div>` : '';
    return `<article>${visual}<h3>${esc(product.name)}</h3><p>${esc(product.status)}</p>${action}</article>`;
  }).join('');
  const body = `<main id="main">
    <section class="shop-hero"><div class="shop-hero-photo"><img src="${esc(settings.shop_quote_photo)}" alt="${esc(settings.shop_quote_photo_alt)}"><blockquote>“If there’s breath in me and breath in you, you’ll always be able to get to me.”</blockquote></div><div><p class="eyebrow">Daddy Hunger Shop</p><h1>${esc(shop.hero_heading)}</h1><p>${esc(shop.hero_description)}</p><a class="button primary" href="#notify">Notify Me When the Shop Opens</a></div></section>
    <section class="section merch-preview"><div class="section-heading centered"><p class="eyebrow">Collection Preview</p><h2>${esc(shop.preview_heading)}</h2><p>${esc(shop.preview_description)}</p></div><div class="product-grid">${products}</div></section>
    <section id="notify" class="launch-list-section"><div><p class="eyebrow light">Shop Launch List</p><h2>${esc(shop.notify_heading)}</h2><p>${esc(shop.notify_description)}</p></div>${signupForm({ formName: 'shop-launch-list', classes: 'compact-form', buttonLabel: 'Notify Me', interest: 'merch' })}</section>
  </main>`;
  return pageShell({ settings, title: shop.meta_title, description: shop.meta_description, active: 'shop', ctaLabel: 'Notify Me', ctaUrl: '#notify', body });
}

function renderThanks(settings) {
  const body = `<main id="main"><section class="closing-cta" style="min-height:60vh"><img src="${esc(settings.heart_logo)}" alt="" class="closing-mark"><p class="eyebrow light">Thank You</p><h2>Your information has been received.</h2><p>Return to the free resources page to explore the Five Promises Guide and The Daddy Hunger Language Guide. Speaking and media inquiries will be reviewed by the Daddy Hunger team.</p><div class="button-row"><a class="button gold" href="/guide.html">Explore Free Guides</a><a class="button outline" href="/index.html">Return Home</a></div></section></main>`;
  return pageShell({ settings, title: 'Thank You | Daddy Hunger', description: 'Thank you for connecting with Daddy Hunger.', active: '', ctaLabel: 'Free Guides', ctaUrl: '/guide.html', body });
}

function build() {
  const settings = readJson('settings.json');
  const home = readJson('home.json');
  const films = readJson('films.json');
  const usedSlugs = new Set(['films','admin','assets','index','about','book','guide','speaking','shop','thanks']);
  for (const film of films.films) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(film.slug) || usedSlugs.has(film.slug)) throw new Error('Invalid or duplicate film page address: '+film.slug);
    usedSlugs.add(film.slug);
    if (film.youtube_url && !youtubeId(film.youtube_url)) throw new Error('Invalid YouTube video URL: '+film.title);
  }
  if (films.trailer_url && !youtubeId(films.trailer_url)) throw new Error('Invalid trailer YouTube URL');
  if (integrations.ga_measurement_id && !analyticsId()) throw new Error('Google Analytics ID must start with G-');
  if (integrations.letter_form_id && !/^[a-f0-9]{24}$/i.test(integrations.letter_form_id.trim())) throw new Error('Invalid Flodesk form ID');
  const about = readJson('about.json');
  const book = readJson('book.json');
  const guide = readJson('guide.json');
  const speaking = readJson('speaking.json');
  const shop = readJson('shop.json');

  fs.rmSync(OUT, { recursive: true, force: true });
  ensureDir(OUT);
  copyDir(path.join(SRC, 'assets'), path.join(OUT, 'assets'));
  copyDir(path.join(SRC, 'admin'), path.join(OUT, 'admin'));
  fs.copyFileSync(path.join(SRC, 'styles.css'), path.join(OUT, 'styles.css'));
  fs.copyFileSync(path.join(SRC, 'script.js'), path.join(OUT, 'script.js'));
  fs.copyFileSync(path.join(SRC, 'analytics.js'), path.join(OUT, 'analytics.js'));

  writeFile('index.html', renderHome(settings, home, book, films));
  writeFile('about.html', renderAbout(settings, about));
  writeFile('book.html', renderBook(settings, book, integrations));
  writeFile('guide.html', renderGuide(settings, guide));
  writeFile('films/index.html', renderFilms(settings,films,book));
  for(const film of films.films) writeFile(`${film.slug}/index.html`,renderFilm(settings,film,films,book,integrations));
  ((films.in_action&&films.in_action.films)||[]).forEach(film=>writeFile(`films/${film.slug}/index.html`,renderFilm(settings,film,films,book,integrations)));
  writeFile('one-last-conversation-thanks.html', renderGuideThanks(settings, {
    pageTitle:'One Last Conversation', heading:'Your One Last Conversation handout is ready.',
    description:'Thank you for joining Daddy Hunger. Download One Last Conversation: A letter to write for the people you love below.',
    pdfUrl:integrations.letter_pdf
  }));
  writeFile('five-promises-thanks.html', renderGuideThanks(settings, {
    pageTitle: 'Five Promises Guide',
    heading: 'Your Five Promises Guide is ready.',
    description: 'Thank you for joining Daddy Hunger. Download 5 Promises Every Child Needs From Their Father below.',
    pdfUrl: settings.guide_pdf
  }));
  writeFile('language-guide-thanks.html', renderGuideThanks(settings, {
    pageTitle: 'Daddy Hunger Language Guide',
    heading: 'Your Daddy Hunger Language Guide is ready.',
    description: 'Thank you for joining Daddy Hunger. Download The Daddy Hunger Language Guide below.',
    pdfUrl: settings.language_guide_pdf
  }));
  writeFile('speaking.html', renderSpeaking(settings, speaking));
  writeFile('shop.html', renderShop(settings, shop));
  writeFile('thanks.html', renderThanks(settings));

  console.log(`Built Daddy Hunger site at ${OUT}`);
}

build();
