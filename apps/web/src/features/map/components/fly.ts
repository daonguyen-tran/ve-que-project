import type L from 'leaflet';
import type { GeoPoint } from '@ve-que/domain';
import { distanceKm, flightDuration } from '../flight';

/*
 * Déplacements animés de la carte (ADR 0017) : au lieu de sauter d'un endroit à l'autre, la
 * carte « vole » (`flyTo` de Leaflet : elle dézoome, glisse, puis rezoome, comme un avion qui
 * prend de l'altitude), pendant une durée qui dépend de la distance (`flightDuration`).
 *
 * Mouvement réduit demandé par le système : pas de vol, la carte se place directement.
 *
 * Un nouveau vol interrompt celui en cours (Leaflet arrête l'animation précédente) : quand la
 * zone change et qu'un lieu est choisi en même temps, c'est le dernier demandé qui l'emporte.
 */

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const centerOf = (map: L.Map): GeoPoint => {
  const { lat, lng } = map.getCenter();
  return { lat, lng };
};

/** Vole jusqu'à un point, au zoom demandé. */
export function flyToPoint(map: L.Map, point: GeoPoint, zoom: number) {
  const target: L.LatLngTuple = [point.lat, point.lng];
  if (prefersReducedMotion()) {
    map.setView(target, zoom, { animate: false });
    return;
  }
  map.flyTo(target, zoom, { duration: flightDuration(distanceKm(centerOf(map), point)) });
}

/** Vole jusqu'à montrer toute une zone (une ville, tout le voyage). */
export function flyToArea(
  map: L.Map,
  [southWest, northEast]: [GeoPoint, GeoPoint],
  options: { padding: L.PointTuple; maxZoom: number },
) {
  const bounds: L.LatLngBoundsExpression = [
    [southWest.lat, southWest.lng],
    [northEast.lat, northEast.lng],
  ];
  if (prefersReducedMotion()) {
    map.fitBounds(bounds, { ...options, animate: false });
    return;
  }
  const middle = {
    lat: (southWest.lat + northEast.lat) / 2,
    lng: (southWest.lng + northEast.lng) / 2,
  };
  map.flyToBounds(bounds, {
    ...options,
    duration: flightDuration(distanceKm(centerOf(map), middle)),
  });
}
