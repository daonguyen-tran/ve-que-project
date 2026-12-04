import {
  joinAddressParts,
  type AccommodationSuggestion,
  type AccommodationSuggestionKind,
  type GeoPoint,
} from '@ve-que/domain';

/**
 * Recherche d'hébergements en ligne, au fil de la frappe du nom (ADR 0012).
 *
 * Interface (port) + adaptateur, comme `OnlineLocalitySearch` : l'appli ne dépend pas de
 * Photon, qu'on pourra remplacer sans toucher aux écrans.
 */
export interface OnlineAccommodationSearch {
  /**
   * @param near position de l'étape : les hébergements proches passent en tête. Sans position,
   *   on cherche dans tout le Vietnam.
   */
  search(
    query: string,
    near: GeoPoint | null,
    signal?: AbortSignal,
  ): Promise<AccommodationSuggestion[]>;
}

/** Rectangle englobant le Vietnam (ouest, sud, est, nord), îles comprises. */
const VIETNAM_BBOX = '102.1,8.3,109.6,23.4';

/**
 * Valeurs OpenStreetMap `tourism=*` retenues comme hébergements. Les campings, refuges et
 * chalets sont exclus : ils ne correspondent pas à ce voyage.
 */
const ACCOMMODATION_TAGS: Record<string, AccommodationSuggestionKind> = {
  hotel: 'hotel',
  guest_house: 'guest_house',
  hostel: 'hostel',
  motel: 'motel',
  apartment: 'apartment',
};

/*
 * Réglage du biais de position (paramètres Photon) :
 * - `zoom` : rayon de la zone privilégiée, comme le zoom d'une carte (14 ≈ une ville moyenne) ;
 * - `location_bias_scale` : entre 0 et 1, part laissée à la notoriété du lieu face à la
 *   distance. Une valeur basse fait passer les hébergements de l'étape avant les plus connus
 *   du pays, ce qu'on veut ici (testé sur Hội An en décembre 2026).
 */
const BIAS_ZOOM = '14';
const BIAS_SCALE = '0.1';

/** Réponse de Photon (GeoJSON), limitée aux champs utilisés. */
interface PhotonResponse {
  features: Array<{
    properties: {
      osm_type?: string;
      osm_id?: number;
      osm_value?: string;
      name?: string;
      countrycode?: string;
      housenumber?: string;
      street?: string;
      locality?: string;
      district?: string;
      city?: string;
    };
  }>;
}

type PhotonProperties = PhotonResponse['features'][number]['properties'];

/**
 * Adresse d'un résultat Photon, dans l'ordre vietnamien : numéro et rue, puis quartier,
 * arrondissement (ou ancienne ville), ville. Le code postal et le pays sont omis : inutiles
 * pour la montrer à un chauffeur.
 */
export function photonAddress(properties: PhotonProperties): string {
  const street = [properties.housenumber, properties.street].filter(Boolean).join(' ');
  return joinAddressParts([street, properties.locality, properties.district, properties.city]);
}

/**
 * Adaptateur Photon (komoot), géocodeur libre fondé sur OpenStreetMap, déjà utilisé pour le nom
 * des étapes (ADR 0009). Mêmes règles de politesse envers le serveur public, appliquées par
 * l'appelant (`useOnlineSearch`) : 3 lettres minimum, 300 ms d'attente, requête annulée.
 *
 * `lang=default` renvoie les noms tels qu'enregistrés sur place : l'adresse arrive en
 * vietnamien, avec ses accents (« Nguyễn Phúc Tần »), plutôt qu'en traduction approximative.
 */
export function createPhotonAccommodationSearch(
  baseUrl = 'https://photon.komoot.io/api/',
): OnlineAccommodationSearch {
  return {
    async search(query, near, signal) {
      const params = new URLSearchParams({
        q: query,
        limit: '8',
        lang: 'default',
        bbox: VIETNAM_BBOX,
      });
      // Photon combine les filtres `osm_tag` répétés par un « ou ».
      for (const value of Object.keys(ACCOMMODATION_TAGS))
        params.append('osm_tag', `tourism:${value}`);
      if (near) {
        params.set('lat', String(near.lat));
        params.set('lon', String(near.lng));
        params.set('zoom', BIAS_ZOOM);
        params.set('location_bias_scale', BIAS_SCALE);
      }

      const response = await fetch(`${baseUrl}?${params}`, {
        signal,
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) throw new Error(`Photon : ${response.status}`);
      const body = (await response.json()) as PhotonResponse;

      return body.features.flatMap(({ properties }) => {
        const kind = ACCOMMODATION_TAGS[properties.osm_value ?? ''];
        const name = properties.name?.trim();
        // Sans nom, une suggestion n'aide pas à remplir le champ « Nom » : on l'écarte.
        if (!kind || !name || properties.countrycode !== 'VN') return [];
        return [
          {
            key: `online:${properties.osm_type ?? ''}${properties.osm_id ?? name}`,
            name,
            address: photonAddress(properties),
            kind,
          },
        ];
      });
    },
  };
}

export const photonAccommodationSearch = createPhotonAccommodationSearch();
