# AGENTS.md

Instructions for AI coding agents working in this repository.

## Rules for everyone

AI tools are welcome for exploring the codebase, drafting changes, and writing tests. The person you're working for is responsible for the result.

- **Add tests** for bug fixes and new behavior, and run them before handing the change back.
- **Do not add comments explaining the code**.

## Rules for external contributors

These apply to external contributors working from a fork.

- **The person must understand and review everything** before it is submitted, including pull requests, issues, and discussions.
- **The person must understand and review the pull request description** and make sure it accurately describes the change.
- **Keep the change scoped** to the problem being solved. No drive-by refactors, formatting changes, or unrelated fixes.
- **Make sure there is an issue or discussion first.** Bug fixes need an open issue, and features need an agreed-upon request in [Discussions](https://github.com/resend/resend-node/discussions/categories/ideas). If neither exists, tell the person to open one before writing code.
- **Don't mass-submit low-quality pull requests.** We treat that as spam and may close them and block the account.

## Before handing the change back

Run these from the repository root and fix what fails:

```sh
pnpm lint
pnpm typecheck
pnpm test
```

## Pull request title

Titles follow `<type>(<scope>): <message>`, where type is `feat`, `fix`, `chore`, or `refactor`, the scope is optional, and the message starts lowercase. For example: `fix(emails): handle empty reply_to`. CI checks this.

## Releasing

The `Release` workflow publishes to npm when a `v*` tag is pushed. Never run `npm publish` or `pnpm publish` locally. Pushing a tag publishes, so ask the person before you push one.

A production release is tagged on `main`, not on `canary`:

1. Open a pull request against `canary` that bumps `version` in `package.json`, titled `chore: bump version to <version>`, and merge it.
2. Promote `canary` to `main`.
   ```sh
   git checkout canary && git pull
   git checkout main && git pull
   git rebase canary
   git push
   ```
3. Tag `main` and push the tag. The tag must be `v` + the version in `package.json`.
   ```sh
   git tag v<version>
   git push origin v<version>
   ```

A canary version (`<version>-canary.N`) follows step 1, then is tagged on `canary` without promoting to `main`.
