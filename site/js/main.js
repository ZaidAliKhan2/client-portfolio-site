'use strict';

const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const content = window.CONTENT;
const whatsapp = 'https://wa.me/923032094677';
const tagLabels = {
  'baat-pakki': 'Baat Pakki and Mangni', bridal: 'Bridal', floral: 'Floral',
  calligraphy: 'Calligraphy', suits: 'Suits', bag: 'Bags', painting: 'Paintings'
};
const intros = {
  dupattas: 'Gold lettering, hand-painted flowers and pearl details.',
  'digital-prints': 'Digital textile layouts with repeating motifs, coordinated borders and colour palettes.',
  'bags-paintings': 'Painted denim, ceramic and canvas from my portfolio.',
  references: 'Supplied styling references and examples from Etsy listings.'
};
let manifest = {};
let activePieces = [];
let currentIndex = 0;

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function imageUrl(slug, width) {
  return 'assets/img/' + slug + '-' + width + '.webp';
}
function photograph(piece, sizes, focus = piece.focus) {
  const { w, h, widths } = manifest[piece.slug];
  const image = element('img');
  image.alt = piece.alt;
  image.width = w;
  image.height = h;
  image.loading = 'lazy';
  image.decoding = 'async';
  image.sizes = sizes;
  image.srcset = widths.map(width => imageUrl(piece.slug, width) + ' ' + width + 'w').join(', ');
  image.src = imageUrl(piece.slug, widths[0]);
  image.style.objectPosition = focus || '50% 40%';
  return image;
}
function track(location) {
  // Send only the action name. Form values stay in the WhatsApp handoff.
  window.goatcounter?.count?.({ path: location, event: true });
}
document.addEventListener('click', event => {
  const link = event.target.closest('a[data-track]');
  if (link) track(link.dataset.track);
});
if (/^[a-z0-9-]+$/i.test(content.goatCounter)) {
  const script = element('script');
  script.async = true;
  script.dataset.goatcounter = 'https://' + content.goatCounter + '.goatcounter.com/count';
  script.src = 'https://gc.zgo.at/count.js';
  document.head.append(script);
}

function fillBusinessDetails() {
  $$('[data-detail]').forEach(node => { node.textContent = content.details[node.dataset.detail]; });
  $('#year').textContent = new Date().getFullYear();
  if (content.social.instagram) {
    const link = element('a', '@' + new URL(content.social.instagram).pathname.split('/').filter(Boolean)[0]);
    link.href = content.social.instagram;
    $('#instagram').append(link);
  }
  for (const [question, answer] of content.faq) {
    const details = element('details');
    details.append(element('summary', question), element('p', answer));
    $('#answers').append(details);
  }
  // Structured answers use the same text as the visible accordion.
  const schema = element('script');
  schema.type = 'application/ld+json';
  schema.textContent = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: content.faq.map(([name, text]) => ({
      '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text }
    }))
  });
  document.head.append(schema);
}
function setupOrder() {
  const form = $('#order-form');
  const options = Object.keys(content.orderable).filter(key => content.orderable[key]);
  for (const name of [...options, 'Not sure']) form.elements.piece.add(new Option(name, name));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const labels = { piece: 'Piece', occasion: 'Occasion', text: 'Text on the piece', colours: 'Colours', date: 'Needed by', name: 'Name', city: 'Delivery city' };
    const lines = [];
    for (const [key, label] of Object.entries(labels)) {
      const value = data.get(key).trim();
      if (value) lines.push(label + ': ' + value);
    }
    const message = [
      'Assalam o Alaikum Savera, I’d like to ask about a hand-painted piece.',
      lines.join('\n')
    ].join('\n\n');
    window.open(whatsapp + '?text=' + encodeURIComponent(message), '_blank', 'noopener');
    track('form-submit');
  });
}

