# Skill: cybersecurity

## Skill description

Secure applications end-to-end: threat-model first, then controls across auth, input handling, data, dependencies, and deployment — validating at trust boundaries, least-privilege everywhere, secrets out of code, and auditability built in. (Patterns distilled from the reference repositories' own security postures; see [`security/README.md`](../../security/README.md).)

## When to activate

- Any auth, payments, user-data, file-upload, or public-API feature.
- Security review, incident response (contain → eradicate → learn), or compliance work.
- Adding dependencies, CI/CD, or third-party integrations.

## Core concepts

- **Trust boundaries:** everything crossing process/network/user-input boundaries is hostile until validated. Client-side validation is UX; server-side validation is security.
- **Authorisation in depth:** authenticate (who) then authorise per-object (may they touch *this* row?) — IDOR/BOLA is the dominant API vulnerability class; encode policy in DB (RLS) or compiled filters (Hasura) where possible so no path forgets it.
- **Least privilege:** scoped tokens/keys/DB roles; public anon keys are safe only behind RLS; bypass keys (`service_role`) never reach clients.

## Technical explanations

### Server Action / endpoint hardening checklist

```ts
async function deletePost(formData: FormData) {
  'use server';
  const session = await requireSession();          // authN
  const id = PostIdSchema.parse(formData.get('id')); // validate (Zod)
  await assertCanDelete(session.user, id);          // object-level authZ
  await db.post.delete({ where: { id } });
  await auditLog({ actor: session.user.id, action: 'post.delete', target: id });
}
```
Next.js Server Actions add Origin/Host CSRF checks; that complements — never replaces — authZ inside.

### Output & injection safety

- Parameterised queries only (Prisma/Drizzle builders); lint raw-SQL string building.
- Escape by default (JSX/text); sanitise rich HTML (DOMPurify) before any raw-HTML sink; CSP without `unsafe-inline` where feasible.
- OpenAPI/GraphQL field allowlists; reject unknown input fields (`additionalProperties:false`, Zod `.strict()`, Nest `whitelist` pipe).

## Architecture patterns

- **Policy in the datastore:** Postgres RLS (Supabase), Hasura row filters compiled to SQL, Strapi role permissions — one policy, all access paths.
- **Short-lived scoped tokens:** JWTs with audience/issuer/expiry, rotating refresh, immediate revocation path for sensitive ops; step-up auth for payments/admin.
- **Secrets management:** env/secret-manager only, boot-time validation, rotation drills; `.gitignore` + pre-commit secret scanning (gitleaks-style, as in Prisma repo) in CI.
- **Supply-chain hygiene:** lockfiles committed, `npm audit`/Dependabot, pinned CI actions by SHA, SBOM where required; treat copy-first component installs and registry `apply` flows as code execution (review diffs).

## Practical implementation techniques

- Passwords: Argon2id/bcrypt via auth provider (Supabase Auth/Hasura JWT) — never roll your own hashing.
- Cookies: `HttpOnly; Secure; SameSite=Lax/Strict`; CSRF tokens or same-site+Origin checks for cookie auth.
- Rate-limit auth endpoints (login, reset, OTP) + generic API limits; exponential backoff/lockout.
- Uploads: type/size validation server-side, AV scan where needed, private storage + signed URLs by default.
- Errors: stable codes, no stack/internal leakage; log request ids for correlation without logging secrets/PII.

## Best practices

- Threat-model new features (actors, assets, boundaries, abuse cases) before building.
- Security headers centrally: CSP, HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, frame controls (`frame-ancestors`).
- Audit-log sensitive actions (auth, admin, payments, exports) immutably.
- Patch cadence: criticals within days; subscribe to upstream `SECURITY.md`/advisories (reference repos all ship them).

## Common mistakes

- Client-only validation; trusting roles/ids from the client; mass assignment.
- Secrets in git/client bundles/`NEXT_PUBLIC_*`; wildcard CORS with credentials.
- `dangerouslySetInnerHTML` on unsanitised CMS/user content; raw SQL interpolation.
- Disabling RLS/CSP “for debugging” and shipping it; over-privileged DB users.

## Performance considerations

- Security controls at boot/edge (compiled schemas/serializers, header middleware) keep hot paths fast; avoid per-request crypto beyond token verification caching.

## Testing guidance

- AuthZ matrix tests (role × resource × operation) in CI; RLS tests as distinct DB users.
- DAST/SAST in CI (CodeQL-style), dependency audit gates, secret scanning on every PR.
- OWASP ZAP baseline scans for staging; pen-test before major launches.

## Relevant GitHub references

- Supabase RLS model: https://github.com/supabase/supabase — [analysis](../../repositories/backend/supabase.md)
- Next.js CSRF/actions: https://github.com/vercel/next.js — [analysis](../../repositories/frontend/next.js.md)
- React taint: https://github.com/facebook/react — [analysis](../../repositories/frontend/react.md)
- VS Code Electron hardening: https://github.com/microsoft/vscode — [analysis](../../repositories/developer-tools/vscode.md)
- Fastify validation: https://github.com/fastify/fastify — [analysis](../../repositories/backend/fastify.md)

## Further learning resources

- [`security/README.md`](../../security/README.md), OWASP Top 10 + ASVS, individual repos' `SECURITY.md` files.
