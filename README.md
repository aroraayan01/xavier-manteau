# Xavier Manteau — leather house, Melbourne

Static storefront for **xaviermanteau.com**. Plain HTML, CSS and vanilla JS. No build
step, no dependencies, no server-side code. Deploys by copying files.

Rebuilt November 2026 from an Indian handicrafts shop into a luxury
leather house (set in Paris at first, moved to Melbourne and AUD on 2026-11-28), and renamed from Xomexo to **Xavier Manteau** on 2026-11-28. The
domain is `xaviermanteau.com` (since 2026-12-02; xomexo.com now belongs to the Xomexo store) and the mailbox is `hello@xaviermanteau.com`. brand changed, the infrastructure did not. The old pages are gone; `.htaccess` 301s the retired URLs.

## Pages

| File | What it is |
|---|---|
| `index.html` | Full-bleed hero, statement, category tiles, two edited product rows, savoir-faire and personalisation spreads, a full-bleed band, services, correspondence sign-up |
| `collections.html` | All twelve pieces, with a category rail |
| `product.html` | Product detail, driven by `?id=` (e.g. `product.html?id=corbet`) |
| `maison.html` | History, the ateliers, the hides |
| `services.html` | Appointments, repairs, special order, delivery and returns, contact |
| `404.html` | Not found |

Retired, with 301s in `.htaccess`: `shop.html` → `collections.html`,
`about.html` → `maison.html`, `contact.html` → `services.html`.

## What works

- **Bag** — add, increase, decrease, remove, subtotal, slide-out drawer,
  persisted in `localStorage` (`manteau.bag.v1`). Lines whose product no longer
  exists are dropped on load, so a catalogue change cannot corrupt a saved bag.
- **Category rail** — filters the collection, writes `?c=bags` to the URL, and
  restores from that URL on load.
- **Product pages** — one data file feeds the grid, the detail page and the bag.
  Each page emits Product JSON-LD in AUD.
- **Responsive** — nav collapses to a burger below 960px.
- **Accessibility** — focus rings, `aria-current`, `aria-pressed` on the rail,
  alt text, `prefers-reduced-motion` respected.

Checkout, search and the two forms are front-end only. They acknowledge and send
nothing.

## The design rules this site follows

Modelled on Valextra, Moynat, Connolly and Smythson. The conventions are
deliberate, so please do not "improve" them back:

- **No conversion furniture.** No sale badges, star ratings, review counts,
  discount strikethroughs, stock-urgency lines, trust-badge strips, or a
  newsletter that offers a percentage off. These are the clearest mass-market
  tells there are.
- **One-word calls to action.** Discover, Explore, View all, Sign up, Enquire.
- **Prices plain**, Australian dollars, comma thousands separator, no decimals
  and no "from": `$4,650`.
- **Heritage as a dated fact**, not an adjective: "Since 1987".
- **Service in the navigation**, not buried in the footer: appointments,
  repairs, special order, personalisation.
- **Locale stated** in the top bar and footer, as a currency line.
- Shipping terms are plain sentences. Nothing counts down.

## Motion and film

The homepage runs as a campaign: an opening curtain, a full-bleed film hero, a
word-by-word statement, a clip-revealed lookbook with parallax, a pinned
horizontal collection, a pinned three-step product story whose image changes
with each step, and a film band that opens from inset to full-bleed. Every other
page gets smooth scrolling, parallax and reveals.

- **Libraries** — GSAP 3.13, ScrollTrigger and Lenis, vendored under
  `assets/js/vendor/`. No CDN at runtime. GSAP 3.13 is free for all use,
  including commercial.
- **Engine** — `assets/js/motion.js` and `assets/css/motion.css`, kept apart
  from the base so the motion layer can be removed in one go.
- **Load order** — `products.js`, `main.js`, the three vendor files, then
  `motion.js`. main.js renders the product cards first; motion.js measures
  them afterwards.
- **The pin goes first.** ScrollTrigger measures triggers in creation order,
  and the horizontal pin adds roughly the track's width in scroll spacing.
  Any trigger created before it fires that many pixels early. It is created
  before everything else on purpose; do not move it.