// Native modal dialogs isolate background content and return focus to the opener.
const viewer = $('#viewer');
const menu = $('#menu');
function openDialog(dialog) {
  document.body.classList.add('locked');
  dialog.showModal();
  dialog.querySelector('.dismiss').focus();
}
for (const dialog of [viewer, menu]) {
  dialog.querySelector('.dismiss').onclick = () => dialog.close();
  dialog.addEventListener('close', () => document.body.classList.remove('locked'));
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const controls = [...dialog.querySelectorAll('a[href], button:not([disabled])')]
      .filter(control => !control.closest('[hidden]'));
    const first = controls[0];
    const last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault(); last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault(); first.focus();
    }
  });
}
$('#open-menu').onclick = () => openDialog(menu);
menu.addEventListener('click', event => {
  if (!event.target.closest('a')) return;
  menu.close();
  document.body.classList.remove('locked');
});
matchMedia('(min-width:960px)').addEventListener('change', event => {
  if (event.matches && menu.open) menu.close();
});
function showPiece(index) {
  currentIndex = (index + activePieces.length) % activePieces.length;
  const piece = activePieces[currentIndex];
  const full = photograph(piece, '(min-width: 960px) 900px, 90vw');
  full.loading = 'eager';
  $('#full-image').replaceChildren(full);
  $('#image-caption').textContent = activePieces.length > 1 ? piece.title : '';
  $('#counter').textContent = activePieces.length > 1 ? (currentIndex + 1) + ' / ' + activePieces.length : '';
  $('#original-image').href = imageUrl(piece.slug, manifest[piece.slug].widths.at(-1));
  Array.from($('#viewer-thumbs').children).forEach((thumb, index) => {
    if (index === currentIndex) thumb.setAttribute('aria-current', 'true');
    else thumb.removeAttribute('aria-current');
  });
}
function openProject(pieces) {
  activePieces = pieces;
  const cover = pieces[0];
  const title = cover.projectTitle || cover.title;
  const multiple = pieces.length > 1;
  $('#piece-title').textContent = title;
  $('#project-note').textContent = cover.projectNote || '';
  $('.stage').classList.toggle('single-image', !multiple);
  $('#prev').hidden = $('#next').hidden = !multiple;
  const thumbs = $('#viewer-thumbs');
  thumbs.hidden = !multiple;
  thumbs.replaceChildren(...(multiple ? pieces.map((piece, index) => {
    const button = element('button', '', 'viewer-thumb');
    button.setAttribute('aria-label', 'Show ' + piece.title);
    const image = photograph(piece, '72px');
    image.alt = '';
    button.append(image);
    button.onclick = () => showPiece(index);
    return button;
  }) : []));
  const ask = viewer.querySelector('[data-track]');
  ask.hidden = !['dupattas', 'suits'].includes(cover.category);
  const message = 'Assalam o Alaikum Savera, I saw "' + title + '" on your website and would like to ask about a similar piece.';
  ask.href = whatsapp + '?text=' + encodeURIComponent(message);
  showPiece(0);
  openDialog(viewer);
}
$('#prev').onclick = () => showPiece(currentIndex - 1);
$('#next').onclick = () => showPiece(currentIndex + 1);
viewer.addEventListener('keydown', event => {
  if (activePieces.length < 2 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  showPiece(currentIndex + (event.key === 'ArrowLeft' ? -1 : 1));
});
viewer.addEventListener('click', event => {
  if (!event.target.closest('img,button,a,.viewer-caption,#counter,#viewer-thumbs')) viewer.close();
});
let touchStart;
const stage = $('.stage');
stage.addEventListener('touchstart', event => {
  touchStart = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });
stage.addEventListener('touchend', event => {
  if (!touchStart || activePieces.length < 2) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - touchStart.clientX;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(end.clientY - touchStart.clientY)) {
    showPiece(currentIndex + (dx < 0 ? 1 : -1));
  }
  touchStart = null;
}, { passive: true });

