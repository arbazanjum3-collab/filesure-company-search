# FileSure company directory

**Final architecture · Implemented version**

FileSure is a static, single-page directory. The browser loads all 600 records once, searches them in memory and renders one results page at a time. The same 16 files run from a local folder or a static web host. There is no build step, application server, database, account system or search API.

## 1. System overview

```text
Preparation                Distribution               Browser

companies.csv ──convert──► companies.js ─┐
                                         │
HTML, CSS, JS, SVG and local font ────────┴─► filesure/
                                                │
                                  local disk or HTTPS
                                                │
                                                ▼
                                           index.html
                                                │
                         ┌──────────────────────┼─────────────────────┐
                         ▼                      ▼                     ▼
                    search.js                app.js               preview.js
                  normalize names       filter, sort, page      preview, profile
                  score matches         render results          theme, bookmarks
                         └──────────────────────┴─────────────────────┘
                                                │
                                    Browser-managed storage
                                    ├─ localStorage • preferences
                                    └─ Cache Storage • HTTPS assets
```

The CSV is the input used to prepare the directory. The deployed page reads only the bundled JavaScript records. Updating the CSV alone leaves the live directory unchanged.

## 2. Files and responsibilities

| File inside `filesure/` | Responsibility |
| --- | --- |
| `index.html` | Header, search form, popular searches, directory, preview area, profile container and dialogs. Applies the saved theme before rendering. |
| `companies.js` | The complete company dataset as a JavaScript array. |
| `search.js` | Normalization, in-memory name index, edit distance, match scores and match reasons. |
| `app.js` | Startup, search events, filters, sorting, pagination state, rows, sticky toolbar, clipboard support, feedback and service worker registration. |
| `preview.js` | Preview, full profiles, hash navigation, page controls, bookmarks, theme switching and popular search actions. |
| `style.css` and `theme.css` | Base layout and controls, followed by FileSure styling, responsive overrides, dark mode and motion. |
| `mark.svg`, `city.svg`, `inspect.svg`, `no-results.svg` | Brand mark, skyline, default preview illustration and empty results artwork. |
| `empty-search.svg` and `long-search.svg` | Blank and oversized query illustrations. |
| `geist-latin-wght-normal.woff2` and `LICENSE` | Bundled Geist font and license. |
| `offline.js` | Versioned service worker cache for the page, records and runtime assets on HTTPS. |

The HTML loads the deferred scripts in order — `companies.js` → `search.js` → `preview.js` → `app.js`. They share browser scope. The final script builds the index, creates the filter controls, binds preview interactions, renders the directory and checks the URL for a company profile.

## 3. Data model and identity

The bundled snapshot contains **600 unique CINs, 424 distinct current names, 90 records with a former name, 10 states and 4 statuses**. Shared names make the company identification number (CIN) the key for links, bookmarks and comparisons.

| Source field | Use |
| --- | --- |
| `company_number` | Unique CIN, search, copy action, profile route and saved records |
| `name` | Current company name, display, search and same-name comparisons |
| `old_name` | Optional former name, search, match explanation and name history |
| `state` | Location and filter |
| `incorporated` | ISO date, display, sorting and elapsed time |
| `status` | Active, Strike Off, Amalgamated or Under Liquidation |
| `paid_up_capital_inr` | Full profile amount formatted in Indian rupees |

The profile extracts industry code, state code, incorporation year, type code and registration number from the CIN. The current dataset uses only PTC and PLC. The code treats PTC as private limited and all other codes as public limited, so additional types need an explicit mapping before import. Age is calculated from the incorporation date and the device clock. Same-name links come from comparing current names across the dataset.

## 4. Search and results

1. **Read input.** Typing waits 130 ms after the last keystroke. Enter or Search runs immediately and scrolls to the directory. Clearing input restores all companies subject to active filters. Submitting blank input displays an illustrated prompt.
2. **Normalize.** Lowercase names, replace non-alphanumeric separators with spaces, and expand Pvt and Ltd. CIN matching removes spaces and uses uppercase. Queries containing digits follow the CIN path, so a name containing digits cannot currently be searched in full by name.
3. **Find candidates.** Compare exact, prefix, substring and word matches against current and former names. An equivalent former-name match receives a small ranking penalty. CIN searches support full and partial identifiers.
4. **Handle spelling mistakes.** Optimal string alignment distance counts insertions, deletions, substitutions and adjacent swaps. Name tokens shorter than four characters allow no edits, four to seven allow one, and eight or more allow two. A near-full CIN with a digit can match within one edit. These suggestions are labeled “Possible number match” and suppressed when an exact CIN exists.
5. **Filter and order.** State and Status combine with AND. Each menu counts matches under the other active filter. The default order prioritizes relevance, then name A–Z, then CIN. Explicit alternatives are name Z–A, newest first and oldest first.
6. **Render one page.** Show 5 records by default, with 10, 20 and 50 available. Rows include the name, CIN, state, incorporation date and status. Matching former names and uncertain matches receive explanatory labels. Clear all appears only with active filters.

