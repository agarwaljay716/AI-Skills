# Skill: testing-debugging

## Skill description

Prove behaviour with the cheapest reliable test at the right level, and debug systematically: reproduce → isolate → hypothesise → verify. Covers unit/component/integration/e2e/a11y/visual/performance testing, fixtures, and debugging workflows for UI, API, DB, and build failures.

## When to activate

- Writing tests for any feature, fixing flaky/broken behaviour, or investigating incidents.
- Setting up CI quality gates (lint/format/type/test/a11y/budget).
- Debugging hydration, race, cache, or build issues.

## Core concepts

- **Test pyramid (pragmatic):** many fast unit tests (pure logic), fewer integration tests (real DB/HTTP boundaries), few e2e journeys (critical paths on production build). Inverted pyramids (all e2e) are slow and flaky.
- **Test behaviour, not implementation:** query UI by role/label, assert domain outcomes; implementation-coupled tests break on refactors without catching bugs.
- **Determinism:** control clocks, randomness, network, and data fixtures; time-travel/fake timers where timing is the subject.

## Technical explanations

### Component test (Testing Library)

```tsx
test('validates email before submit', async () => {
  render(<SignupForm />);
  await userEvent.type(screen.getByLabelText(/email/i), 'nope');
  await userEvent.click(screen.getByRole('button', { name: /create account/i }));
  expect(await screen.findByRole('alert')).toHaveTextContent(/valid email/i);
});
```

### API integration test (real DB via testcontainers)

```ts
test('RLS: users only see own posts', async () => {
  const alice = await signInAs('alice');
  const res = await alice.get('/posts?author=eq.bob');
  expect(res.status).toBe(200);
  expect(await res.json()).toEqual([]); // policy filters, not 403 theatre
});
```

### Debugging loop

1. Reproduce minimally (smallest input/route that fails).
2. Bisect: version/state/data — change one variable at a time.
3. Inspect boundaries: network payloads, query plans, bundle contents, logs with request ids.
4. Fix root cause; add regression test that fails without the fix.

## Architecture patterns

- **Fixture projects per environment:** shadcn/ui `packages/tests/fixtures` model (next/vite/remix/no-framework) — integrations catch what units can't.
- **RuleTester-style harnesses:** ESLint/Biome/Mantine shared test utilities (`@mantine-tests`) make hundreds of cases cheap to express.
- **Visual regression:** Storybook/Chromatic-style screenshots per component × theme × state (drei, Radix) — with tolerance settings documented.
- **Contract snapshots:** OpenAPI/schema diffs, package-export snapshots, query-plan snapshots.

## Practical implementation techniques

- Mock at boundaries (network/MSW, clocks), never mock your own domain logic.
- Seed data builders/factories over copy-pasted fixtures; truncate/reseed DB per suite.
- Parallelise suites; shard e2e in CI; cache test installs (Turbo/pnpm store).
- Flaky-test policy: quarantine with issue + owner within 24h; never retry-blindly forever.

## Best practices

- Lint/format/typecheck as part of “tests” in CI (Biome or ESLint+Prettier; pin versions).
- Coverage as a floor for domain logic, not a target to game; prioritise auth/payments/data paths.
- Production-like CI: same Node/pnpm versions, real DB services, production build for e2e.

## Common mistakes

- Testing implementation details (internal state, CSS classes) instead of user-visible behaviour.
- `sleep()` waits and interdependent e2e tests; shared mutable state between tests.
- Mocking the DB with in-memory substitutes for RLS/migration behaviour (false confidence).
- Debugging by adding logs everywhere instead of bisecting/reproducing.

## Performance considerations

- Fast feedback locally: watch mode, filtered runs (`-t pattern`), unit-first loop; e2e nightly/full on merge.
- Perf tests: Lighthouse CI budgets + bundle diffs on PRs (see performance skill).

## Security considerations

- Negative tests are security tests: unauthenticated, wrong-owner, malformed-input, oversized-payload cases per endpoint.
- Secret scanning + dependency audit + SAST as CI gates (see cybersecurity skill).

## Relevant GitHub references

- ESLint RuleTester: https://github.com/eslint/eslint — [analysis](../../repositories/developer-tools/eslint.md)
- Radix (axe + Playwright): https://github.com/radix-ui/primitives — [analysis](../../repositories/ui-ux/radix-primitives.md)
- Supabase e2e/RLS patterns: https://github.com/supabase/supabase — [analysis](../../repositories/backend/supabase.md)
- Turborepo/examples fixtures: https://github.com/vercel/turborepo — [analysis](../../repositories/developer-tools/turborepo.md)

## Further learning resources

- [`testing/README.md`](../../testing/README.md), Testing Library/Playwright/Vitest docs.
