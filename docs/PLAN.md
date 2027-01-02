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
- **Its Chrome is frozen at 126.0.6478.222 (32-bit)**, from June 2024. Check that the basics above still run after upgrading a library or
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
Start with **one general report** that she can tune. The board is a church elder board, so it gets
the same report until she is told it needs something different. Add sections or new reports when
someone asks for them.

The general report has:

- **Key numbers:** orders delivered, families (estimate), people (estimate, each family once),
  items given (fulfilled, delivered orders), active Heroes
- **Ministry outcomes:** prayed, invited, decisions, with "not recorded"
- **Over time:** a graph by month, quarter or year, compared with the period before
- **What we gave:** a graph of items by category
- **Top Heroes:** ranked by orders delivered, with items given. She chooses how many to list.

She can change the date range (default field Date Placed, changeable), show or hide sections and
details, set how many Heroes to list and change the large-household limit.

| Detail | Shown by default |
|---|---|
| Hero names | Yes |
| Recipient names and notes | No, she can add them |
| Phone numbers and emails | No, she can add them |

When she adds recipient details, the screen says the report now names people who received help.

**Later, when asked for:** stories (testimonies she can pick from, with a warning that text may
name people), needs follow-up (picked up but not delivered, cancelled), more Hero detail
(frequency, new) and build your own (choose fields, filters and sort).

Every report has "What this shows" and "How it is counted".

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
| 6 | Show and hide sections and details |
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
Before she gives anyone a report, the owner compares key totals with a real export on their own
machine. The file and the figures stay out of the repo.

## Phases
Each ends with green tests, a review, a pull request and something you can try. Phase 1
has no code, so it needs no tests.

| Phase | Work | Done when |
|---|---|---|
| 0 | Repo, tooling, CI (including browser setup for feature tests), synthetic data, a release that deploys a trial page which picks and remembers a folder and writes a file | A release tag deploys (the `github-pages` environment may need to allow tags), and **on her Chromebook** it installs, works offline, writes to a Drive folder and reconnects after a restart |
| 1 | Design: brainstorm the look, feel and main path, mock up two or three directions with made-up data, and answer the open questions it depends on | She has seen the mockups and `docs/DESIGN.md` is agreed. No app code |
| 2 | Load CSV, check columns, data check | Workflows 2 to 4 pass |
| 3 | Counting rules | Every rule in CLAUDE.md has tests |
| 4 | General report: numbers, graphs, date range, show and hide, Hero names and top Heroes | Workflows 5, 6 pass and the speed target is met |
| 5 | Print and PDF, then the real-number check | Workflow 11 passes, a real PDF looks right and key totals match a real export |
| 6 | More reports and sections, as people ask | Each has an explanation and tests |
| 7 | Saving and reopening | Workflows 7 to 10 and 16 pass |
| 8 | Full help guide, welcome, accessibility pass | Workflows 1, 12, 15 pass |
| 9 | Update flow, her trial run | Workflows 13, 14 pass and she creates a report unaided |

Her first real report is wanted by the middle or end of January 2027, so phases 1 to 5 come first.

Phase 0 comes first on purpose. If her Chromebook blocks installing or folder access, or Drive
folders do not work, we change the design before building on it. The fallback is saving by
download and reopening with a file chooser.

## Things to remember
Found while building or trying the app. Each says which phase it affects.

| Phase | Note |
|---|---|
| 2 | Keep the basics working on Chrome 126. Anything newer needs a check that it exists before use. |
| 2 | Before writing the parser, get the exact words GoServe uses in `Status` and the three faith outcome columns. The synthetic data guesses them. |
| 7 | Her Drive folders cannot be used, so saved reports stay on the device unless she copies them elsewhere. Decide how she backs them up, for example by uploading at drive.google.com if that still works for her. |
| 7 | Android refuses the top level of phone storage as a folder, and desktop Chrome refuses some sensitive folders. Before the picker opens, tell her to make a new folder just for her reports. |
| 7 | Brave switches folder access off by default, so the app treats it as an unsupported browser. |

## Open questions
- What does a very large household number mean in GoServe?
- Which date should trends use, order date or delivery date?
- What should the app be called?
