## Identity

Ammolite is a CSS-in-JS library.

## Documentation Map

- `AGENTS.md` — repository-wide instructions and shared contracts
- `CHANGELOG.md` — user-visible change history

## Repository Layout

This repository is a pnpm workspace.

### Core

| Path                   | Description                              |
| ---------------------- | ---------------------------------------- |
| `packages/compiler`    | CSS-in-JS compiler                       |
| `packages/integration` | Shared integration layer for build tools |
| `packages/web`         | User-facing API                          |

### Plugins

| Path               | Description           |
| ------------------ | --------------------- |
| `plugins/unplugin` | Rollup, Vite, Webpack |
| `plugins/rsbuild`  | Rsbuild integration   |
| `plugins/next`     | Next.js Integration   |
| `plugins/postcss`  | PostCSS integration   |

### Tests

| Path                            | Description                    |
| ------------------------------- | ------------------------------ |
| `tests/compiler`                | CSS-in-JS compiler tests       |
| `tests/plugins/core`            | Core package for plugin tests  |
| `tests/plugins/webpack`         | Webpack plugin tests           |
| `tests/plugins/webpack-postcss` | Webpack PostCSS plugin tests   |
| `tests/plugins/rsbuild`         | Rsbuild plugin tests           |
| `tests/plugins/rsbuild-postcss` | Rsbuild PostCSS plugin tests   |
| `tests/plugins/next-webpack`    | Next.js webpack plugin tests   |
| `tests/plugins/next-turbopack`  | Next.js Turbopack plugin tests |
| `tests/plugins/rollup`          | Rollup plugin tests            |
| `tests/plugins/rolldown`        | Rolldown plugin tests          |
| `tests/plugins/vite`            | Vite plugin tests              |
| `tests/plugins/vite-postcss`    | Vite PostCSS plugin tests      |
| `tests/web`                     | User-facing API tests          |

Do not introduce circular dependencies.

## Code Standards

### Languages

- use explicit types for variables
- use explicit types for exported APIs
- avoid `any` unless there is a concrete and documented reason

### General

- preserve the surrounding code style
- reuse existing utilities and abstractions before introducing new ones

### Comments

- comments explain **why**, not **what**. The code already says what it does
- if the `why` cannot be stated briefly, refactor the code instead of writing a longer comment
- delete comments that only translate code into prose:
    - restated names
    - obvious control flow
    - per-line walkthroughs
- if a comment can be shortened to 1–2 lines without losing intent, shorten it
- keep comments only for non-obvious intent:
    - invariants
    - trade-offs
    - workarounds
    - external constraints
    - surprising behavior
    - or reasons a simpler approach was rejected
- public API doc comments state the contract only, never a step-by-step narration
- document every public class and function with at least one line stating its purpose or contract; a restated name or implementation narration is not documentation

## Editing Rules

When modifying code:

- always ask before changing public API semantics
- if uncertain about intended behavior, ask directly, do not guess
- prefer reading tests as source of truth

### Documentation

- if the public contract changes, update the tests, the public doc comments, and `CHANGELOG.md`
- if a fix restores the documented contract, update the tests and `CHANGELOG.md`

Update public doc comments only when a change alters the public contract users configure or depend on:

- exported functions, types, options, defaults, or result shapes
- user-triggerable errors or failure behavior
- installation, package entry points, or usage examples

Do not update public doc comments for:

- internal refactors, private renames, or module moves
- performance-only changes
- test-only changes or dependency bumps
- internal invariants or file layout
- internal cleanup or incidental observable details
- repeated copies of shared behavior that belong on one reference page

If unsure whether behavior is part of the public contract, read the public docs and tests and ask instead of guessing. When code and docs conflict, tests are the source of truth for behavior. Fix the docs to match the intended public contract.

### Changelog

Before the first release, do not add a `## Next` section or changelog entries; the first-release section stays as `initial release`. After a release, add user-visible changes under `## Next` in `CHANGELOG.md`, grouped by the crate or package they affect. Do not add internal refactors or test-only changes.

Within each group, use these `####` subheadings in order, omitting any that have no entries:

1. `Breaking`: removals, renames, replacements, signature or contract changes, and observable default changes
2. `Features`: new entry points, options, types, hooks, exports, and capabilities
3. `Fixes`: bug fixes and behavior corrections
4. `Refactor`: user-visible restructuring that preserves behavior; internal-only refactors still do not belong in the changelog
5. `Performance`: CPU, memory, or output-size improvements

If an entry fits more than one subheading, put it under the earliest one. Start each entry with `add`, `change`, `remove`, `rename`, or `replace`. Within a subheading, sort by:

1. leading verb, alphabetically: `add`, `change`, `remove`, `rename`, `replace`
2. public API surface: entry points, then options and types, then hooks and internals
3. primary API name, case-insensitively; for entries covering several related APIs, use the first listed one

Put catch-all entries that name no single API last within their verb.

Cross-cutting dependency upgrades go in a `### Dependencies` group placed first under `## Next`. Within that group, order by upgrade impact:

1. runtime and compiler dependencies that can change emitted code or runtime behavior
2. public type dependencies
3. build, test, and tooling dependencies

Within a tier, sort dependencies alphabetically.

## Testing Rules

- add tests when adding new behavior
- update tests when behavior changes
- keep test style consistent with nearby tests

### Integrity

- do not delete failing test to make the suite pass
- do not weaken assertions to make the suite pass
- do not change expected output without understanding why the behavior changed
- do not remove coverage because the implementation is difficult to test

If an existing test fails after a change, determine whether:

1. the implementation is incorrect, or
2. the expected behavior intentionally changed

Only update the test in the second case.

## Tooling and Workflow

The repository uses:

- Node.js
- pnpm
- just
- ls-lint
- typos-cli

`just` is the preferred task runner over the lower-level tools.

Before running a task, inspect the available commands:

```sh
just
```

## What NOT to Do

- invent APIs, files, modules, or behavior
- assume unsupported features exist
- violate dependency boundaries
- introduce circular dependencies
- add unnecessary dependencies
- refactor unrelated code during a focused change
- modify generated artifacts directly when a generation workflow exists
- write comments that restate what the code does or paraphrase function names
- leave multi-paragraph comments narrating implementation steps
- introduce unnecessary mutation
- migrate tooling without an explicit requirement
- introduce a second package manager
- commit or push Git changes unless explicitly requested
