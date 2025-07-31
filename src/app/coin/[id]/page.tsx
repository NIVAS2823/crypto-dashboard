// src/app/coin/[id]/page.tsx

import { CoinDetailsClient } from '@/components/CoinDetailsClient';

// Use a local type definition that mirrors what Next.js is expecting.
// This is a direct response to the "Type '...' does not satisfy the constraint 'PageProps'" error.
type PageParams = {
  id: string;
};

// Define the full page props as a promise to satisfy the type checker.
// The `PageProps` type from the build error indicates `params` is a promise.
interface DynamicPageProps {
  params: Promise<PageParams>;
}

// Now, use this interface and `await` the params inside the function.
export default async function CoinDetailsPage({ params }: DynamicPageProps) {
  // Await the params object to get the resolved value.
  const { id } = await params;
  return <CoinDetailsClient id={id} />;
}