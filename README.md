# Rang-e-Raah by Savera Khan

The website runs directly from `site/`. The complete project includes 18 supplied photographs plus the brand logo and 47 prepared portfolio WebP files. JavaScript loads the catalog over HTTP. The two hero photographs and the contact links are present in the initial HTML.

## Preview

Extract the archive, enter the project directory and run:

```sh
npx serve site
```

Open the local HTTP address printed by the server. The supplied deploy folder is ready to preview immediately.

## Prepare or replace photographs

Keep originals in `source-images/` using the exact filenames in `site/data/pieces.json`. That directory is gitignored. Keep a separate backup of the originals. From the project root, run:

```sh
npm i sharp && node scripts/optimize-images.js
```

Use a current Node LTS version supported by Sharp. Sharp is only needed when preparing assets. To swap a photograph, copy the new source into the directory, update its record’s `file` and `alt`, check its crop and focus, then run the command again. Keep the slug stable so the hero, calligraphy and process references still resolve.

Crop coordinates are pixels in the original file. The script extracts first, then encodes at quality 78. Variants include 480, 800 and 1200 pixels when smaller than the crop, plus its native width. The manifest records post-crop dimensions. The optimizer also updates static hero tags, social sharing images and optional media availability. Missing visible sources stop preparation with their filename and slug. A missing held source produces a warning. Available held sources are processed.

## Maintain the catalog

- Add a record to the `pieces` array with a unique filename-safe slug, source filename, category, plain title, descriptive alt, tags, focus and visibility. Use existing records as examples. Re-run the optimizer after changes to images, crops, hero visibility or gallery metadata used by the hero.
- Array order controls gallery order within each category. Set `show` to `gallery` for a tile, `section` for a named section photograph, or `off` to hide it. The personalization figure list and process assignments live in `site/js/main.js`.
- Set a category’s `enabled` flag to false to remove its collection and navigation links. Empty collections also disappear. Filters appear at six gallery pieces. Pagination shows nine at a time per category and active filter. Lightbox navigation follows the displayed set.
- Available tags are `baat-pakki`, `bridal`, `floral`, `calligraphy`, `bag` and `painting`. Use `focus` to position the 4:5 thumbnail. The lightbox displays the entire prepared photograph.
- Add process clips at `site/assets/video/step-1.mp4` through `step-4.mp4`, then re-run the optimizer. It refreshes `site/assets/media.json` so visitors avoid requests for absent files. Videos play on demand.

## Artist confirmations and launch settings

Edit `site/js/content.js`. Each bracketed value is shared by its relevant sections. Enter a complete sentence for FAQ answers and short natural phrases for the address and hours. All open settings are listed below.

| Setting | Confirmation needed |
| --- | --- |
| details.supplied | Painting on customer-supplied fabric |
| details.otherWork | Whether Savera accepts bag and painting orders |
| details.progress | Whether progress photos are available |
| details.care | Washing and care |
| details.returns | Returns and exchanges for custom pieces |
| canonical | Production website URL including https:// and any path prefix |
| goatCounter | GoatCounter site code |

The footer uses the verified Instagram URL in `social.instagram`. Edit the confirmed payment, nationwide delivery, city and order-hour copy in `details`. Both piece and delivery address are required for the WhatsApp order builder. Update the `orderable` booleans alongside the corresponding FAQ. Dupatta and Suit initially appear, and “Not sure” is always available.

Set `goatCounter` to the site's subdomain only. The guarded loader starts GoatCounter once it has a code. Each click sends a location label. Order field values are used only for the WhatsApp message. No backend receives the form and the buyer chooses whether to send the message in WhatsApp.

Set `canonical` and re-run the optimizer before production deployment. This writes absolute canonical, Open Graph and Twitter image URLs into the HTML so social crawlers can read them. The unconfigured origin is example.invalid.

## Brand and payment artwork

The artist section uses the supplied square brand artwork. Its original is in `source-images/rang-e-raah-logo.webp`; its two responsive versions are in `site/assets/img/`. Payment marks are served from `site/assets/payments/`. Card payments use a generic card symbol because no issuing network was specified.

- [Easypaisa Digital Bank logo, credited to Easypaisa](https://commons.wikimedia.org/wiki/File:Easypaisa_Digital_Bank_logo.png)
- [NayaPay header artwork](https://www.nayapay.com/images/rebrand/Layer_1.svg)
- [SadaPay header artwork](https://cdn.prod.website-files.com/64fb2014abe05eccc8b38932/65145ff65fa97ff938c3c46f_Full.webp)

## Cloudflare Pages

Commit the project with the prepared `site/` directory. Select the repository in Cloudflare Pages. Use the project root as the root directory, choose no framework preset, leave the build command empty and set the build output directory to `site`. For a direct upload, upload the contents of `site/` only. After changing content or prepared images, redeploy that directory.

## Supplied images and decisions

The portfolio displays eight dupattas, two suit photographs and six bags or paintings. The plain gold-on-blush piece appears only in the personalization section. Seven supplied screenshot images were decoded to PNG under the requested filenames, with crops adjusted to their actual image boundaries. JPEG originals retain the supplied image data.

The uploads contain the reverse of the kite tote in place of the cartoon denim tote. Four records are held: the reverse view, the absent cartoon tote, the absent candle painting and the absent sharara set. Add the missing cartoon tote under `1796094577599_image.png`, check its crop, set its flag to `gallery` and re-run. Confirm Savera’s authorship before showing the sharara. The hero source is 960 × 1280, so the sharing image uses 960 pixels at native resolution.
