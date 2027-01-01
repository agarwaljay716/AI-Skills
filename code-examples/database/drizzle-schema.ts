// Original example for AI-Skills (database-engineering skill).
// Pattern: Drizzle schema-as-TypeScript with relations + indexes; the same
// definitions feed Drizzle Kit migrations. Requires: drizzle-orm.
import {
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  index,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: text('email').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (t) => [uniqueIndex('users_email_unique').on(t.email)]);

export const posts = pgTable('posts', {
  id: serial('id').primaryKey(),
  authorId: integer('author_id')
    .notNull()
    .references(() => users.id),
  title: text('title').notNull(),
  deletedAt: timestamp('deleted_at'), // soft-delete tombstone
}, (t) => [
  index('posts_author_idx').on(t.authorId), // every FK indexed
  index('posts_created_idx').on(t.createdAt), // cursor-pagination ordering
]);

export const usersRelations = relations(users, ({ many }) => ({
  posts: many(posts),
}));

export const postsRelations = relations(posts, ({ one }) => ({
  author: one(users, { fields: [posts.authorId], references: [users.id] }),
}));

// Query example (parameterised, joins batched — no N+1):
// const rows = await db.query.posts.findMany({
//   columns: { id: true, title: true },          // select only what you need
//   where: eq(posts.authorId, userId),
//   with: { author: { columns: { email: true } } },
//   orderBy: (p, { desc }) => [desc(p.createdAt)],
//   limit: 20,
// });
