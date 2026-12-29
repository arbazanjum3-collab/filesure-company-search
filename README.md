# FileSure company search

Search 600 company records by current name, former name or company identification number (CIN). The directory runs entirely in the browser with HTML, CSS and JavaScript.

## Run locally

Download the repository, extract it and open [filesure/index.html](filesure/index.html) in a browser. Keep the folder intact. No package installation or build step is required.

## Features

- Typo-tolerant search with explanations for former names and possible CIN matches
- State and status filters, sorting and pagination
- Desktop previews, mobile layouts and detailed company profiles
- Bookmarks and theme preferences stored in the browser
- Offline use with bundled assets and service worker caching on HTTPS

## Deploy on Vercel

Import the repository and select `filesure` as the root directory. Serve it as a static site with no build command. The complete dataset is bundled in `companies.js` and publicly downloadable.

## Documentation

[Architecture report (PDF)](output/pdf/FileSure-Architecture.pdf) · [Technical overview](FINAL-ARCHITECTURE.md)

The [font license](filesure/LICENSE) applies to the bundled Geist font.
