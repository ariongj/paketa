# Packaging shop concept: online store + CMS + 3D bag studio

A ready-to-sell concept for a print and packaging company: a storefront, a CMS and a 3D studio where shoppers design
their own paper bag. It carries no real company's name, photos or data. The working name is **Karton** (the everyday
word for cardboard); it changes in one place.

- **Storefront**: homepage built from CMS sections, a catalogue of 46 print products in 6 categories, a configurator on
  every product (options, quantity prices, live total, artwork upload), cart and business checkout (company, NUI, PO
  number, prices excl. VAT with 18 % VAT added), order confirmation, a request-a-quote flow, industries, technology,
  examples, blog, pages, search and saved items.
- **Size to scale**: every product with a size shows it drawn next to an A4 sheet or a bank card, with the other sizes as
  outlines (`src/site/components/product/SizeScale.tsx`).
- **Settings to click** (homepage, industries): five rendered scenes, a café counter, a shelf, a bathroom, a laundry and a
  desk. Each pack in the picture opens its product and price.
- **How it is made** (technology page): eight printing and finishing processes as small moving drawings, and a slider that
  shows which process suits a quantity.
- **Studio 3D** (`/studio-3d`): the shopper picks paper, size, colour, finish and handles, puts logo, text and QR codes on
  both sides, sees gold and silver foil catch the light, and orders the bag at the catalogue's own quantity prices. The
  order in the CMS carries a picture of the bag and a note for prepress. 14 examples to start from, undo and redo.
- **From sheet to bag** (homepage, under the hero): as the visitor scrolls, a flat printed sheet is cut, folded, glued and
  gets its handles, then the bag comes apart with a label on every part. It is the studio's own 3D model, so what it shows
  can be ordered. The studio has the same view of the shopper's own design under **Pjesët** (Parts).
- **CMS** (`/admin`): orders with a prepress and proof workflow, invoices, draft orders, complaints, products with
  quantity prices, collections, inventory, purchasing, customers, quotes, appointments, discounts, offers, homepage
  builder with live preview, pages, blog, menus, media, markets, analytics, roles and settings.
- **Albanian (default) and English** everywhere, on the site and in the CMS.

Everything runs in the browser. Data is stored in `localStorage` and open tabs stay in sync, so an order placed in the
store appears in the CMS at once. Each visitor has their own copy.

## Make it a customer's shop

**In the CMS, for a meeting (two minutes).** Log in, open **Online Store → Tema** and set the shop name, the logo (PNG, SVG
or JPG; a white background is removed) and the brand colour, then save. The storefront, page titles, invoices and the
example bag in the 3D studio follow. Phone, e-mail, address and bank details are under **Konfigurimet**. This changes your
own browser only.

**In the code, for a link you send out.** Edit `src/brand.ts`: name, legal name, colour, domain, e-mail, phone, address,
order prefix and the logo mark. Everything else reads from it, including the login e-mail (`admin@<domain>`), staff
addresses and texts. Replace `public/favicon.svg`, the title and description in `index.html`, and give `STORAGE_PREFIX`
its own value when several versions are hosted on one address.

The texts of the homepage story are in `src/site/components/studio/model.ts` (`mk0` to `mk6`), its movements and camera in
`poseAt` and `SHOTS` in `src/studio/making.js`.

`node tools/images/studio-bags.mjs` takes new pictures of the studio's bags. The examples in it carry no shop name.

## Run it

Node.js 20.19 or newer.

```bash
npm install
```

```bash
npm run dev
```

The store is at http://localhost:3370 and the CMS at http://localhost:3370/admin

CMS demo login, filled in on the login screen: `admin@karton.example` / `demo2026`

```bash
npm run build
```

The result in `dist/` is a static site. On Vercel (`vercel.json`) or Netlify (`public/_redirects`) it works as it is. Under a
sub-path, set `BASE_PATH`, for example `BASE_PATH=/paketa/concept/ npm run build`; on GitHub Pages the site's `404.html`
must forward deep links, see `.github/workflows/pages.yml` in the repository root.
Set `VITE_SITE_ORIGIN` (for example `https://shop.example`) as well, in `.env` or the build step, so that WhatsApp and other
apps show the picture when somebody shares the link.

## What is sample content

- Company data, bank account, prices, lead times, product texts, articles: examples, editable in the CMS.
- The examples page shows products from the catalogue, not jobs for real clients, and says so. A finished job is added in the
  CMS under **Shembuj & projekte** with its city and year; it then appears as a finished project.
- Orders, customers, staff, quotes and appointments: generated. Addresses end in `.example` or `@example.com`.
- Machines and capabilities on the technology page: described by type, without makes. Adjust to what the customer has.
- Product pictures: rendered for this concept (see below), so there are no photo rights to clear.
- Card payment, e-mails, integrations and the domain check are simulated. No card data is collected.

## Path to production

| Concept | Production |
| --- | --- |
| Data in the browser | Hosted database and API |
| Artwork name and preview | File storage, preflight, proof PDFs by e-mail |
| Demo login | Real accounts and roles |
| Simulated card payment | Bank payment gateway, fiscal invoices |
| Rendered in the browser | Server rendering for search engines |

## Studio 3D

Its own page, `studio.html` + `src/studio/studio.js` (three.js, plain JavaScript), so three.js is only downloaded by visitors
who use it. `src/site/pages/Studio3D.tsx` shows it in an iframe, listens for its `shop-studio` messages and maps the design
to a catalogue product in `src/site/components/studio/model.ts`. Papers, sizes, handles and finishes use the same ids as the
bag options in `src/data/catalog.ts`; change both together. `studio.html?embed=1&story=1` is the scroll story on the
homepage ("from sheet to bag", `src/studio/making.js`).

To stay smooth it measures once how fast the visitor's device draws. While the bag moves it uses as many pixels as that device
manages, as soon as it rests it draws the full picture, and off screen it does not draw at all.

## Product pictures

`tools/images` draws and renders the pictures (every product, a close-up of it, and five settings), so a customer's own range or colours can be added the same way:

```bash
node tools/images/art.mjs art
```

```bash
cd tools/images && ART=../../art python scenes.py . --out ../../renders
```

```bash
cd tools/images && ART=../../art python scenes.py p/ --close --out ../../renders
```

```bash
cd tools/images && ART=../../art python places.py . --out ../../renders
```

```bash
python tools/images/publish.py renders
```

`art.mjs` draws the printed designs (needs Playwright), `scenes.py` builds and lights the packs (needs `pip install bpy`, about
40 seconds per picture; `--close` moves the camera in for the second picture), `places.py` renders the five settings,
`publish.py` writes the WebP files, the media library and the positions of the clickable points in `src/data/places.ts` (needs
`pillow`). Pass a name
instead of `.` to render one picture, and `--preview` for a quick look.

## Tech

Vite, React 19, TypeScript, Tailwind CSS 4, React Router 7, Zustand, Motion, Recharts, Lucide, three.js, DM Sans and DM Mono
(self-hosted).

```
src/brand.ts     name, logo mark, colour, contact data
src/lib/         types, pricing, orders, formatting, search
src/i18n/        Albanian and English dictionaries
src/data/        sample catalogue, content and orders
src/store/       CMS data, cart and session, sync between tabs
src/site/        storefront
src/admin/       CMS
src/studio/      3D studio
```
