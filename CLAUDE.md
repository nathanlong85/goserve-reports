# GoServe Reports: project guidelines

An installable web app that turns a GoServe orders CSV into reports for a church pastor and board.
The main user is not technical. Design for the Windows laptop. An old Chromebook must still handle
the basics (see "Her computers" in `docs/PLAN.md`).

Read `docs/PLAN.md` for scope, phases and design. If `verify.md` (repo root) or
`.claude/skills/verify/SKILL.md` exists, follow it before calling any work done.

## Rules that are never broken

1. **No real data in the repo.** It is public. Never commit a real CSV, name, phone number, email,
   recipient note, testimony or church-specific figure, including in tests, screenshots, commit
   messages and PR text. Use the synthetic data generator in `tests/fixtures/`.
2. **Data stays on the device.** The app makes no network request that carries file contents.
   No analytics, no error reporting service, no CDN assets at runtime.
3. **Never change the source CSV.** Cleanup happens in memory and is shown to the user.
4. **Numbers must be explainable.** Every report states what it counts and what it leaves out.

## Counting rules (each needs tests)

- A row is one item line. Order facts repeat on each row. Count orders by distinct `Order ID`.
- Faith outcomes (`Did Pray`, `Did Invite to Church`, `Decision to Follow Jesus`) count
  `Delivered` orders only. Undelivered orders carry a default value that must be ignored.
- A blank outcome is "Not recorded", never "No".
- Households with 10 or more adults or children are left out of people totals by default,
  footnoted with the number left out. The limit is user-adjustable.
- People served counts each family once, using the household size from its most recent delivered
  order, and is labelled as an estimate.
- Items given means fulfilled quantity on `Delivered` orders.
- Unique families are matched on recipient name ignoring case, spaces and punctuation,
  and are labelled as an estimate.
- Unknown statuses, missing or renamed columns and unreadable dates produce a plain-language
  warning. Rows are never dropped silently.

## Test-driven development

1. Write a failing test. Run it and see it fail for the expected reason.
2. Write the least code that passes it.
3. Refactor with tests green.

- A bug fix starts with a test that reproduces the bug.
- Unit tests (Vitest): parsing, counting, filtering, dates, file formats.
- Component tests (Testing Library): controls, hints, error and empty states.
- Feature tests (Playwright): every workflow in the table in `docs/PLAN.md`, driven the way
  the user would do it (visible labels and roles, not CSS selectors).
- Accessibility checks (axe) run inside feature tests.
- Coverage gate: 100% lines and branches in `src/`. Keep browser-only code (folder picker,
  service worker, print) in thin adapters; those may be excluded from the unit gate with a comment
  naming the feature test that covers them.
  Coverage is a floor; a workflow without a feature test is not covered.
- From phase 1, every new screen ships with its hints, keyboard support and axe checks.
- CI runs lint, tests, coverage and build on every pull request.
- Never weaken, skip or delete a test to make a run pass. Say so and ask.

## Commands (created in phase 0; keep this list true)

    npm run dev            local preview
    npm test               unit and component tests
    npm run test:e2e       feature tests
    npm run coverage       tests with the coverage gate
    npm run lint           lint and type check
    npm run fixtures       write made-up CSV files (add -- --megabytes 8)
    npm run build          production build

## Code and writing

- TypeScript strict. React and Vite. No new dependency without saying why.
- `src/domain/` is pure logic with no browser or React imports.
- On-screen text is plain English for a non-technical reader. No jargon, no error codes alone.
- Every control has a visible label. Explanations must work by keyboard and touch,
  not only on mouse hover.
- Text the user might copy into a document has no em dashes or emoji.

## Git

- One branch and one pull request per phase or smaller. Never commit straight to `main`.
- Branch names are `type/short-description` in lowercase with hyphens. Types: `feature`, `fix`,
  `docs`, `test`, `chore`. Example: `feature/csv-loading`. No tool or session prefixes.
- Commit after each green step, with a message saying what now works.
- The owner reviews and merges. Releases are published by the owner.

## Subagents

Use subagents for self-contained work. Give each a clear goal, the files involved and how to
check the result. Run them one at a time when they edit the same files.

| Agent | Model / effort | Use for |
|---|---|---|
| `Explore` (built in) | pass `haiku` | finding code |
| `test-runner` | haiku | running checks and summarising failures |
| `implementer` | sonnet / medium | one TDD task with a clear spec |
| `docs-writer` | sonnet / low | in-app help and hints |
| `reviewer` | opus / high | before each pull request |

Raise a model or effort only when a cheaper attempt fell short, and say why.
The main session checks subagent results itself before reporting them.

## Skills

CLAUDE.md, docs/PLAN.md and the verify skill win over any skill's own defaults.

| When | Use |
|---|---|
| A new feature or change in behaviour, not yet designed | superpowers:brainstorming |
| Planning a phase | superpowers:writing-plans (save to docs/plans/) |
| Writing any code | superpowers:test-driven-development |
| A bug or failing test | superpowers:systematic-debugging |
| Building new screens | frontend-design for the visual direction |
| Refining or critiquing existing screens | impeccable |
| Before a pull request that changes the UI | web-design-guidelines, to review it |
| Before saying work is done | verify, then superpowers:verification-before-completion |

- Use feature-dev only to explore unfamiliar code or compare designs. Superpowers leads planning.
- Subagents follow the model and effort table above, whichever skill starts them.
- If a needed skill isn't available, say so. Don't carry on as if it had been used.
