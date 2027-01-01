---
name: verify
description: Verify that work on this project is correct and complete. Use before committing code, opening a pull request, or saying a task or phase is done.
---

# Verify

<!-- Skeleton. Replace each TODO, edit anything you disagree with, then delete these comments. -->

Evidence comes before claims. If a step was not run, say so. If it failed, show the output.

## 1. Automated checks

Run all of these from the repo root. All must pass. (They exist after phase 0.)

```bash
npm run lint
```

```bash
npm run coverage
```

```bash
npm run test:e2e
```

```bash
npm run build
```

<!-- TODO: any other command that must pass -->

## 2. Tests are meaningful

- [ ] New behaviour had a test that failed first. Name the test and the failure seen.
- [ ] Every user workflow touched has a feature test (table in `docs/PLAN.md`).
- [ ] No test was skipped, weakened or deleted to get a pass.

## 3. Rules from CLAUDE.md

- [ ] No real data in the diff, commit messages or screenshots.
- [ ] No network request carries file contents.
- [ ] Counting rules still hold, and each report says how it counts.

## 4. Try it as the user would

Run the app, do the changed workflow with a synthetic CSV, and take a screenshot.

- [ ] Every new control has a visible label and a hint.
- [ ] Works by keyboard.
- [ ] Error messages say what to do next, in plain English.
- [ ] TODO: what would confuse her?

## 5. Checks only a person can do

List any of these that apply and ask the owner to do them. Never mark them as passed yourself. These do not need to run for every single feature or PR. Once they've passed once, that means the app was working and shouldn't be broken by adding minor features. These only need to be run for major features that might affect whether the app installs and works properly.

- [ ] Chromebook: install, offline, save to a Drive folder
- [ ] Windows laptop
- [ ] Mac, in Chrome
- [ ] Print and save as PDF

## 6. Report

Finish with:

- **Ran:** each command and its result
- **Checked by hand:** what, and what was seen
- **Not verified:** what, and why
- **For the owner:** manual checks still open

<!-- TODO: how you want results shown, and what should stop a merge -->
