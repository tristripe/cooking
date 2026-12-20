// app/api/prices/route.ts

import { NextResponse } from 'next/server';
import { fetchAllPrices } from '@albion-type/api/server/fetchAllPrices';

export async function GET() {
  try {
    const prices = await fetchAllPrices();

    return NextResponse.json(prices, {
      headers: {
        'Cache-Control': 's-maxage=3600, stale-while-revalidate',
      },
    });
  } catch (error) {
    console.error('Failed to fetch prices:', error);
    return NextResponse.json(
      { error: 'Failed to fetch prices' },
      { status: 500 }
    );
  }
}
