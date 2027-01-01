# AI-Skills

A research-backed, reusable engineering knowledge library for AI coding agents and software engineers.

`AI-Skills` is an **external engineering brain**: 15 specialized skills, 40 repository analyses, synthesized architectural guides, and original practical examples distilled from real open-source implementations. Every technical claim is grounded in verified source files with links back to the upstream repositories.

> **Status:** In progress — see [`learning-progress/PROGRESS.md`](learning-progress/PROGRESS.md) for live batch status and [`learning-progress/LEARNING_GAPS.md`](learning-progress/LEARNING_GAPS.md) for known gaps.

## Start here

| Goal | Document |
| --- | --- |
| Navigate the entire library | [`MASTER_INDEX.md`](MASTER_INDEX.md) |
| Configure an AI coding agent to use this library | [`AGENT_INSTRUCTIONS.md`](AGENT_INSTRUCTIONS.md) |
| Contribute or correct research | [`CONTRIBUTING.md`](CONTRIBUTING.md) |
| Track research batches | [`learning-progress/PROGRESS.md`](learning-progress/PROGRESS.md) |

## Library layout

```text
AI-Skills/
├── README.md                     # This overview
├── MASTER_INDEX.md               # Skill + repository + guide lookup table
├── AGENT_INSTRUCTIONS.md         # Agent retrieval protocol
├── CONTRIBUTING.md / LICENSE
├── skills/                       # 15 specialized SKILL.md files
├── repositories/                 # 40 per-repository technical analyses
│   ├── frontend/
│   ├── ui-ux/
│   ├── animation-3d/
│   ├── backend/
│   └── developer-tools/
├── code-examples/                # Original, commented runnable examples
├── design-patterns/              # Cross-repository design pattern catalog
├── architecture-patterns/        # Synthesized architecture comparisons
├── case-studies/                 # End-to-end applied designs
├── performance/                  # Performance strategies and trade-offs
├── security/                     # Security analyses and secure coding guides
├── testing/                      # Testing methodologies
└── learning-progress/            # PROGRESS.md and LEARNING_GAPS.md
```

## Research principles

1. **Verify before claiming.** Repository availability, defaults, and implementation details are checked against upstream code, not memory.
2. **Cite exact source paths.** Every analysis links to concrete files in the original GitHub repository.
3. **Separate observation from recommendation.** Each analysis labels verified findings distinctly from our own engineering advice.
4. **Synthesize, don't collect.** Comparisons across repositories extract transferable principles.
5. **Write original examples.** No large source files are copied; examples are authored for this library and respect upstream licenses.

## Attribution

All analyzed projects belong to their respective owners and retain their original licenses (MIT, Apache-2.0, and others as noted in each analysis). This repository contains original documentation and original code examples, not vendored upstream source.
