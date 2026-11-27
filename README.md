# Xomexo — maison de maroquinerie

Static storefront for **xomexo.com**. Plain HTML, CSS and vanilla JS. No build
step, no dependencies, no server-side code. Deploys by copying files.

Rebuilt November 2026 from an Indian handicrafts shop into a European luxury
leather house. The old pages are gone; `.htaccess` 301s the retired URLs.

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
  persisted in `localStorage` (`xomexo.bag.v1`). Lines whose product no longer
  exists are dropped on load, so a catalogue change cannot corrupt a saved bag.
- **Category rail** — filters the collection, writes `?c=bags` to the URL, and
  restores from that URL on load.
- **Product pages** — one data file feeds the grid, the detail page and the bag.
  Each page emits Product JSON-LD in EUR.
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
- **Prices plain**, euro sign first, European thousands separator, no decimals
  and no "from": `€2.650`.
- **Heritage as a dated fact**, not an adjective: "Depuis 1987".
- **Service in the navigation**, not buried in the footer: appointments,
  repairs, special order, personalisation.
- **Locale stated** in the top bar and footer, as a currency line.
- Shipping terms are plain sentences. Nothing counts down.

## Where to edit things

- **The collection** — `assets/js/products.js`. One array. Prices are plain
  integers in euros; `money()` in `assets/js/main.js` formats them.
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

Served from `/home/grapme/public_html/xomexo.com` on the cPanel box, which is a
git checkout of this repo:

```bash
su - grapme -c 'cd ~/public_html/xomexo.com && git pull'
```

Do not pull as root; suexec will not serve root-owned files.

## Before this trades

**Everything below is invented placeholder copy. It is a factual claim about a
real registered company and must be replaced or removed before the site takes an
order.**

- **The European heritage is fiction.** "Maison Xomexo, Paris", "Depuis 1987",
  the 1987 repair-bench origin story, the 1993 first billfold, the rue de
  Sévigné salon, the Florence atelier on Via dei Serragli, the Paris telephone
  number, "eleven people", "four tanneries", "thirty-nine years", the
  Northamptonshire currier. The company behind this domain is registered in New
  Delhi. This framing was chosen deliberately, with the fabrication flagged at
  the time, but none of it can stay in a live shop.
- Product names, prices, dimensions, materials and atelier attributions are all
  invented.
- Replace the stock photography with your own.
- Wire the appointment and correspondence forms to a real endpoint.
- Add the Privacy, Terms, Right of withdrawal and Cookie pages the footer links.
- Connect a payment provider, or keep checkout closed and take orders by
  telephone as the drawer currently says.

The mailbox is real: `hello@xomexo.com`, with `trade@` and `makers@` forwarding
into it. SPF, DKIM and DMARC are published.
