---
name: github-workflow
description: >
  Advanced GitHub workflow best practices covering branch naming conventions,
  conventional commits (feat, fix, refactor, docs, chore, perf, test, ci, style, hotfix),
  pull request standards, code review etiquette, and CI/CD-friendly Git strategies.
  Use when asked to "create a branch", "commit changes", "open a PR", "git workflow",
  "branch naming", "conventional commits", "hotfix", "release", or "git strategy".
license: MIT
metadata:
  author: github-workflow-skill
  version: "1.0"
---

# GitHub Workflow — Advanced Best Practices

Modern, CI/CD-first Git strategy based on **Conventional Commits v1.0.0**, **Conventional Branch** naming, and **Trunk-Based Development** principles.

> Read the references in `references/` for deep-dive documentation and ready-to-copy templates.

---

## 1. Branch Strategy

This project uses a **Trunk-Based Development** model:

| Branch | Purpose | Lifetime |
|--------|---------|----------|
| `main` | Production-ready code — always deployable | Permanent |
| `develop` | Integration branch (if using GitFlow variant) | Permanent |
| `feat/*` | New feature | Hours → max 2 days |
| `fix/*` | Bug fix | Hours → max 1 day |
| `hotfix/*` | Urgent production patch | Hours |
| `refactor/*` | Code restructuring | Hours → max 1 day |
| `docs/*` | Documentation only | Hours |
| `chore/*` | Maintenance, deps, config | Hours |
| `perf/*` | Performance improvements | Hours → max 1 day |
| `test/*` | Adding/fixing tests | Hours |
| `ci/*` | CI/CD pipeline changes | Hours |
| `style/*` | Formatting, lint, no logic change | Hours |
| `release/*` | Release preparation | Short |

**Keep branches short-lived.** If a branch lives more than 2 days, break it into smaller tasks or use a feature flag.

---

## 2. Branch Naming Convention

### Format

```
<type>/<optional-ticket-id>-<short-kebab-case-description>
```

### Rules

- ✅ Always **lowercase**, **kebab-case** (hyphens only)
- ✅ Include ticket ID when available: `feat/PROJ-123-dark-mode`
- ✅ Keep descriptions concise (3–5 words max)
- ❌ No spaces, underscores, slashes except the type separator
- ❌ No special characters: `@`, `#`, `!`, `(`, `)`
- ❌ No uppercase letters

### Examples by type

| Type | Example Branch |
|------|---------------|
| `feat` | `feat/PROJ-42-user-oauth-login` |
| `fix` | `fix/PROJ-77-null-pointer-on-logout` |
| `hotfix` | `hotfix/critical-xss-vulnerability` |
| `refactor` | `refactor/PROJ-88-split-auth-service` |
| `docs` | `docs/api-endpoint-descriptions` |
| `chore` | `chore/upgrade-eslint-v9` |
| `perf` | `perf/PROJ-101-lazy-load-images` |
| `test` | `test/add-auth-integration-tests` |
| `ci` | `ci/add-playwright-workflow` |
| `style` | `style/PROJ-55-prettier-config` |
| `release` | `release/v2.4.0` |

---

## 3. Conventional Commits

### Format

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

### Commit Types & SemVer Impact

| Type | Description | SemVer |
|------|-------------|--------|
| `feat` | New feature | MINOR bump |
| `fix` | Bug fix | PATCH bump |
| `feat!` or `BREAKING CHANGE:` | Breaking change | MAJOR bump |
| `refactor` | No feature/fix; code restructuring | none |
| `docs` | Documentation only | none |
| `chore` | Maintenance, deps, tooling | none |
| `perf` | Performance improvement (no API change) | PATCH bump |
| `test` | Adding or fixing tests | none |
| `ci` | CI/CD configuration | none |
| `style` | Formatting, missing semicolons (no logic) | none |
| `build` | Build system, external dependencies | none |
| `revert` | Reverting a previous commit | depends |

### Scopes (optional)

Use a scope to add context for which part of the codebase changed:

```
feat(auth): add OAuth2 provider support
fix(api): handle empty response from /users endpoint
refactor(ui): extract Button into shared component
docs(readme): update local dev setup instructions
```

