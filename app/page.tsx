// app/page.tsx

import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import { PageLayout } from '@albion-type/components/templates';
import { RecipeTable } from '@albion-type/components/organisms';
import { getInitialPrices } from '@albion-type/api'; // 👈 Импорт из общего пакета

export default async function Home() {
  const queryClient = new QueryClient();

  // ✅ Получаем данные (объект)
  const initialPrices = await getInitialPrices();

  // ✅ Передаём данные в React Query
  await queryClient.prefetchQuery({
    queryKey: ['prices'],
    queryFn: () => initialPrices,
  });


  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PageLayout>
        <RecipeTable initialPrices={initialPrices} />
      </PageLayout>
    </HydrationBoundary>
  );
}