function collection(id, category, pieces) {
  const section = element('section', '', 'collection');
  section.id = id;
  const head = element('div', '', 'collection-head');
  head.append(element('h2', category.label), element('p', intros[id]));
  const chips = element('div', '', 'chips');
  chips.setAttribute('role', 'group');
  chips.setAttribute('aria-label', 'Filter ' + category.label);
  const grid = element('div', '', 'gallery');
  const projects = new Map();
  for (const piece of pieces) {
    const key = piece.project || piece.slug;
    if (!projects.has(key)) projects.set(key, []);
    projects.get(key).push(piece);
  }
  const cards = Array.from(projects.values(), project => {
    const cover = project[0];
    const card = element('button', '', 'tile');
    const isSuit = cover.category === 'suits';
    if (isSuit && !grid.querySelector('#suits')) card.id = 'suits';
    const frame = element('span', '', 'frame');
    const sizes = '(min-width: 960px) 29vw, (min-width: 650px) 28vw, 44vw';
    const image = photograph(cover, sizes);
    image.alt = '';
    frame.append(image);
    if (id === 'digital-prints') {
      frame.classList.add('print-frame');
      const detail = photograph(cover, sizes, '50% 74%');
      detail.alt = '';
      frame.append(detail);
    }
    if (project.length > 1) frame.append(element('span', project.length + ' views', 'view-count'));
    card.append(frame, element('span', cover.projectTitle || cover.title, 'caption'));
    card.onclick = () => openProject(project);
    grid.append(card);
    const tags = project.flatMap(piece => piece.tags);
    if (isSuit) tags.push('suits');
    return { card, tags };
  });
  const tags = Object.keys(tagLabels).filter(tag => cards.some(project => project.tags.includes(tag)));
  if (projects.size >= 6 && tags.length > 1) {
    for (const tag of ['all', ...tags]) {
      const button = element('button', tagLabels[tag] || 'All');
      button.setAttribute('aria-pressed', String(tag === 'all'));
      button.onclick = () => {
        for (const chip of chips.children) chip.setAttribute('aria-pressed', String(chip === button));
        for (const { card, tags } of cards) card.hidden = tag !== 'all' && !tags.includes(tag);
        window.ScrollTrigger?.refresh(true);
      };
      chips.append(button);
    }
  } else chips.hidden = true;
  section.append(head, chips, grid);
  return section;
}
function renderStudio(bySlug, media) {
  const inscriptions = [
    ['gold-script-maroon', 'Gold lettering on maroon', '50% 83%'],
    ['gold-script-blush', 'Baat Pakki, gold on blush', '55% 78%'],
    ['baat-pakki-blush', 'Baat Pakki with crimson hibiscus', '52% 78%']
  ];
  for (const [slug, caption, focus] of inscriptions) {
    const piece = bySlug.get(slug);
    if (!piece) continue;
    const figure = element('figure');
    figure.append(photograph(piece, '(min-width: 650px) 32vw, 89vw', focus), element('figcaption', caption));
    $('#inscriptions').append(figure);
  }
  const steps = [
    ['Floral layout', 'red-hibiscus-ivory', '20% 65%'],
    ['Painted petals', 'hibiscus-teal-cream', '68% 71%'],
    ['Gold outlining', 'painted-roses-ivory', '40% 75%'],
    ['Pearl and fringe details', 'maroon-blossoms-ivory', '65% 80%']
  ];
  steps.forEach(([label, slug, focus], index) => {
    const item = element('li');
    const piece = bySlug.get(slug);
    if (piece?.show === 'gallery') {
      const frame = element('div', '', 'step-photo');
      const img = photograph(piece, '(min-width: 650px) 22vw, 42vw', focus);
      if (media.videos.includes(index + 1)) {
        const video = element('video');
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.preload = 'none';
        video.controls = true;
        video.poster = img.src;
        video.src = 'assets/video/step-' + (index + 1) + '.mp4';
        video.setAttribute('aria-label', label);
        frame.append(video);
      } else frame.append(img);
      item.append(frame);
    }
    item.append(element('h3', label));
    $('#steps').append(item);
  });

}
async function loadCatalog() {
  const files = ['data/pieces.json', 'assets/img/manifest.json', 'assets/media.json'];
  const [catalog, sizes, media] = await Promise.all(files.map(async file => {
    const response = await fetch(file);
    if (!response.ok) throw new Error('Could not load ' + file);
    return response.json();
  }));
  manifest = sizes;
  const active = catalog.pieces.filter(piece => catalog.categories[piece.category]?.enabled && piece.show !== 'off');
  const galleryPieces = active.filter(piece => piece.show === 'gallery');
  for (const [id, category] of Object.entries(catalog.categories)) {
    if (id === 'suits') continue;
    const pieces = galleryPieces.filter(piece => piece.category === id || (id === 'dupattas' && piece.category === 'suits'));
    if (!pieces.length) continue;
    const target = id === 'dupattas' ? '#collections' : '#other-collections';
    const label = id === 'dupattas' && pieces.some(piece => piece.category === 'suits')
      ? (pieces.some(piece => piece.category === 'dupattas') ? 'Dupattas and Suits' : 'Suits')
      : category.label;
    $(target).append(collection(id, { label }, pieces));
    for (const nav of $$('.category-links')) {
      const link = element('a', label);
      link.href = '#' + id;
      nav.append(link);
    }
  }
  $('.work-nav').hidden = !$('.work-nav .category-links').children.length;
  // Recheck static hero visibility when the curator changes a catalog flag.
  for (const image of $$('[data-hero]')) {
    image.hidden = !active.some(piece => piece.slug === image.dataset.hero && piece.show === 'gallery');
  }
  renderStudio(new Map(active.map(piece => [piece.slug, piece])), media);
  // The browser may have attempted a deep link before its gallery existed.
  if (location.hash && catalog.categories[location.hash.slice(1)]) {
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
  }
}
function setupScrollFades() {
  const { gsap, ScrollTrigger } = window;
  if (!gsap || !ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const targets = $$('.collection-head, .gallery, #inscriptions figure, #steps li, #about > *, #order form');
    for (const target of targets) {
      if (target.getBoundingClientRect().top < innerHeight) continue;
      gsap.from(target, {
        opacity: 0.18, y: 14, duration: 0.55, ease: 'power2.out', immediateRender: false,
        scrollTrigger: { trigger: target, start: 'top bottom', once: true }
      });
    }
  });
}
function setupMobileBar() {
  const bar = $('.mobile-bar');
  const hero = $('#hero');
  const exclusions = [$('#order'), $('footer')];
  function update() {
    const overlaps = exclusions.some(section => {
      const bounds = section.getBoundingClientRect();
      return bounds.top < innerHeight && bounds.bottom > 0;
    });
    bar.hidden = innerWidth >= 960 || overlaps || hero.getBoundingClientRect().bottom > 0;
  }
  // Anchor jumps can cross the entire hero between intersection callbacks.
  // Read the three bounds together before changing the bar's visibility.
  window.addEventListener('scroll', update, { passive: true });
  new ResizeObserver(update).observe(document.body);
  window.addEventListener('resize', update, { passive: true });
  update();
}
fillBusinessDetails();
setupOrder();
setupMobileBar();
loadCatalog().then(setupScrollFades).catch(() => {
  $('#collections').append(element('p', 'The gallery could not load. Refresh the page or message me on WhatsApp.'));
});
