import { afterEach, describe, expect, it, vi } from 'vitest';
import { createPhotonAccommodationSearch } from './photon-accommodation-search';

afterEach(() => vi.unstubAllGlobals());

/** Extrait d'une vraie réponse de Photon pour « homestay » près de Hội An. */
const RESPONSE = {
  type: 'FeatureCollection',
  features: [
    {
      properties: {
        osm_type: 'N',
        osm_id: 1,
        osm_value: 'hotel',
        name: 'Homestay The Corner',
        housenumber: '20',
        street: 'Nguyễn Phúc Tần',
        locality: 'An Hội',
        district: 'Hội An',
        city: 'Đà Nẵng',
        countrycode: 'VN',
      },
    },
    {
      properties: {
        osm_type: 'N',
        osm_id: 2,
        osm_value: 'guest_house',
        name: 'Homestay Basil',
        housenumber: '188',
        street: 'Nguyễn Chí Thanh',
        district: 'Hội An Tây',
        city: 'Hoi An',
        countrycode: 'VN',
      },
    },
    // Sans nom : écarté.
    {
      properties: {
        osm_type: 'N',
        osm_id: 3,
        osm_value: 'hostel',
        street: 'Đinh Tiên Hoàng',
        countrycode: 'VN',
      },
    },
    // Hors du Vietnam (le rectangle de recherche déborde sur les pays voisins) : écarté.
    {
      properties: {
        osm_type: 'N',
        osm_id: 4,
        osm_value: 'hotel',
        name: 'Hotel Lao',
        countrycode: 'LA',
      },
    },
  ],
};

function stubFetch() {
  const fetchMock = vi.fn(async () => new Response(JSON.stringify(RESPONSE), { status: 200 }));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

const requestedUrl = (fetchMock: ReturnType<typeof stubFetch>) =>
  new URL(String((fetchMock.mock.calls[0] as unknown[])[0]));

describe('createPhotonAccommodationSearch', () => {
  it('renvoie le nom et l’adresse en vietnamien des hébergements nommés au Vietnam', async () => {
    stubFetch();
    const results = await createPhotonAccommodationSearch().search('homestay', null);
    expect(results).toEqual([
      {
        key: 'online:N1',
        name: 'Homestay The Corner',
        address: '20 Nguyễn Phúc Tần, An Hội, Hội An, Đà Nẵng',
        kind: 'hotel',
      },
      {
        key: 'online:N2',
        name: 'Homestay Basil',
        address: '188 Nguyễn Chí Thanh, Hội An Tây, Hoi An',
        kind: 'guest_house',
      },
    ]);
  });

  it('ne cherche que des hébergements, au Vietnam, avec les noms locaux', async () => {
    const fetchMock = stubFetch();
    await createPhotonAccommodationSearch().search('villa', null);
    const url = requestedUrl(fetchMock);
    expect(url.searchParams.getAll('osm_tag')).toEqual([
      'tourism:hotel',
      'tourism:guest_house',
      'tourism:hostel',
      'tourism:motel',
      'tourism:apartment',
    ]);
    expect(url.searchParams.get('lang')).toBe('default');
    expect(url.searchParams.get('bbox')).toBe('102.1,8.3,109.6,23.4');
    // Sans position d'étape, aucun biais.
    expect(url.searchParams.has('lat')).toBe(false);
  });

  it('privilégie les hébergements proches de l’étape quand sa position est connue', async () => {
    const fetchMock = stubFetch();
    await createPhotonAccommodationSearch().search('villa', { lat: 15.88, lng: 108.338 });
    const url = requestedUrl(fetchMock);
    expect(url.searchParams.get('lat')).toBe('15.88');
    expect(url.searchParams.get('lon')).toBe('108.338');
    expect(url.searchParams.get('zoom')).toBe('14');
    expect(url.searchParams.get('location_bias_scale')).toBe('0.1');
  });

  it('signale une réponse en erreur', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('', { status: 503 })),
    );
    await expect(createPhotonAccommodationSearch().search('villa', null)).rejects.toThrow('503');
  });
});
