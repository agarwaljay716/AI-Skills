# Security

Controls distilled from the reference repositories' own security postures (each ships `SECURITY.md`/hardening code — verify upstream). Core principle: validate at trust boundaries, authorise per-object, least-privilege keys, secrets never in code/clients.

## Threat-model first

For every feature: actors, assets, trust boundaries, abuse cases (IDOR, injection, SSRF, auth bypass, data leak). Controls below map to boundaries.

## Authentication & authorisation

- Passwords/hashing via proven providers (Argon2id/bcrypt; Supabase Auth) — never home-roll crypto.
- JWT/OAuth: verify signature+issuer+audience+expiry; short-lived access, rotating refresh, revocation path.
- Object-level authZ on *every* resource access (owner/tenant check) — IDOR/BOLA is the top API bug class.
- Encode policy in the datastore where possible: Postgres RLS (Supabase), Hasura compiled row filters, Strapi role permissions — every path inherits it.
- Bypass keys (`service_role`, admin secrets) server-only; public anon keys safe only behind RLS.
- Rate-limit auth endpoints; generic API limits with `Retry-After`; audit sensitive actions immutably.

## Input, output, injection

- Validate server-side with schemas; reject unknown fields (`additionalProperties:false`, Zod `.strict()`, Nest whitelist pipe). Client validation = UX only.
- Parameterised queries only (Prisma/Drizzle builders); lint string-built raw SQL.
- Escape by default (JSX); sanitise rich HTML (DOMPurify) before raw-HTML sinks; CSP (no `unsafe-inline` where feasible), `nosniff`, HSTS, frame controls, `Referrer-Policy`.
- Server Actions/endpoints are public: Next.js adds Origin/Host CSRF checks — still authZ+validate inside.
- Uploads: server-side type/size checks, private storage + signed URLs, malware scan where needed.
- Errors: stable codes + request ids; never leak stacks/internals/secrets in logs.

## Sessions, headers, transport

- Cookies: `HttpOnly; Secure; SameSite`; CSRF tokens/Origin checks for cookie auth.
- CORS allowlists (never wildcard+credentials); `trustProxy` matching deployment (IP spoofing).
- TLS everywhere (HSTS); webhook signatures (HMAC) + replay/idempotency handling.

## Secrets & supply chain

- Secrets in env/secret-manager only; boot-time validation; rotation drills; pre-commit + CI secret scanning (gitleaks-style).
- Lockfiles committed; dependency audit gates; pin CI actions by SHA; OIDC trusted publishing (no long-lived npm tokens).
- Copy-first installs/registries/CLI `apply` execute as code — review diffs before applying (shadcn/ui model).
- Electron/desktop: `contextIsolation`, `sandbox`, `nodeIntegration=false`, strict CSP, process-isolated plugins (VS Code model).

## Data protection

- Encrypt in transit/at rest; field-level encryption for regulated PII; least-privilege DB roles per service.
- Backups with tested restores (PITR); retention + deletion honoured (soft-delete tombstones where required).

## Testing & operations

- AuthZ matrix tests (role × resource × operation), RLS tests as distinct DB users.
- SAST/DAST + dependency audit + secret scan in CI; ZAP baseline on staging; pen-test major launches.
- Incident playbook: contain → eradicate → recover → disclose → learn (postmortem with regression tests).

## Reference evidence

- Supabase RLS/key model: https://github.com/supabase/supabase/blob/master/SECURITY.md
- Next.js CSRF for Server Actions: https://github.com/vercel/next.js/tree/canary/packages/next/src/server
- React taint tracking (RSC): https://github.com/facebook/react/blob/main/packages/react/src/ReactTaint.js
- VS Code Electron hardening: https://github.com/microsoft/vscode/tree/main/src/vs/code
- Fastify schema validation boundary: https://github.com/fastify/fastify/blob/main/SECURITY.md

## Related

- [cybersecurity skill](../skills/cybersecurity/SKILL.md) · [backend-architectures guide](../architecture-patterns/backend-architectures.md)
