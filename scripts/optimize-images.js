// Run from any directory: node scripts/optimize-images.js
// Sharp is an authoring dependency. Nothing in site/ requires Node.
'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const sharp = require('sharp');

const root = path.resolve(__dirname, '..');
const site = path.join(root, 'site');
const source = path.join(root, 'source-images');
const output = path.join(site, 'assets', 'img');
const heroSlug = 'gold-script-maroon';

async function exists(file) {
  try {
    await fs.access(file);
    return true;
  } catch (error) {
    if (error.code === 'ENOENT') return false;
    throw error;
  }
}

function escapeAttribute(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function setAttribute(tag, name, value) {
  const pattern = new RegExp('\\s' + name + '="[^"]*"', 'i');
  const trimmed = tag.replace(pattern, '');
  if (value === null) return trimmed;
  return trimmed.replace(/\s*\/?>$/, () => ' ' + name + '="' + escapeAttribute(value) + '">');
}

// The first paint and social crawlers need real HTML. Sync the two explicitly
// marked photographs after replacements so old widths never become broken URLs.
function updateHeroHtml(html, catalog, manifest) {
  const bySlug = new Map(catalog.pieces.map(piece => [piece.slug, piece]));
  function visible(slug) {
    const piece = bySlug.get(slug);
    return piece?.show === 'gallery' && catalog.categories[piece.category]?.enabled && manifest[slug];
  }

  return html.replace(/<img\b[^>]*\bdata-hero="([^"]+)"[^>]*>/gi, (tag, slug) => {
    const cleanTag = tag.replace(/\s+hidden(?=\s|>)/i, '');
    if (!visible(slug)) {
      return setAttribute(setAttribute(cleanTag, 'src', null), 'srcset', null).replace(/>$/, ' hidden>');
    }
    const piece = bySlug.get(slug);
    const { widths, w, h } = manifest[slug];
    const imagePath = width => 'assets/img/' + slug + '-' + width + '.webp';
    const attributes = {
      src: imagePath(widths.find(width => width >= 480) || w),
      srcset: widths.map(width => imagePath(width) + ' ' + width + 'w').join(', '),
      width: w,
      height: h,
      alt: piece.alt
    };
    return Object.entries(attributes).reduce((result, [name, value]) => setAttribute(result, name, value), cleanTag);
  });

}

function updateSharingMetadata(html, configured, hero) {
  const tags = /[ \t]*<(?:link rel="canonical"|meta property="og:(?:url|image)"|meta name="twitter:image")[^>]*>\r?\n/gi;
  const clean = html.replace(tags, '');
  if (!configured || configured.startsWith('[CONFIRM:')) return clean;
  const origin = new URL(configured.endsWith('/') ? configured : configured + '/');
  if (!['https:', 'http:'].includes(origin.protocol)) throw new Error('Use a full website URL.');
  const url = escapeAttribute(origin.href);
  const metadata = [
    '<link rel="canonical" href="' + url + '">',
    '<meta property="og:url" content="' + url + '">'
  ];
  if (hero) {
    const width = hero.widths.includes(1200) ? 1200 : hero.w;
    const image = escapeAttribute(new URL('assets/img/' + heroSlug + '-' + width + '.webp', origin).href);
    metadata.push('<meta property="og:image" content="' + image + '">',
      '<meta name="twitter:image" content="' + image + '">');
  }
  return clean.replace('</head>', '  ' + metadata.join('\n  ') + '\n</head>');
}

async function plan(catalog) {
  const jobs = [];
  for (const piece of catalog.pieces) {
    const input = path.join(source, piece.file);
    if (!(await exists(input))) {
      const message = 'Missing source-images/' + piece.file + ' (' + piece.slug + ', show=' + piece.show + ')';
      if (piece.show !== 'off') throw new Error(message);
      console.warn('Skipping: ' + message);
      continue;
    }
    const metadata = await sharp(input).metadata();
    const crop = piece.crop || { left: 0, top: 0, width: metadata.width, height: metadata.height };
    if (!Object.values(crop).every(Number.isInteger) || crop.left < 0 || crop.top < 0 ||
        crop.width <= 0 || crop.height <= 0 || crop.left + crop.width > metadata.width ||
        crop.top + crop.height > metadata.height) {
      throw new Error('Crop for ' + piece.slug + ' is outside ' + metadata.width + 'x' + metadata.height + ' source.');
    }
    const widths = [480, 800, 1200].filter(width => width < crop.width).concat(crop.width);
    jobs.push({ piece, input, crop, widths });
  }
  return jobs;
}

async function optimize() {
  const catalog = JSON.parse(await fs.readFile(path.join(site, 'data', 'pieces.json'), 'utf8'));
  const jobs = await plan(catalog);
  await fs.mkdir(output, { recursive: true });
  const staging = await fs.mkdtemp(path.join(output, '.optimize-'));
  const manifest = {};
  const json = value => JSON.stringify(value, null, 2) + '\n';
  try {
    for (const { piece, input, crop, widths } of jobs) {
      for (const width of widths) {
        await sharp(input).extract(crop).resize({ width, withoutEnlargement: true })
          .webp({ quality: 78 }).toFile(path.join(staging, piece.slug + '-' + width + '.webp'));
      }
      manifest[piece.slug] = { widths, w: crop.width, h: crop.height };
    }
    // Publish the index after every photograph has converted successfully.
    for (const filename of await fs.readdir(staging)) {
      await fs.rename(path.join(staging, filename), path.join(output, filename));
    }
    await fs.writeFile(path.join(staging, 'manifest.json'), json(manifest));
    await fs.rename(path.join(staging, 'manifest.json'), path.join(output, 'manifest.json'));

    // List optional files once here instead of making visitors probe absent URLs.
    const videos = [];
    for (let step = 1; step <= 4; step++) {
      if (await exists(path.join(site, 'assets', 'video', 'step-' + step + '.mp4'))) videos.push(step);
    }
    const media = { videos };
    await fs.writeFile(path.join(site, 'assets', 'media.json'), json(media));

    const index = path.join(site, 'index.html');
    if (await exists(index)) {
      const before = await fs.readFile(index, 'utf8');
      // Social crawlers read static HTML. Materialize the origin from the same
      // editable settings file as the order form when preparing production.
      const settings = { window: {} };
      const contentFile = path.join(site, 'js', 'content.js');
      let after = updateHeroHtml(before, catalog, manifest);
      if (await exists(contentFile)) {
        require('node:vm').runInNewContext(await fs.readFile(contentFile, 'utf8'), settings);
        after = updateSharingMetadata(after, settings.window.CONTENT.canonical, manifest[heroSlug]);
      }
      if (before !== after) await fs.writeFile(index, after);
    }
    console.log('Optimized ' + jobs.length + ' pieces.');
  } finally {
    await fs.rm(staging, { recursive: true, force: true });
  }
}

optimize().catch(error => {
  console.error('Image preparation failed: ' + error.message);
  process.exitCode = 1;
});