Common scopes for this project: `auth`, `api`, `ui`, `db`, `config`, `i18n`, `types`, `tests`.

### Description rules

- Use **imperative, present tense**: "add feature" not "added feature"
- Start with a **lowercase** letter
- **No period** at the end
- Max **72 characters**

### Body (optional)

Explain *what* and *why*, not *how*. Wrap at 100 chars.

### Footer (optional)

```
BREAKING CHANGE: <description of the breaking change>
Closes #<issue-number>
Co-authored-by: Name <email>
Reviewed-by: Name <email>
```

### Full Examples

```
feat(auth): add Google OAuth2 login flow

Integrates @googleapis/auth library to handle OAuth2 token exchange.
Redirects users to /dashboard on successful authentication.

Closes #142
```

```
fix(api): prevent crash when user profile is null

Profile endpoint was throwing unhandled TypeError when the DB returned
null for deleted users. Added defensive null check and returns 404.

Closes #201
```

```
refactor(ui)!: rename Button props interface

BREAKING CHANGE: ButtonProps.variant renamed to ButtonProps.intent.
Update all callers. Migration: s/variant=/intent=/g

Refs #188
```

```
chore(deps): upgrade Next.js to v15.2.1

Security patch and perf improvements. No API surface changes.
```

```
docs(contributing): add branch naming convention guide
```

```
perf(images): lazy-load hero image with Intersection Observer

Reduces LCP by ~400ms on mobile. Uses native loading="lazy" with
polyfill for older Safari versions.

Closes #300
```

---

## 4. Commit Best Practices

- **One logical change per commit** — don't bundle unrelated changes
- **Atomic commits** — each commit should leave the repo in a working state
- **Self-review before push** — run `git diff --staged` to review your own changes
- **No "WIP" commits** — squash or amend before pushing to shared branches
- **Sign commits** when required by the project (`git commit -S`)

### Useful commands

```bash
# Stage only specific hunks (interactive add)
git add -p

# Amend last commit message (before push)
git commit --amend --no-edit

# Squash last N commits interactively
git rebase -i HEAD~N

# Create a fixup commit (to squash later)
git commit --fixup=<sha>
git rebase -i --autosquash HEAD~N
```

---

## 5. Pull Request Standards

See the full PR template in `references/PR_TEMPLATE.md`.

### PR Title

Match the conventional commit format:

```
feat(auth): add Google OAuth2 login flow
fix(api): prevent crash when user profile is null
```

### PR Size

| Size | Lines Changed | Recommendation |
|------|--------------|----------------|
| 🟢 Tiny | < 50 | Ideal for hotfixes, docs |
| 🟢 Small | 50–200 | Ideal for most features |
| 🟡 Medium | 200–500 | Acceptable with good description |
| 🔴 Large | > 500 | Break it down |

> **Rule:** If a reviewer needs more than 30 minutes to review, the PR is too large.

### PR Checklist (author)

- [ ] Self-reviewed the diff
- [ ] PR title follows conventional commit format
- [ ] Branch is up to date with `main`/`develop`
- [ ] Tests added/updated and passing locally
- [ ] No leftover `console.log`, debug code, or TODO comments (unless intentional)
- [ ] Types are correct and no `any` escapes added
- [ ] Breaking changes are noted in the PR description with migration path
- [ ] Linked to the relevant issue/ticket
- [ ] Screenshots or screen recording for UI changes

---

## 6. Code Review Etiquette

### For Reviewers

**Priority levels for comments** (use these prefixes):

| Prefix | Meaning |
|--------|---------|
| `nit:` | Minor style/preference — author can skip |
| `suggestion:` | Nice-to-have improvement |
| `question:` | Seeking understanding, not blocking |
| `blocker:` | Must be resolved before merge |
| `praise:` | Highlight good work |

**Examples:**

```
nit: could use const here since it's never reassigned

suggestion: extracting this into a hook would make it reusable

question: why did we choose useMemo over useCallback here?

blocker: this will cause a race condition if the component unmounts
before the fetch resolves

praise: great use of early returns — very readable!
```

### For Authors

- **Don't take reviews personally** — feedback is about the code
- **Respond to every comment** (even if just "done" or "acknowledged")
- **Push fixup commits** rather than force-pushing (easier for reviewers to track)
- **Re-request review** once all blockers are resolved

