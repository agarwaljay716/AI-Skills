// Original example for AI-Skills (cybersecurity skill).
// Pattern: a Next.js Server Action hardened end-to-end — authenticate,
// validate with Zod (.strict semantics), authorise the specific object,
// audit-log, and never trust client-supplied ids/roles.
// Requires: next (framework CSRF Origin/Host checks come built-in), zod.
// NOTE: illustrative — adapt names to your auth/db helpers.
import { z } from 'zod';

const DeletePostInput = z.object({ postId: z.string().uuid() }).strict();

type Session = { user: { id: string; role: 'member' | 'admin' } };

declare function requireSession(): Promise<Session>; // throws when unauthenticated
declare function getPostOwnerId(postId: string): Promise<string | null>;
declare function deletePostRow(postId: string): Promise<void>;
declare function auditLog(entry: Record<string, unknown>): Promise<void>;

export async function deletePost(formData: FormData) {
  'use server';

  // 1) AuthN — who is calling?
  const session = await requireSession();

  // 2) Validate — shape/types/ranges; unknown fields rejected.
  const { postId } = DeletePostInput.parse({ postId: formData.get('postId') });

  // 3) Object-level authZ — may THIS user delete THIS post? (IDOR guard)
  const ownerId = await getPostOwnerId(postId);
  const isOwner = ownerId === session.user.id;
  const isAdmin = session.user.role === 'admin';
  if (!ownerId || (!isOwner && !isAdmin)) {
    throw new Error('Not found'); // do not leak existence of others' posts
  }

  // 4) Act + audit.
  await deletePostRow(postId);
  await auditLog({
    actor: session.user.id,
    action: 'post.delete',
    target: postId,
    at: new Date().toISOString(),
  });
}
