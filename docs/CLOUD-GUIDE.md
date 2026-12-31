# Working on this project in Claude Code cloud sessions

## The one thing to remember
A cloud session runs on a temporary machine. Only what is pushed to GitHub is kept for certain.

## One-time setup
1. Done: the public repository exists. Select it when you start a session.
2. Add the plugins at https://claude.ai/customize/plugins (Superpowers, frontend-design).
3. In the repository settings on GitHub, set Pages to deploy from GitHub Actions (phase 0).

## Each phase
1. Start a new session with the repository selected.
2. Say which phase to do, for example: "Do phase 1 in docs/PLAN.md".
3. Claude works on a branch. Look over the Changes panel as it goes.
4. Ask for a pull request. Read it, check that CI is green, then merge.
5. When you want her to get the update, publish a release on GitHub.

## Things that surprise people
- Settings and skills in your laptop's `~/.claude` folder do not come with you.
  `CLAUDE.md` and `.claude/` inside the repo do.
- New plugins show up in new sessions, not the one already running.
- Never upload the real CSV into the repo. Attaching it to a chat is different from
  committing it, but tests should use made-up data anyway.
- Network access is limited by the environment's settings. Ask if something is blocked.

## Your verify.md
Two choices:
- `verify.md` at the repo root. CLAUDE.md already tells Claude to follow it.
- `.claude/skills/verify/SKILL.md`, which starts with a `name: verify` and `description:` header.
  Claude Code then treats it as the project's verify step and runs it before committing code.

The second is stronger: Claude Code is designed to run it before committing code changes, though
not for documentation-only or test-only changes. The automated checks on GitHub are what actually
enforce the rules. Good things to put in it: the commands that must pass, what you want to
check by hand, and what evidence Claude has to show you.
