# Repository Analysis: strapi/strapi

| Field | Value |
| --- | --- |
| GitHub URL | https://github.com/strapi/strapi |
| Owner | Strapi |
| Branch inspected | `develop` (accessed 2027-01-01) |
| Availability | Active, not archived |
| License | See in-repo licence file(s) (GitHub API reports no SPDX identifier; community vs enterprise feature split exists — read in-repo terms before commercial use; do not assume MIT/Apache) |
| Primary languages | TypeScript, React |
| Category | Backend engineering |
| Related skills | [`backend-engineering`](../../skills/backend-engineering/SKILL.md), [`database-engineering`](../../skills/database-engineering/SKILL.md), [`api-development`](../../skills/api-development/SKILL.md), [`cybersecurity`](../../skills/cybersecurity/SKILL.md) |

## Main purpose

Strapi is a headless CMS (Node/TypeScript): content-type builder, React admin panel, REST + GraphQL APIs auto-generated from content schemas, media library, RBAC/permissions, and a plugin/provider ecosystem — self-hosted.

## Verified observations

### Technology stack and structure

- Yarn monorepo (`.yarnrc.yml`): `packages/{core,cli,plugins,providers,utils,generators,admin-test-utils}` (verified). `packages/core/` contains `admin/`, `content-manager/`, `content-type-builder/`, `content-releases/`, `core/`, `database/`, `email/`, `openapi/`, `permissions/`, `review-workflows/`, `upload/`, `data-transfer/`, `strapi/` (verified listing). Examples: `getstarted`, `kitchensink(-ts)` (verified `examples/`).

### Architecture

- **Content-type system:** schemas declared in `content-type-builder` (collections/single types, relations, components/dynamic zones) compile into database tables + auto REST/GraphQL endpoints (core `strapi` app factory + `database` layer).
- **Admin as a React app:** `packages/core/admin` ships the bundled admin panel (content-manager UI, media library, user/role management) served by the same Node server; plugins extend admin + server via lifecycle hooks.
- **Permissions engine:** `packages/core/permissions` + public/authenticated role policies gate every generated endpoint; content-releases/review-workflows (`packages/core/{content-releases,review-workflows}`) add editorial staging.
- **Providers:** email/upload/database providers are swappable packages (`packages/providers`), and the `openapi` package generates API docs from the content schema.

### Implementation techniques and performance strategies

- Generated CRUD + relational population (`?populate=`) avoids hand-writing endpoints per content type — the speed is in zero-boilerplate generation, not raw throughput.
- Database layer abstracts dialect (Postgres/MySQL/SQLite) so content schemas port across DBs.
- Admin/content-manager are build-once React bundles served statically — no per-request admin overhead.

### Security considerations

- Default admin creation/first-user flow and public-role permissions are the critical surfaces: disable unused public endpoints, rotate `APP_KEYS`/JWT secrets via env, and review upload provider config (local vs S3 public buckets). Follow upstream `SECURITY.md`/deployment docs for hosted deployments (CSP/frame headers for admin).

### Testing methodology

Jest/Vitest suites per core package, admin UI tests (`admin-test-utils`), e2e via `kitchensink` example apps (verified `examples/kitchensink*`), and content-type-builder schema tests.

## Design patterns discovered

- **Schema-generated APIs:** content models instantly become REST/GraphQL.
- **Provider substitution:** storage/email/DB via interfaces.
- **Editorial workflows as packages:** releases/review states modelled in core.

## Limitations and trade-offs

- Licence split (community vs enterprise features) is a procurement trap — verify which features your tier includes.
- Generated APIs encourage over-exposure (`populate` everything) unless permissions are modelled carefully.
- Admin bundle + plugins are a large upgrade surface; major versions need migration testing.

## Lessons learned

1. Generate endpoints from content schemas, but treat generated-permission defaults as guilty until configured.
2. Swap infrastructure via providers (upload/email/DB) behind interfaces — CMS longevity depends on it.
3. Model editorial process (draft/preview/release) in the platform, not in conventions.

## Practical applications

Content-driven products: marketing sites, docs/help centres, app backends needing non-technical editors + APIs.

## Recommendations (our guidance, not upstream claims)

- Start from `examples/getstarted`, lock public-role permissions down, put secrets in env, and use a private bucket + signed URLs if content is sensitive.

## Important source links

- [README.md](https://github.com/strapi/strapi/blob/develop/README.md)
- [packages/core/content-type-builder](https://github.com/strapi/strapi/tree/develop/packages/core/content-type-builder)
- [packages/core/permissions](https://github.com/strapi/strapi/tree/develop/packages/core/permissions)
- [packages/core/admin](https://github.com/strapi/strapi/tree/develop/packages/core/admin)
- [packages/core/database](https://github.com/strapi/strapi/tree/develop/packages/core/database)
- [examples/getstarted](https://github.com/strapi/strapi/tree/develop/examples/getstarted)
