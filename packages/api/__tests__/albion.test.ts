// packages/api/__tests__/albion.test.ts

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fetchAlbionHistory } from '../clients/albion';

describe('fetchAlbionHistory', () => {
  const mockItemId = 'T8_MEAT';
  const mockRegion = 'europe';
  const mockTimeScale = 24;

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('✅ успешно возвращает исторические данные', async () => {
    const mockData = [
      { location: 'Fort Sterling', item_id: 'T8_MEAT', quality: 1, data: [{ avg_price: 500 }] },
    ];
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockData,
    });

    const result = await fetchAlbionHistory(mockItemId, mockRegion, mockTimeScale);

    expect(result).toEqual(mockData);
    expect(fetch).toHaveBeenCalledWith(
      'https://europe.albion-online-data.com/api/v2/stats/history/T8_MEAT.json?time-scale=24',
      expect.any(Object)
    );
  });

  it('✅ выбрасывает ошибку при 404 (или другом неудачном статусе)', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      statusText: 'Not Found',
    });

    await expect(fetchAlbionHistory(mockItemId)).rejects.toThrow('Albion API error: 404 Not Found');
  });

  it('✅ пробрасывает ошибку сети (нет интернета)', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('Network error'));

    await expect(fetchAlbionHistory(mockItemId)).rejects.toThrow('Network error');
  });

  it('✅ возвращает пустой массив, если API вернул []', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [],
    });

    const result = await fetchAlbionHistory(mockItemId);
    expect(result).toEqual([]);
  });

  it('✅ формирует правильный URL для разных регионов', async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => [] });

    await fetchAlbionHistory(mockItemId, 'west', mockTimeScale);
    expect(fetch).toHaveBeenCalledWith(
      'https://west.albion-online-data.com/api/v2/stats/history/T8_MEAT.json?time-scale=24',
      expect.any(Object)
    );

    await fetchAlbionHistory(mockItemId, 'east', mockTimeScale);
    expect(fetch).toHaveBeenCalledWith(
      'https://east.albion-online-data.com/api/v2/stats/history/T8_MEAT.json?time-scale=24',
      expect.any(Object)
    );
  });

  it('✅ правильно передаёт параметр time-scale', async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => [] });

    await fetchAlbionHistory(mockItemId, mockRegion, 1);
    expect(fetch).toHaveBeenCalledWith(
      'https://europe.albion-online-data.com/api/v2/stats/history/T8_MEAT.json?time-scale=1',
      expect.any(Object)
    );

    await fetchAlbionHistory(mockItemId, mockRegion, 6);
    expect(fetch).toHaveBeenCalledWith(
      'https://europe.albion-online-data.com/api/v2/stats/history/T8_MEAT.json?time-scale=6',
      expect.any(Object)
    );
  });

  it('✅ использует дефолтные параметры, если их не передали', async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => [] });

    await fetchAlbionHistory(mockItemId);
    expect(fetch).toHaveBeenCalledWith(
      'https://europe.albion-online-data.com/api/v2/stats/history/T8_MEAT.json?time-scale=24',
      expect.any(Object)
    );
  });
});
