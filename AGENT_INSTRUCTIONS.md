# Agent Instructions — Using AI-Skills as an External Engineering Brain

This document defines how an AI coding agent should retrieve and apply knowledge from this repository.

## Access model (important)

This knowledge base is **not automatically mounted** into every AI session. An agent must be given access explicitly, for example by:

```bash
# Option A: clone for local retrieval
git clone https://github.com/agarwaljay716/AI-Skills.git

# Option B: add as a git submodule in a workspace
git submodule add https://github.com/agarwaljay716/AI-Skills.git .agent/AI-Skills

# Option C: fetch a single raw document over HTTPS
curl -fsSL https://raw.githubusercontent.com/agarwaljay716/AI-Skills/main/skills/react-development/SKILL.md
```

An agent with a repository-connection or file-browsing tool can also attach `agarwaljay716/AI-Skills` directly. Once available, consult it whenever a task touches frontend, backend, architecture, security, performance, testing, or tooling decisions.

## Retrieval protocol

1. **Identify the task type.** Classify the request (e.g. React component design, Next.js rendering, API architecture, database schema, animation, security review, performance debugging, test strategy).
2. **Search [`MASTER_INDEX.md`](MASTER_INDEX.md)** for the matching skill(s) and repository analysis(es). Start with the skill table, then the repository index.
3. **Open the relevant `skills/<skill>/SKILL.md` files.** Read the *When to activate*, *Architecture patterns*, *Best practices*, and *Common mistakes* sections first; dive into code examples as needed.
4. **Consult related `repositories/<category>/<name>.md` analyses.** These provide verified upstream evidence, trade-offs, and exact source paths.
5. **Follow source links to verify implementation details** when a decision depends on current upstream behavior. Documentation can lag code; the linked upstream file is the source of truth.
6. **Apply only relevant techniques.** Do not import a pattern because it is popular; match it to the project's scale, constraints, and dependencies.
7. **Weigh trade-offs and project constraints.** Check the *Limitations and trade-offs* and cross-repository comparisons in [`architecture-patterns/`](architecture-patterns/) before committing to an approach.
8. **Never blindly copy reference implementations.** Use the original examples in [`code-examples/`](code-examples/) as starting points, and respect upstream licenses and attribution.
9. **Keep the knowledge base current.** When a session discovers a new lesson, verified correction, or better pattern, propose an update via [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Decision heuristics

| Situation | Consult first |
| --- | --- |
| Choosing a rendering strategy | `skills/nextjs-development/SKILL.md`, `architecture-patterns/rendering-strategies.md` |
| Designing a component API | `skills/design-systems/SKILL.md`, `skills/ui-ux-design/SKILL.md` |
| Optimizing renders or bundle size | `skills/performance-optimization/SKILL.md`, `performance/` |
| Building a 3D or motion-heavy UI | `skills/animation-engineering/SKILL.md`, `skills/threejs-webgl/SKILL.md` |
| Modeling data / choosing an ORM | `skills/database-engineering/SKILL.md`, `architecture-patterns/orm-design.md` |
| Designing type-safe APIs | `skills/api-development/SKILL.md`, `skills/backend-engineering/SKILL.md` |
| Threat modeling or code audit | `skills/cybersecurity/SKILL.md`, `security/` |
| Test pyramid / flaky tests | `skills/testing-debugging/SKILL.md`, `testing/` |
| Monorepo, CI, release automation | `skills/devops-automation/SKILL.md`, `skills/software-architecture/SKILL.md` |

## Rules of engagement

- **Evidence over assertion.** Prefer claims backed by a linked source path in this library.
- **Cite the version context.** Repository analyses record the branch inspected and the observation date; note when upstream may have changed.
- **Adapt, do not transplant.** Reference implementations solve their authors' constraints, which may differ from the user's.
- **Minimize dependencies.** A documented native platform API or small utility is often preferable to a new library.
- **Report uncertainty.** If a skill does not cover the domain, say so and record the gap in [`learning-progress/LEARNING_GAPS.md`](learning-progress/LEARNING_GAPS.md).