- **Fails safe.** Each page's `<head>` adds `html.has-motion` before first paint
  and removes it after four seconds unless motion.js confirms, so a failed
  vendor download cannot leave content clipped and invisible.
- **Reduced motion** — with `prefers-reduced-motion` set, none of it runs, films
  do not autoplay, and the page is static and complete.
- **Films** play only while on screen and pause when scrolled past. Below-fold
  films do not download until reached. The hero has a pause control (WCAG
  2.2.2). On phones the pins stand down: the collection becomes a swipe strip and
  the story stacks.
- **Curtain** — homepage only, once per browser session.

Films live in `assets/video/` with a poster frame each. They are Pexels stock,
trimmed, colour-graded to one warm desaturated look so they read as a single
campaign, stripped of audio and encoded for the web (hero 1.4 MB, stitch 2.4 MB,
model 1.8 MB). To regrade or re-encode, the ffmpeg recipe is in the commit that
added them. A sewing-machine clip was deliberately rejected: the copy says
every seam is stitched by hand.

## Where to edit things

- **The collection** — `assets/js/products.js`. One array. Prices are plain
  integers in Australian dollars; `money()` in `assets/js/main.js` formats them.
- **Colour, type, spacing** — the `:root` block at the top of
  `assets/css/style.css`. Near-black on white and bone, Cormorant Garamond for
  display, Jost for everything else. There is no accent colour, on purpose.
- **Copy** — in the HTML. Header, footer and bag drawer are duplicated across
  the six pages, so a nav change means editing each file.
- **Photographs** — `assets/img/lx/`. Keep the filenames when replacing.

## Photography

Stock images from Unsplash, downloaded into the repo so the site has no external
image dependency. The Unsplash License permits commercial use without
attribution.

They are stand-ins. They show similar goods, not your stock, and the same images
appear on other sites. For a house positioned at these prices, the photography
is the product — replace it before you promote anything.

Note: Unsplash now puts its website behind a browser challenge. The CDN at
`images.unsplash.com/photo-<id>` is still open, so to add images, find the photo
page, take the CDN path from its og:image tag, and fetch that directly.

## Deploying

Served from `/home/grapme/public_html/xaviermanteau.com` on the cPanel box, which is a
git checkout of this repo:

```bash
su - grapme -c 'cd ~/public_html/xaviermanteau.com && git pull'
```

Do not pull as root; suexec will not serve root-owned files.

## Before this trades

**Everything below is invented placeholder copy. It is a factual claim about a
real registered company and must be replaced or removed before the site takes an
order.**

- **The heritage is fiction.** "Xavier Manteau, Melbourne" (a person's name as a house name reads as a real founder called Xavier Manteau), "Since 1987",
  the 1987 repair-bench origin story, the 1993 first billfold, the Flinders Lane
  salon (the street is real, the address is not), the Florence atelier on Via dei Serragli, the telephone
  number (+61 3 7010 4412 is in the range ACMA reserves for fiction, so it rings nowhere), "eleven people", "four tanneries", "thirty-nine years", the
  Northamptonshire currier. The company behind this domain is registered in New
  Delhi. This framing was chosen deliberately, with the fabrication flagged at
  the time, but none of it can stay in a live shop.
- Product names, prices, dimensions, materials and atelier attributions are all
  invented. The AUD prices are the old euro prices times about 1.75, rounded.
  The payment answer says prices include GST, which is only true once the
  business is registered for GST in Australia.
- Replace the stock photography and film with your own. The campaign models
  are Unsplash stock and the films Pexels stock; both licences permit commercial
  use, but neither shows your goods, and the campaign captions name products
  the models are not actually carrying.
- Wire the appointment and correspondence forms to a real endpoint.
- Add the Privacy, Terms, Returns and Cookie pages the footer links.
- Connect a payment provider, or keep checkout closed and take orders by
  telephone as the drawer currently says.

The mailbox should be `hello@xaviermanteau.com` (create it in cPanel), with `trade@` and `makers@` forwarding
into it. SPF, DKIM and DMARC are published.