Popular searches are five preset examples. Choosing one fills the field, clears both filters and runs the same search. The site does not measure search popularity.

| Condition | User feedback and recovery |
| --- | --- |
| Initial load or cleared field | Browse the directory or use either filter. |
| Empty or whitespace-only submission | Start typing returns focus to the field. |
| No usable letters or numbers | Enter a name or company number. |
| More than 256 characters after trimming | Edit search selects the original text for revision. |
| No match in the dataset | Illustrated message suggests a shorter name, former name or checking the CIN. Clear search resets the input. |
| Filters exclude every candidate | Show the number of matches outside the filters and offer to remove the filters. |
| Missing or empty company data | Show a data availability message and Retry. |

## 5. Navigation and screen layout

| View | Behavior |
| --- | --- |
| Directory | The FileSure logo links to the external homepage. Search tips and saved companies open dialogs. The search bar stays visible while scrolling. |
| Preview | Starts with a centered illustration and hover prompt. Pointer movement over a row triggers a 130 ms delay. Keyboard focus shows the record immediately. Overview and Name history tabs, bookmark, copy, close and full profile actions are available. Refreshing results resets the preview. |
| Full profile | Selecting the company name or profile button opens `#company/<CIN>`. The page shows registration details, former name when available, age, paid-up capital, CIN components and other companies with the same name. Back to results restores the retained directory, scroll position and focus. |

| Viewport | Layout |
| --- | --- |
| 971 px and wider | Results and sticky preview side by side. The pinned search bar places theme and tips on the left, State and Status on the right. |
| 761–970 px | Full-width list with the expanded pinned toolbar. Selecting a name opens the profile directly. |
| 760 px and narrower | Compact company cards, search-only pinned bar and filters above the list. No hover interaction is required. |

The interface uses Geist, purple accents, pale lavender surfaces and dark navy text. Dark mode uses deep violet surfaces and light text. The skyline, birds, cars, rising moon, illustration and result transitions use local assets and browser animation. Motion preferences control animation and smooth scrolling. Keyboard users can navigate the filter menus and use Ctrl/Cmd+K to focus search.

## 6. State and offline behavior

| Location | Contents | Lifetime |
| --- | --- | --- |
| Browser memory and form controls | Index, query, filters, sort, page, preview and return position | Current document |
| URL fragment | Selected company CIN | Survives reload and supports direct profile links |
| `localStorage` | `filesureTheme` and `savedCINs` | Same browser and origin when storage is available |
| Cache Storage | Versioned page, JavaScript, dataset, styles, font and artwork | HTTPS after successful service worker installation, subject to browser eviction |

The directory works directly from `index.html` with the folder intact. On HTTPS, the first visit needs connectivity. The service worker then serves listed assets from cache first and falls back to the network on a miss. The external FileSure homepage requires connectivity. Preferences do not sync between devices.

## 7. Deployment and maintenance

Use **`filesure/` as the Vercel project root**. Serve its existing files as static content with `index.html` at the root. No package installation, build command, environment variables or server routes are needed. Hash-based profiles require no rewrite rule. Keep this document and the source CSV outside the public folder.

**Publication boundary.** Anyone who can access the deployed site can download all records in `companies.js`, including paid-up capital. Removing the export button only changes the interface. Searches and bookmarks are processed locally.

For a data refresh, regenerate `companies.js` from the revised CSV using the same seven fields. The folder does not include a CSV importer. Check unique CINs, supported type codes, valid dates, status values and missing former names. Increment the cache name in `offline.js` when publishing changed assets or records. Add any new runtime files to its cache list. The current worker does not delete older cache versions.

Before publishing, test a former name, a typo, an exact CIN, conflicting filters, a direct profile link, keyboard preview, narrow screens and an offline reload after caching. The current design scans records in memory on each search. Reassess that approach if directory size, update frequency or access restrictions change.
