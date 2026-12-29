# Reading Wrapped 2026

An illustrated year in books for Goodreads readers. Run locally with Node.js 20 or newer. No package install, account or API key is needed.

```sh
npm start
# http://127.0.0.1:4326
npm test
```

Paste a Goodreads profile, shelf or 2026 Year in Books link, or try the sample shelf. The server requests the public 2026 annual summary using only the numeric reader ID. It checks the number of parsed books against the reported total. Availability depends on Goodreads returning a complete public page and its current HTML structure. A private, unavailable or incomplete summary can be replaced with a Goodreads library CSV via **How it works**.

The year uses Goodreads' reported page total and average when available. CSV mode uses books marked read with a 2026 Date Read. Unrated books do not affect its average. Missing page counts produce a subtotal. The favorite book starts as the first top-rated book we can see, and the most frequent author wins if unique. Ties fall back to the suggested book’s author. Both are editable. The annual summary can show fewer ratings than a full export.

Spines are original canvas illustrations. Selected titles have dedicated jacket artwork and lettering. For other titles the site samples colors from available Goodreads front covers, with pastels as a fallback. **Edit my shelf** lets a reader substitute a real, tightly cropped spine photo for a book in the current tab. There is no automatic external spine-photo library. Story export produces 1080 × 1920 PNGs in the browser, with up to 36 books per image.

## Discoveries

A small hand-curated catalog matches themes from titles, authors and available shelf tags. Ratings and the chosen favorite affect scores. If there is too little evidence to match a book, the list can be empty. The recommendations are limited to this catalog. The site cannot infer every book someone already knows.

The public link excludes the annual list only. To filter a private Want to Read shelf, copy its pages from Goodreads into **Exclude my Want to Read shelf**, or load a library CSV. All titles in the supplied text are checked locally. Title matching folds accents and punctuation and recognizes a few translated titles. Other translations and editions may slip through. Use **I know this one** to swap a book.

## Data and deployment

The server binds to loopback by default. A public deployment would require a Node host, outbound access to Goodreads, and appropriate access limits. Static GitHub Pages alone cannot run the profile importer. No database or third-party analytics. The server fetches only Goodreads annual pages and matching Goodreads cover assets. File uploads and pasted shelf lists stay in the browser. Server operators should avoid logging profile IDs. The app never requests a Goodreads password.

Self-hosted Fontsource fonts and their licenses live in public/fonts. All demo data is illustrative. This project is independent of Goodreads.
