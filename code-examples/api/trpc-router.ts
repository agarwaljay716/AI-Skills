// Original example for AI-Skills (api-development skill).
// Pattern: tRPC router — Zod validates input at the procedure boundary,
// middleware authenticates, and the router TYPE becomes the client API
// (zero codegen). Requires: @trpc/server, zod.
import { initTRPC, TRPCError } from '@trpc/server';
import { z } from 'zod';

type Ctx = { user: { id: string } | null };

const t = initTRPC.context<Ctx>().create();

const requireUser = t.middleware(({ ctx, next }) => {
  if (!ctx.user) throw new TRPCError({ code: 'UNAUTHORIZED' });
  return next({ ctx: { user: ctx.user } });
});

export const publicProcedure = t.procedure;
export const protectedProcedure = t.procedure.use(requireUser);

const PostSchema = z.object({ id: z.string().uuid(), title: z.string() });

export const appRouter = t.router({
  getPost: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .output(PostSchema)
    .query(async ({ input }) => {
      // Replace with your DB call; throw NOT_FOUND when missing.
      return { id: input.id, title: 'Example post' };
    }),

  createPost: protectedProcedure
    .input(z.object({ title: z.string().min(1).max(200) }))
    .output(PostSchema)
    .mutation(async ({ ctx, input }) => {
      // Object-level ownership: author is always the session user, never input.
      return { id: crypto.randomUUID(), title: `${input.title} (by ${ctx.user.id})` };
    }),
});

export type AppRouter = typeof appRouter;
