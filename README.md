# Reading Wrapped 2026

An illustrated year in books for Goodreads readers. Run locally with Node.js 20 or newer. No package install, account or API key is needed.

```sh
npm start
# http://127.0.0.1:4326
npm test
```

Paste a Goodreads profile, shelf or 2026 Year in Books link, or try the sample shelf. The server requests the public 2026 annual summary using only the numeric reader ID. It checks the number of parsed books against the reported total. Availability depends on Goodreads returning a complete public page and its current HTML structure. If the summary requires sign-in, the importer also checks the public Read shelf for 2026 finish dates and looks for a complete 2026 Reading Challenge linked from the profile. A Reading Challenge is optional. A public progress bar alone is insufficient. When the link fails, copy the full 2026 Year in Books page in a desktop browser and paste it into the import box. The app parses copied HTML locally and checks the book count. A Goodreads library CSV is also available via **how it works**. Goodreads may deny automated requests from a hosting service even for a public profile.

The year uses Goodreads' reported page total and average when available. CSV mode uses books marked read with a 2026 Date Read. Unrated books do not affect its average. Missing page counts produce a subtotal. The favorite book starts as the highest-rated visible book with at least four stars, and the most frequent author wins if unique. Ties fall back to the suggested book’s author. Both are editable. The annual summary can show fewer ratings than a full export.

Spines are original canvas illustrations. Selected titles have dedicated jacket artwork and lettering. For other titles the site samples colors from available Goodreads front covers, with pastels as a fallback. It sets the title and author separately and uses available edition metadata for the imprint. **Edit my shelf** lets a reader substitute a real, tightly cropped spine photo for a book in the current tab. There is no automatic external spine-photo library.
The website keeps the whole shelf on one horizontally scrollable row. Each reader gets one 1080 × 1920 Story PNG with the first 12 books by default. **choose story books** lets readers search their shelf and select up to 16 books in shelf order. Statistics and favorites cover the entire year. The name above the title uses the same hand-drawn lettering as the wordmark for Latin letters, including Turkish. Other characters use a system or bundled font.

Select any spine on the sample or results shelf to open its details on the same page. A reader’s own rating appears when available. The dialog uses public cover art, short editorial summaries and brief excerpts from edition descriptions. When a cover is unavailable, the book title appears on a colored binding. The original shelf stays in place when the dialog closes.

## Discoveries

A curated catalog of 460 books matches themes from titles, authors, shelf tags, public genres and publisher descriptions. Recommendations use four- and five-star reads and selected favorites. Books rated one to three stars are excluded as inspiration. Without a strong rating or selected favorite, recommendations draw on unrated finished books. If there is too little evidence to match a book, the list can be empty. The recommendations are limited to this catalog.

A library CSV contributes finished books from all years. Only 2026 entries appear on the shelf. Older reads can also be added via **edit my shelf** without replacing the yearly results. All matching happens in the browser. A rating-weighted topic profile rewards repeated interests, with diminishing returns. Similarity uses cosine similarity weighted by inverse topic frequency in the catalog. A second favorite can strengthen an independent theme. Low ratings can dampen matches. The last step favors different themes, sources and authors across the three picks. These heuristics have automated regression tests. Their scores are relative ranks, not measured probabilities of liking a book. The site cannot infer every book someone already knows.

The profile importer excludes the annual list and tries to read the public Want to Read shelf. It accepts the latter only when the number of entries matches the reported count. If Goodreads requires sign-in or returns an incomplete list, readers can paste titles via **edit my shelf** or import a library CSV. All titles in the supplied text are checked locally. Title matching folds accents and punctuation and recognizes a few translated titles. Other translations and editions may slip through. Use **I know this one** to swap a book.

## Data and deployment

The server binds to loopback by default. For a Worker deployment, run `node build-worker.mjs` and `node check-worker.mjs`. The generated `dist/server/index.js` serves the website and the same API as the local server. The importer needs outbound access to Goodreads. Static GitHub Pages alone cannot run it. No database or third-party analytics. The server fetches public Goodreads annual summaries, Want to Read shelves, edition pages and matching cover assets. The server caches only edition information in memory. The browser prepares nearby covers as spines appear and can reuse successful cover downloads for a day. File uploads and pasted shelf lists stay in the browser. Opening an imported book may request public metadata using its book ID. The lookup does not send the rating or CSV contents. The site sends numeric reader IDs in POST bodies and uses no-store responses. Goodreads receives the ID to retrieve public shelves. Server operators should avoid logging request bodies or outbound URLs. The app never requests a Goodreads password.

Self-hosted Fontsource fonts and their licenses live in public/fonts. The sample has ten books, including a 230-page edition of Der Steppenwolf. This project is independent of Goodreads.
