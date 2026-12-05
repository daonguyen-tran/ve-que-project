import 'leaflet/dist/leaflet.css';
import '../map.css';
import type L from 'leaflet';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet';
import { googleMapsUrl, type GeoPoint } from '@ve-que/domain';
import type { GeocodingResult } from '@/infrastructure/geocoding/geocoder';
import { t } from '@/shared/i18n';
import { focusZoom } from '../flight';
import {
  boundsOf,
  locatedPlaces,
  VIETNAM_BOUNDS,
  type MapModel,
  type PlaceTone,
} from '../map-model';
import { searchZoom } from '../search-zoom';
import { flyToArea, flyToPoint } from './fly';
import { markerIcon, pickIcon } from './markers';
import { PlaceLinks } from './PlaceLinks';

/*
 * Carte Leaflet + OpenStreetMap (F-4.1, F-4.2). Ce module est chargé à la demande (import
 * différé) : Leaflet et ses styles ne pèsent rien tant qu'on n'ouvre pas la carte.
 */

export const OSM_TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
export const OSM_ATTRIBUTION =
  '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a>';

const toLatLng = (point: GeoPoint): L.LatLngExpression => [point.lat, point.lng];

export default function PlacesMap({
  model,
  focusedId,
  onFocus,
  searchPin,
}: {
  model: MapModel;
  focusedId: string | null;
  onFocus: (id: string | null) => void;
  /** Adresse trouvée par la recherche : repère provisoire, qui n'est pas un lieu du voyage. */
  searchPin: GeocodingResult | null;
}) {
  const located = useMemo(() => locatedPlaces(model), [model]);
  const tones = useMemo(
    () => new Map(located.map((place) => [place.id, place.tone] as const)),
    [located],
  );
  const markers = useRef(new Map<string, L.Marker>());

  return (
    <MapContainer
      className="vq-map h-full w-full"
      bounds={toBounds(boundsOf(located.map((place) => place.point)) ?? VIETNAM_BOUNDS)}
      boundsOptions={{ padding: [40, 40], maxZoom: 15 }}
      zoomSnap={0.5}
    >
      <TileLayer url={OSM_TILES} attribution={OSM_ATTRIBUTION} maxZoom={19} />
      <FitToPlaces points={located.map((place) => place.point)} />
      <FollowContainerSize />
      {searchPin && <SearchPinMarker key={searchPin.label} result={searchPin} />}
      {model.routes.map((route) => (
        <Polyline
          key={route.id}
          positions={[toLatLng(route.from), toLatLng(route.to)]}
          // `className` doit être passé à la création : `pathOptions` passe par setStyle(),
          // qui ignore les classes.
          className={`vq-route vq-route--${route.style}`}
          interactive={false}
        />
      ))}
      {located.map((place) => (
        <Marker
          key={place.id}
          position={toLatLng(place.point)}
          icon={markerIcon(place, place.id === focusedId)}
          title={place.title}
          ref={(marker) => {
            if (marker) markers.current.set(place.id, marker);
            else markers.current.delete(place.id);
          }}
          eventHandlers={{
            popupopen: () => onFocus(place.id),
            popupclose: () => onFocus(null),
          }}
        >
          {/*
           * `autoPan` coupé : la carte vole déjà jusqu'au repère (`FlyToFocused`). Sinon la
           * bulle, en s'ouvrant, décalerait la carte d'un coup et interromprait le vol.
           */}
          <Popup autoPan={false}>
            <div className="flex min-w-44 flex-col gap-1">
              <strong className="text-ink text-[15px] leading-snug">{place.title}</strong>
              <span className="text-muted text-[13px]">{place.subtitle}</span>
              <PlaceLinks place={place} className="mt-1.5" />
            </div>
          </Popup>
        </Marker>
      ))}
      {/*
       * Après les repères : leurs effets (ajout à la carte) passent avant celui-ci, sinon un
       * repère qui vient d'apparaître ne pourrait pas encore ouvrir sa bulle.
       */}
      <FlyToFocused
        focusedId={focusedId}
        markers={markers}
        tones={tones}
        placesKey={located.map((place) => place.id).join(',')}
      />
    </MapContainer>
  );
}

