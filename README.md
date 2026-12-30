# reading wrapped 2026

Turn the books you finished in 2026 into an illustrated shelf, save it as an Instagram Story or an A4 poster and find your next read.

**[make your shelf](https://reading-wrapped-2026.costille00.chatgpt.site/)**

No account or sign-in required. The site works on phones and computers.

## get started

| If you want to… | Start here |
| --- | --- |
| Import from Goodreads | Paste a profile, shelf, 2026 Year in Books or 2026 Reading Challenge link and select **unwrap my shelf**. |
| Build your own list | Select **no goodreads, no problem**. Enter the title and author of each book. Your name, star ratings and page counts are optional. |
| See an example | Select **try a sample shelf** to explore ten illustrated books. |

Manual entry suggests authors for recognized titles. You can enter any book, including one outside the catalog. Once your shelf is open, **add another book** lets you keep going. Choose **edit my shelf → add or edit books** to correct or remove entries.

**Save your Story before refreshing or starting over.** Your manual list lives in the current tab.

While Goodreads loads, a progress bar tracks the artwork. You can cancel and return to your link. Once the shelf appears, late cover downloads won’t rearrange it.

## explore and share

- Scroll sideways to see the full shelf. Tap a spine to see its cover, your rating and a short description when available.
- Select **reorder books** to drag books into position or use the left and right arrow keys on a focused spine. Select **done** to return to browsing.
- Open **edit my shelf** to change your display name, favorites or ratings. You can also replace an illustration with a tightly cropped photo of the spine.
- Select **save instagram story** for a single 1080 × 1920 PNG. The preview starts with the first 12 books.
- Choose **printable poster** for an A4 PNG at 2480 × 3508 pixels and 300 dpi. The poster starts with the title and shelf. **show stats** is optional in both formats.
- Pick a paper color in the preview. The choices are original, strawberry milk, butter, blue hour and midnight. Changing paper leaves the book colors intact.
- Use **choose books** to search and select up to 16 books. They appear in shelf order on one row. Your annual statistics stay the same.
- Choose **save png** or press and hold the preview on your phone to save it.

The spines are original canvas illustrations. Some titles have custom lettering and artwork. Other books combine twelve spine designs with four lettering layouts and use colors sampled from available covers or a pastel palette. Where the imprint is known, the illustration may include its name or mark. The [Penguin Books](https://www.penguin.co.uk/) symbol comes from the publisher’s site. Publisher marks belong to their respective owners.

## how Goodreads imports work

A Reading Challenge is optional. The importer looks up your 2026 Year in Books, follows public **show more books** pages and compares the available titles with the reported total. When the annual page asks for sign-in, is unavailable or has gaps, the importer can also check the public Read shelf and supported challenge pages. If Goodreads requests a login or blocks automatic requests, the site explains what happened. It only labels a profile private when Goodreads explicitly says so.

| What you see | What it means |
| --- | --- |
| A public profile fails to load | Goodreads may require sign-in or block an automated request. Check whether your annual book list opens in a private browser window while signed out. |
| The number of books is higher than the number of spines | Goodreads can report a total while sharing only some titles. The shelf uses those titles and displays a note with both counts. |
| Your challenge shows a higher total | Paste the **2026 Reading Challenge link** directly. When it reports more books than the annual summary, the app uses the challenge count and leaves out incomplete page and rating totals. |
| A book is missing | Check that it is marked **read** with a finish date in 2026. The date you added the book to Goodreads does not count. |

If automatic import fails, the app may offer to read a copied Year in Books page. On desktop, expand the list, select the entire page, copy it and paste it into the import box. You can also import a [Goodreads library CSV](https://www.goodreads.com/review/import) through **how it works**.

## your numbers

The shelf, book picker and Story show each title once. Matching uses a Goodreads edition ID or the normalized title and author, including common edition labels. Different volumes and authors stay separate. Translations with different titles and IDs may still appear separately. Goodreads totals include rereads when Goodreads counts them. CSV and manual totals use unique entries.

The annual summary supplies page totals and average ratings when available. For manual lists and CSV imports, the app averages rated books only. A **+** after a page count marks a subtotal for books with known lengths.

The highest-rated visible book with at least four stars is the initial favorite. The most frequently read author is selected when there is a clear leader. Ties fall back to the favorite book’s author. You can change either choice.

## what to read in 2027

The app selects up to three recommendations from **5,871 books** with direct Goodreads edition links. Select a cover or title to open its book page. If a cover is unavailable, a typeset cover stands in for it. Choose **i know this one** to replace just that recommendation.

- Four- and five-star reads guide matching. Low ratings can reduce a match. Books rated one to three stars never serve as positive examples.
- Without strong ratings, the app can use a selected favorite or unrated finished books. A shelf with too little information may have fewer than three suggestions.
- The browser compares themes from titles, authors, genres, shelf tags and descriptions. It gives more weight to distinctive themes and repeated interests, then favors different authors and reasons across the three picks.
- The app excludes books on the supplied list and checks **Want to Read** when Goodreads returns the complete public shelf. It recognizes some translated titles. Different editions and translations can still slip through.
- A library CSV can contribute earlier reads and exclusions while keeping the illustrated shelf focused on 2026.

The scores rank matches and do not predict a probability of liking a book. See [catalog sources and licensing](SOURCES.md).

## privacy

The app has no reader database and never asks for your Goodreads password. It sends profile IDs and public challenge identifiers in POST bodies. Personal results use `Cache-Control: no-store`. Goodreads receives the identifiers needed to retrieve public pages.

CSV files, pasted page contents, uploaded spine photos and manually typed lists stay in your browser. The app can request edition details and images using public book IDs. These requests omit your personal ratings. The server caches public edition metadata in memory. Your browser may reuse cover downloads for a day.

If you self-host, keep request bodies, outbound reader URLs, personal exports and test profiles out of logs and source control.

## run locally

Use Node.js 20.3 or newer. No package installation or API key is required.

```sh
npm start
```

Open [localhost on port 4326](http://127.0.0.1:4326/). The server binds to loopback by default. Set `HOST` or `PORT` to override the defaults.

### test and build

```sh
npm test
node build-worker.mjs
node check-worker.mjs
```

The Worker bundle at `dist/server/index.js` serves both the site and its API. Deploy it to a Worker runtime with outbound access to Goodreads. A static file host can’t run the importer.

Fonts and their licenses are in [public/fonts](public/fonts). This project is independent of Goodreads.
