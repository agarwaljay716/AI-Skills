// Original example for AI-Skills (nextjs-development skill).
// Pattern: Server Component fetches data server-side; the only client code
// shipped is the small interactive leaf. Check your installed Next.js
// version's docs for current caching APIs before adapting.
import { Suspense } from 'react';
import { notFound } from 'next/navigation';

type Product = { id: string; name: string; priceCents: number };

// Server-only data access (e.g. Prisma/Drizzle) — never import into client files.
async function getProduct(id: string) {
  // Replace with your real query; annotated Promise<Product | null>.
  return { id, name: 'Example widget', priceCents: 1299 } as Product;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProduct(id);
  return product ? { title: product.name } : { title: 'Not found' };
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();

  return (
    <main>
      <h1>{product.name}</h1>
      <p>{'$'}{(product.priceCents / 100).toFixed(2)}</p>
      {/* Slow region streams in without blocking the shell. */}
      <Suspense fallback={<p>Loading reviews…</p>}>
        <Reviews productId={product.id} />
      </Suspense>
      {/* Client leaf: serialisable props only. */}
      <AddToCartButton productId={product.id} />
    </main>
  );
}

async function Reviews({ productId }: { productId: string }) {
  void productId;
  return <p>Reviews for {productId} (server-rendered, streamed).</p>;
}

// Placeholder for a 'use client' component in a real app:
// 'use client';
// export function AddToCartButton({ productId }: { productId: string }) { ... }
declare function AddToCartButton(props: { productId: string }): JSX.Element;
