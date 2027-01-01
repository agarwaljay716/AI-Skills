# Learning Gaps and Known Limitations

This file tracks what is **not** verified, unavailable, or deliberately out of scope. Honesty about gaps keeps the knowledge base trustworthy.

## Verified availability issues

| # | Requested repository | Status | Notes |
| --- | --- | --- | --- |
| 9 | `https://github.com/aceternity/ui` | HTTP 404 | Repository does not exist under this owner/name as of 2027-01-01. The public Aceternity UI codebase is `manuarora700/ui.aceternity`; its analysis will document both the 404 and the substitute implementation without claiming they are the same repository. |

## Renames / redirects observed

| Requested | Resolved to | Notes |
| --- | --- | --- |
| `nextui-org/nextui` | `heroui-inc/heroui` | GitHub API returns `full_name: heroui-inc/heroui`, default branch `v3`. Document as a rename, not a separate project. |
| `facebook/react` | `facebook/react` (README links to `react/react`) | Accessible under requested URL; README badges point to `react/react`. |

## Research depth limitations

- Source snapshots were taken on 2027-01-01 at the default branch HEAD. Fast-moving repositories (Next.js `canary`, three.js `dev`, Strapi `develop`) may have changed since; always verify via the linked upstream paths before relying on version-specific behavior.
- Very large monorepos (`supabase/supabase`, `hasura/graphql-engine`, `microsoft/vscode`, `motiondivision/motion`, `mrdoob/three.js`) are analyzed through representative core source files rather than exhaustive line-by-line review.
- License fields reported as `NOASSERTION` or `null` by the GitHub API (GSAP, three-ts-types, Strapi, Astro) require manual inspection of their LICENSE files; do not assume MIT or Apache-2.0 for these.

## Skills not yet authored

None — all 15 `SKILL.md` files are complete. Remaining depth gaps are listed above (snapshot-date drift, representative-file depth on very large monorepos, licence verification for GSAP/three-ts-types/Strapi/Astro).

## Domains outside the 40 reference repositories

The following topics are relevant to an external engineering brain but have no dedicated reference repository in the assignment: authentication protocol internals (OAuth/OIDC), Kubernetes/container orchestration, observability stacks, and mobile native engineering. They are covered only where the 40 repositories expose relevant implementation details.
