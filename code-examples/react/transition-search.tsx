// Original example for AI-Skills (react-development skill).
// Pattern: urgent input stays responsive; expensive results update in a
// transition so React keeps showing the previous list (no flicker).
// Requires: react >= 18. Type-check with your app's tsconfig.
import { useDeferredValue, useState, useTransition } from 'react';

type Product = { id: string; name: string };

function filterProducts(products: Product[], query: string): Product[] {
  const q = query.trim().toLowerCase();
  if (!q) return products;
  return products.filter((p) => p.name.toLowerCase().includes(q));
}

export function ProductSearch({ products }: { products: Product[] }) {
  const [query, setQuery] = useState('');
  const [isPending, startTransition] = useTransition();
  const deferredQuery = useDeferredValue(query);

  const results = filterProducts(products, deferredQuery);

  return (
    <section>
      {/* Input updates urgently (sync lane); filtering is deferred. */}
      <input
        value={query}
        onChange={(e) => {
          const next = e.target.value;
          startTransition(() => setQuery(next));
        }}
        placeholder="Search products"
        aria-label="Search products"
      />
      <ul aria-busy={isPending || deferredQuery !== query}>
        {results.map((p) => (
          <li key={p.id}>{p.name}</li>
        ))}
      </ul>
      {results.length === 0 && <p>No products match “{deferredQuery}”.</p>}
    </section>
  );
}
