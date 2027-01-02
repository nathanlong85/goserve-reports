# Plan

## Goal
She downloads the orders CSV from GoServe, chooses it, clicks **Create Reports**, and gets
clear reports she can adjust, save, print and send as PDFs.

## Decisions
| Topic | Decision |
|---|---|
| Kind of app | Installable web app (PWA), React + TypeScript + Vite |
| Hosting | GitHub Pages from a public repo |
| Updates | A published GitHub release deploys the site; the app offers **Update now** |
| Saved reports | Files in a folder she picks (File System Access API, Chrome or Edge) |
| Other browsers | Reports work; saving is turned off with an explanation |
| PDF | Print layout plus the browser's **Save as PDF** |
| Data | Stays on the device |

## Her computers
**The Windows laptop is the one to design for.** It should be her main machine for reports, though
she prefers the Chromebook for now. It has not been tried yet.

The Chromebook is old and does not set the limit on features:

- Loading the CSV, reading reports and getting them out must work on it.
- A newer feature it cannot run may be worked around or left out on that browser only, with a plain
  explanation. A better experience on the laptop is welcome.

It was tried in phase 0 with release v0.0.1. It is a personal device, not a managed one.

- **Works:** installing, choosing a local folder, saving and reading back a file, carrying on
  after a restart, and working with Wi-Fi off.
- **Google Drive folders do not work.** The device no longer gets updates, and Drive shows as
  read-only and empty. Reports are saved to a local folder.
- **Its Chrome is frozen.** Check that the basics above still run after upgrading a library or
  adopting a newer browser feature.
- **It gets no more security fixes,** and it will hold names and notes. Replacing it is the owner's
  decision and does not block the app.

## Input
29 columns: Order ID, HUB Name, POD Name, Status, Date Placed, HERO Name, HERO Email,
HERO Phone, Recipient Name, Adults in Household, Children in Household, Notes About Recipient,
Pick Up At, Ready for Pickup At, Picked Up At, Delivered At, Did Pray, Did Invite to Church,
Decision to Follow Jesus, Delivery Testimony, Order Notes, Total Items Ordered,
Total Items Fulfilled, Item Name, Item Category, Item Source, Item Location,
Item Ordered Quantity, Item Fulfilled Quantity.

Dates are MM/DD/YYYY, some with a time. Files are several megabytes. Fields may contain line
breaks. Expect typos in dates and free text. This export has orders only, not stock on hand.

## Reports
1. **Board summary:** orders delivered, families (estimate), people (estimate, each family once),
   items given (fulfilled, delivered orders), active Heroes
2. **Ministry outcomes:** prayed, invited, decisions, with "not recorded"
3. **Trends:** month, quarter, year, and comparison with the period before
4. **What we gave:** items by category
5. **Hero involvement:** active, frequency, new
6. **Stories:** testimonies she can pick from
7. **Needs follow-up:** picked up but not delivered, cancelled
8. **Build your own:** choose fields and filters

All reports: date range (default field Date Placed, changeable), filters by value, include or
exclude fields, sort, "What this shows" and "How it is counted". Board-facing reports hide names,
contact details and notes unless she adds them. Stories warn that text may name people.

## Saving
- **Saved setup:** report type, fields, filters and a relative or fixed date range. No personal data.
- **Saved copy:** the numbers and rows as they were. May contain personal data, and says so.
- Each file has a format version so later releases can still open it.
- A saved copy opened without the CSV can be sorted, printed, exported and filtered on the rows
  and fields it holds. It cannot bring back fields that were left out, and the screen says so.
- The app remembers the folder in browser storage. Chrome may ask for permission again, so there
  is a **Reconnect folder** button.

## Workflows that need feature tests
| # | Workflow |
|---|---|
| 1 | First visit: short welcome, how to download the CSV, install the app |
| 2 | Choose a CSV and create reports |
| 3 | Choose the wrong or a damaged file and recover |
| 4 | Read the data check and understand each warning |
| 5 | Change the date range and filters, then reset |
| 6 | Add and remove fields |
| 7 | Pick a folder, save a setup, reopen it with a newer CSV |
| 8 | Save a copy and reopen it with no CSV |
| 9 | Folder permission refused, folder missing, unsupported browser |
| 10 | Rename and delete a saved report, with confirmation |
| 11 | Print and save as PDF |
| 12 | Use help, and find help from any screen |
| 13 | Work offline |
| 14 | Receive an update without losing anything |
| 15 | Complete the main path by keyboard only |
| 16 | Reconnect the folder after permission lapses |

Privacy is also tested: loading a file sends no network request.

Automated tests use a fake folder adapter that can also refuse, vanish or fail to write. They
cannot prove real Chromebook, Google Drive or print dialog behaviour, so those are checked by
hand on the Chromebook, the Windows laptop and Chrome on the Mac.

## Speed
A synthetic 8 MB file must load and show the first report within 10 seconds on her Windows laptop,
with a progress indicator. The Chromebook may be slower but must finish. Parse in a background worker.

## Checking real numbers
Before the first release, the owner compares key totals with a real export on his own machine.
The file and the figures stay out of the repo.

## Phases
Each ends with green tests, a review, a pull request and something you can try. Phase 1
has no code, so it needs no tests.

| Phase | Work | Done when |
|---|---|---|
| 0 | Repo, tooling, CI (including browser setup for feature tests), synthetic data, a release that deploys a trial page which picks and remembers a folder and writes a file | A release tag deploys (the `github-pages` environment may need to allow tags), and **on her Chromebook** it installs, works offline, writes to a Drive folder and reconnects after a restart |
| 1 | Design: brainstorm the look, feel and main path, mock up two or three directions with made-up data, and answer the open questions it depends on | She has seen the mockups and `docs/DESIGN.md` is agreed. No app code |
| 2 | Load CSV, check columns, data check | Workflows 2 to 4 pass |
| 3 | Counting rules | Every rule in CLAUDE.md has tests |
| 4 | Board summary, Build your own, filters and fields | Workflows 5, 6 pass and the speed target is met |
| 5 | Remaining reports | Each has explanation and tests |
| 6 | Saving and reopening | Workflows 7 to 10 and 16 pass |
| 7 | Print and PDF | Workflow 11 passes and a real PDF looks right |
| 8 | Full help guide, welcome, accessibility pass | Workflows 1, 12, 15 pass |
| 9 | Real-number check, update flow, her trial run | Workflows 13, 14 pass and she creates a report unaided |

Phase 0 comes first on purpose. If her Chromebook blocks installing or folder access, or Drive
folders do not work, we change the design before building on it. The fallback is saving by
download and reopening with a file chooser.

## Things to remember
Found while building or trying the app. Each says which phase it affects.

| Phase | Note |
|---|---|
| 2 | Find her Chrome version on `chrome://version`, then keep the basics working on it. Newer features need a check that they exist before use. |
| 2 | Before writing the parser, get the exact words GoServe uses in `Status` and the three faith outcome columns. The synthetic data guesses them. |
| 6 | Her Drive folders cannot be used, so saved reports stay on the device unless she copies them elsewhere. Decide how she backs them up, for example by uploading at drive.google.com if that still works for her. |
| 6 | Android refuses the top level of phone storage as a folder, and desktop Chrome refuses some sensitive folders. Before the picker opens, tell her to make a new folder just for her reports. |
| 6 | Brave switches folder access off by default, so the app treats it as an unsupported browser. |

## Open questions
- Which Chrome version is her Chromebook stuck on?
- What does a very large household number mean in GoServe?
- Which date should trends use, order date or delivery date?
- What should the app be called?
