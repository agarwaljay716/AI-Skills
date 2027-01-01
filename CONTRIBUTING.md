# Contributing to AI-Skills

Contributions that improve accuracy, depth, or usability are welcome.

## Documentation standards

- Use clear headings, tables, and fenced code blocks with language identifiers.
- Every repository analysis must clearly separate **Verified observations** from **Recommendations**.
- Link exact upstream source paths as `https://github.com/OWNER/REPO/blob/<branch>/<path>`.
- Prefer concise, original prose; never copy large passages from upstream documentation or source.
- Verify all internal relative links before submitting.

## Adding a repository analysis

1. Verify the repository exists via `gh api repos/OWNER/REPO` and note its default branch, license, and archived status.
2. Read the README, directory structure, and representative core source files.
3. Create `repositories/<category>/<name>.md` following the existing template.
4. Update `MASTER_INDEX.md` and `learning-progress/PROGRESS.md`.
5. Add any transferable lessons to the relevant `skills/<skill>/SKILL.md` and synthesis guides.

## Adding a skill

1. Keep the filename `skills/<skill-name>/SKILL.md`.
2. Follow the standard section order used by existing skills.
3. Include original, commented code examples and explicit trade-offs.
4. Cross-link relevant repository analyses and code examples.

## Adding a code example

- Keep examples small, self-contained, and technically accurate.
- Add a header comment stating purpose, prerequisites, and how to run it.
- Never vendor upstream source files.

## Commit conventions

Use conventional prefixes: `docs:`, `research:`, `skills:`, `examples:`, `fix:`, `chore:`.

## License note

Upstream projects remain under their own licenses. This repository's original documentation and examples are licensed under MIT (see [`LICENSE`](LICENSE)).