function toBounds([southWest, northEast]: [GeoPoint, GeoPoint]): L.LatLngBoundsExpression {
  return [toLatLng(southWest), toLatLng(northEast)] as L.LatLngBoundsExpression;
}

/**
 * Recadre quand la zone change (tout le voyage ↔ une ville), en volant jusqu'à la nouvelle
 * zone. La clé ne dépend que des positions : ouvrir une bulle ou rafraîchir les données ne
 * fait pas bouger la vue.
 *
 * Au premier affichage, pas de vol : la carte est déjà créée sur ce cadrage.
 */
function FitToPlaces({ points }: { points: GeoPoint[] }) {
  const map = useMap();
  const key = points.map((point) => `${point.lat},${point.lng}`).join(';');
  const firstKey = useRef(key);
  useEffect(() => {
    const bounds = boundsOf(points) ?? VIETNAM_BOUNDS;
    const options = { padding: [40, 40] as L.PointTuple, maxZoom: 15 };
    if (key === firstKey.current) map.fitBounds(toBounds(bounds), { ...options, animate: false });
    else flyToArea(map, bounds, options);
    // La carte a pu être créée dans un conteneur qui n'avait pas encore sa taille finale.
    const timer = setTimeout(() => map.invalidateSize(), 200);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` résume `points`.
  }, [map, key]);
  return null;
}

/**
 * Repère du lieu ou de l'adresse cherchés : la carte s'y rend, à un zoom adapté (une ville
 * en entier, une adresse de près, voir `searchZoom`), et ouvre sa bulle.
 */
function SearchPinMarker({ result }: { result: GeocodingResult }) {
  const map = useMap();
  const marker = useRef<L.Marker>(null);
  useEffect(() => {
    flyToPoint(map, result.point, searchZoom(result));
    // Bulle ouverte tout de suite : sans `autoPan`, elle suit le repère pendant le vol.
    marker.current?.openPopup();
  }, [map, result]);
  const mapsUrl = googleMapsUrl({ address: '', vietnamese: '', location: result.point });
  return (
    <Marker ref={marker} position={toLatLng(result.point)} icon={pickIcon} title={result.label}>
      <Popup autoPan={false}>
        <div className="flex min-w-44 flex-col gap-1.5">
          <span className="text-ink text-sm leading-snug">{result.label}</span>
          {mapsUrl && (
            <a
              href={mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="text-laque text-sm font-medium no-underline"
            >
              {t.map.openInGoogleMaps}
            </a>
          )}
        </div>
      </Popup>
    </Marker>
  );
}

/**
 * Leaflet calcule sa taille une fois : quand le cadre change (plein écran, rotation de
 * l'écran), il faut la lui faire remesurer, sinon des tuiles manquent sur les bords.
 */
function FollowContainerSize() {
  const map = useMap();
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize({ pan: false }));
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  return null;
}

/**
 * Choisir un lieu (dans la liste, dans la recherche, ou en touchant son repère) fait voler la
 * carte jusqu'à lui et ouvre sa bulle. La bulle s'ouvre au départ et suit le repère pendant le
 * vol : on voit tout de suite où l'on va.
 */
function FlyToFocused({
  focusedId,
  markers,
  tones,
  placesKey,
}: {
  focusedId: string | null;
  markers: RefObject<Map<string, L.Marker>>;
  /** Sorte de chaque lieu : une étape se montre de moins près qu'une adresse (`focusZoom`). */
  tones: ReadonlyMap<string, PlaceTone>;
  /**
   * Lieux affichés. Un lieu choisi dans la recherche peut être dans une autre zone : son
   * repère n'existe qu'après le changement de zone, d'où ce second déclencheur.
   */
  placesKey: string;
}) {
  const map = useMap();
  useEffect(() => {
    const marker = focusedId ? markers.current.get(focusedId) : undefined;
    if (!marker || !focusedId) return;
    const { lat, lng } = marker.getLatLng();
    flyToPoint(map, { lat, lng }, focusZoom(tones.get(focusedId) ?? 'idea', map.getZoom()));
    if (!marker.isPopupOpen()) marker.openPopup();
    // `tones` suit les lieux affichés : il ne change qu'avec eux (`placesKey`), sans relancer
    // de vol quand les données sont rafraîchies.
  }, [map, markers, focusedId, placesKey, tones]);
  return null;
}
