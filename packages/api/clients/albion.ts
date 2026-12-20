export type AlbionPriceResponse = {
  item_id: string;
  city: string;
  price: number;
  quality: number;
};

export type AlbionRegion = 'west' | 'east' | 'europe';

const REGION_BASE_URLS: Record<AlbionRegion, string> = {
  west: 'https://west.albion-online-data.com',
  east: 'https://east.albion-online-data.com',
  europe: 'https://europe.albion-online-data.com',
};

export type AlbionHistoryResponse = {
  location: string;
  item_id: string;
  quality: number;
  data: {
    item_count: number;
    avg_price: number;
    timestamp: string;
  }[];
};

export const fetchAlbionHistory = async (
  itemId: string, // 👈 Только один ID!
  region: AlbionRegion = 'europe',
  timeScale: number = 24
): Promise<AlbionHistoryResponse[]> => {
  const baseUrl = REGION_BASE_URLS[region];
  const url = `${baseUrl}/api/v2/stats/history/${itemId}.json?time-scale=${timeScale}`;

  const response = await fetch(url, {
    headers: {
      'Accept-Encoding': 'gzip',
    },
  });

  if (!response.ok) {
    throw new Error(`Albion API error: ${response.status} ${response.statusText}`);
  }

  return response.json();
};