---

## 7. Merging Strategy

| Scenario | Strategy | Why |
|----------|----------|-----|
| Feature branch → main | **Squash and merge** | Clean linear history |
| Hotfix → main | **Merge commit** | Preserves emergency context |
| Release → main | **Merge commit** | Keeps release boundary visible |
| Rebase (optional) | **Rebase and merge** | Clean history, no merge bubble |

> Always delete the source branch after merging.

---

## 8. Hotfix Workflow

```bash
# 1. Branch from main (NOT develop)
git checkout main
git pull origin main
git checkout -b hotfix/critical-auth-bypass

# 2. Fix the issue
# 3. Commit following conventional commits
git commit -m "fix(auth)!: patch token validation bypass

BREAKING CHANGE: tokens signed with HS256 are now rejected.
All clients must re-authenticate.

Closes #999"

# 4. PR → main (fast-track review, 1 approver minimum)
# 5. After merge, also cherry-pick or merge to develop
git checkout develop
git cherry-pick <sha>
```

---

## 9. Release Workflow

```bash
# 1. Create release branch from develop/main
git checkout -b release/v2.5.0

# 2. Bump version
npm version minor  # or patch/major

# 3. Update CHANGELOG.md (auto-generate with conventional-changelog)
npx conventional-changelog -p conventionalcommits -i CHANGELOG.md -s

# 4. Final testing, bug fixes only on this branch
# 5. Merge → main with merge commit
# 6. Tag the release
git tag -a v2.5.0 -m "Release v2.5.0"
git push origin v2.5.0

# 7. Merge back → develop
```

---

## 10. Git Hooks & Automation

### commitlint (enforce conventional commits)

```bash
pnpm add -D @commitlint/config-conventional @commitlint/cli husky
```

`commitlint.config.cjs`:
```js
module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [2, 'always', [
      'feat', 'fix', 'hotfix', 'refactor', 'docs',
      'chore', 'perf', 'test', 'ci', 'style', 'build', 'revert'
    ]],
    'scope-case': [2, 'always', 'lower-case'],
    'subject-case': [2, 'always', 'lower-case'],
    'header-max-length': [2, 'always', 100],
  },
};
```

### Husky setup

```bash
pnpm exec husky init
echo "npx --no -- commitlint --edit \$1" > .husky/commit-msg
```

### Branch name lint (optional)

`.husky/pre-push`:
```bash
#!/bin/sh
branch=$(git symbolic-ref --short HEAD)
pattern='^(main|develop|release\/.+|(feat|fix|hotfix|refactor|docs|chore|perf|test|ci|style|build)\/.+)$'
if ! echo "$branch" | grep -qE "$pattern"; then
  echo "❌ Branch name '$branch' does not follow convention."
  echo "   Use: <type>/<description> e.g. feat/add-login"
  exit 1
fi
```

---

## 11. semantic-release (optional automation)

Automatically versions and publishes based on commit history:

```bash
pnpm add -D semantic-release @semantic-release/changelog @semantic-release/git
```

`.releaserc.json`:
```json
{
  "branches": ["main"],
  "plugins": [
    "@semantic-release/commit-analyzer",
    "@semantic-release/release-notes-generator",
    ["@semantic-release/changelog", { "changelogFile": "CHANGELOG.md" }],
    "@semantic-release/npm",
    ["@semantic-release/git", {
      "assets": ["CHANGELOG.md", "package.json"],
      "message": "chore(release): ${nextRelease.version} [skip ci]"
    }],
    "@semantic-release/github"
  ]
}
```

---

## References

- [Branch Naming & Types](references/BRANCH_TYPES.md) — complete type reference with examples
- [Commit Message Examples](references/COMMIT_EXAMPLES.md) — real-world commit examples for every type
- [PR Template](references/PR_TEMPLATE.md) — copy-paste PR description template
- [Conventional Commits Spec](https://www.conventionalcommits.org/en/v1.0.0/)
- [Conventional Branch Spec](https://conventionalbranch.org/)
- [Trunk-Based Development](https://trunkbaseddevelopment.com/)
- [semantic-release docs](https://semantic-release.gitbook.io/semantic-release/)
