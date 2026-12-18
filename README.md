# Mad Square

Madison Square Park, sold piece by piece by the people in it.

Mad Square is a speculation by Cara Kwon. It turns a real public park into an online marketplace: every bench, tree, pigeon and patch of grass gets a price and a seller, and the sellers are the crowds who already treat each corner as their own. Nothing is actually for sale. The project isn't affiliated with Madison Square Park, its conservancy or the City of New York.

## What's on the site

| Page | File | What it does |
| --- | --- | --- |
| Home | `index.html` | Logo intro on the first visit, a season switch that repaints the page, the in-season shelf and the six corner shops |
| Shop | `shop.html` | Every listing, filtered by corner and by season |
| Listing | `product.html?id=grass` | One listing, its sizes, add to bag, and a link to hear where it's from |
| Corner shop | `corner.html?c=dog` | One crowd's storefront |
| Bag | `bag.html` | The bag and a checkout that asks for a compliment instead of a card |
| Sound map | `sound-map.html` | Walk a figure through the park; each recording gets louder as you get close |
| On screen | `on-screen.html` | Spots where films and TV shows shot scenes, linked to the sound map |
| Shade Sudoku | `sudoku.html` | Sudoku with the park's colors instead of numbers |
| About and help | `about.html`, `shipping.html`, `returns.html`, `faq.html`, `terms.html` | The project, and the shop's policies in the brand voice |
| Full terms of sale | `fine-print.html` | The full speculative design brief, set as fine print. Linked only from the last line of `terms.html` |

## Changing things

Almost everything the site says or sells lives in one file: `assets/js/data.js`.

- **Listings:** each entry has a title, price, photo (from `assets/img/products/`) or a type tile, a corner and the seasons it's sold in (`"all"` or a list like `["spring", "summer"]`).
- **Recordings:** `sounds` lists the 17 recordings in `assets/sounds/` with an `x` and `y` on the park map (300 wide by 400 tall; Fifth Avenue on the left, 26th Street at the top). Move a recording by changing its numbers to the spot where it was recorded.
- **Seasons:** headlines, the sound note, and `mix`, which turns a corner up or down in that season (for example, a quieter playground in winter).
- **Films:** each pin has a title, year, a short scene note written in our own words, and its spot on the map.

Colors, type and motion live in `assets/css/site.css`. The logo files are in `assets/brand/`.

After changing a file in `assets/css` or `assets/js`, change the `?v=` number at the end of its links in the pages (any new value works, like today's date). Browsers keep their copy of these files for up to 10 minutes; a new number makes them fetch the new one right away.

## Running it

It's a plain website with no build step. Open `index.html`, or serve the folder (for example `python3 -m http.server`) so the recordings load. GitHub Pages can publish it straight from the main branch.

## The 2024 version

The original hub, marketplace, Shade Sudoku and sound map are kept, with their history, in `archive/`.
