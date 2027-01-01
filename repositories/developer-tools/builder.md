# Repository Analysis: BuilderIO/builder

| Field | Value |
| --- | --- |
| GitHub URL | https://github.com/BuilderIO/builder |
| Owner | Builder.io |
| Branch inspected | `main` (accessed 2027-01-01) |
| Availability | Active, not archived |
| License | MIT |
| Primary languages | TypeScript |
| Category | Developer tools and engineering |
| Related skills | [`frontend-engineering`](../../skills/frontend-engineering/SKILL.md), [`software-architecture`](../../skills/software-architecture/SKILL.md), [`devops-automation`](../../skills/devops-automation/SKILL.md) |

## Main purpose

Builder.io's open-source SDKs/packages: a visual-CMS delivery layer — `@builder.io/sdk` (core fetch/render classes in `packages/core`), framework bindings (React/Next/Vue/Angular/Svelte...), personalization/context packages, CLI/create scaffolding, native (React Native) and Figma integration packages.

## Verified observations

### Technology stack and structure

- Nx/Yarn monorepo (`.yarnrc.yml`, `nx.json`): `packages/{core,admin-sdk,cli,create-builder.io,figma,native,personalization-utils,app-context,json-schema,gatsby,angular,android,...}` (verified subset incl. `core`, `cli`, `app-context`, `personalization-utils`). `packages/core/src/` contains `builder.class.ts` (+.test), `classes/`, `functions/`, `types/`, `typings/`, `url.ts` (+test), `polyfills/`, `sdk-version.ts` (verified). Examples: `next-js`, `next-js-app-router`, `angular-gen1/2`, `gatsby`, `material-ui`, `embed-starter-kit` (verified).

### Architecture

- **Core client (`packages/core/src/builder.class.ts`):** `Builder` class fetches content entries by model/API key (`getContent`, `getAllContent` in `functions/`), builds targeting/personalization queries (user attributes, A/B test variations) and resolves published-vs-preview drafts.
- **Content-as-JSON rendering:** Builder content is a tree of blocks (`types/` block/component definitions) rendered by framework components mapping block types to registered user components — visual editor output is data, your components are the renderer.
- **Personalization:** `packages/personalization-utils` + `app-context` model targeting cookies/attributes and variant selection consumed by `builder.class` targeting logic.
- **Generators/CLI:** `create-builder.io` + `cli` scaffold/push components; `json-schema` package publishes schemas for Builder models/content types.

### Implementation techniques and performance strategies

- Content delivery is cache-friendly CDN JSON — pages render statically where possible, preview via query params/drafts.
- Component registration is per-framework thin adapters over the shared core types — one content model, many renderers.
- Targeting evaluated at fetch time (attributes in query) keeps variants server-selectable without client JS.

### Security considerations

- API keys: public keys are embeddable, private keys never client-side (admin-sdk/server-only). Content HTML/URLs from the CMS must be treated as untrusted input in renderers (link sanitisation, no raw `dangerouslySetInnerHTML` for rich text without a sanitiser). See `SECURITY.md`.

### Testing methodology

Jest unit tests colocated in core (`builder.class.test.ts`, `url.test.ts` verified), per-framework example apps as integration fixtures (`examples/next-js-app-router` etc.), and Nx-driven per-package test targets.

## Design patterns discovered

- **Content-as-data rendering:** CMS blocks + registered components compose pages.
- **Framework adapters over one core:** types/logic shared, rendering local.
- **Fetch-time targeting:** personalization resolved during content fetch.

## Limitations and trade-offs

- Editor/SDK version coupling (registered component props evolve) needs schema discipline (`json-schema` package exists for this).
- Visual-CMS lock-in risk: content models/blocks export paths must be planned (JSON in/out).
- Framework package proliferation (gen1/gen2 Angular...) multiplies maintenance surface.

## Lessons learned

1. Store page structure as data (blocks) and keep renderer components yours — the CMS replaces layout, not code ownership.
2. Resolve personalization at the fetch/cache layer so variants stay CDN-cacheable per segment.
3. Publish JSON schemas for your content models so editor and code agree mechanically.

## Practical applications

Marketing/content sites needing visual editing over React/Next (or Vue/Angular) component stacks, with personalization.

## Recommendations (our guidance, not upstream claims)

- Register components with typed props + JSON schema; keep API keys scoped; snapshot content exports for portability.

## Important source links

- [README.md](https://github.com/BuilderIO/builder/blob/main/README.md)
- [SECURITY.md](https://github.com/BuilderIO/builder/blob/main/SECURITY.md)
- [packages/core/src/builder.class.ts](https://github.com/BuilderIO/builder/blob/main/packages/core/src/builder.class.ts)
- [packages/core/src/url.ts](https://github.com/BuilderIO/builder/blob/main/packages/core/src/url.ts)
- [packages/personalization-utils](https://github.com/BuilderIO/builder/tree/main/packages/personalization-utils)
- [examples/next-js-app-router](https://github.com/BuilderIO/builder/tree/main/examples/next-js-app-router)
