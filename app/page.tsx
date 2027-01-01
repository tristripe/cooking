// app/page.tsx
//
// SSR-поток цен (спека market-prices): prefetch под тем же ключом, который
// читает клиентский хук (pricesQuery), → dehydrate → HydrationBoundary.
// Никакой бизнес-логики, только композиция.

import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import { PageLayout } from '@albion-type/components/templates';
import { RecipeTable } from '@albion-type/components/organisms';
import { pricesQuery } from '@albion-type/api/pricesQuery';
import { DEFAULT_CITY } from '@albion-type/data/cities';

export default async function Home() {
  const queryClient = new QueryClient();

  await queryClient.prefetchQuery(pricesQuery(DEFAULT_CITY));

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PageLayout>
        <RecipeTable />
      </PageLayout>
    </HydrationBoundary>
  );
}
