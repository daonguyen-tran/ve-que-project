import type { GeoPoint } from '@ve-que/domain';
import type { PlaceTone } from './map-model';

/*
 * Vol de la carte d'un point à un autre (ADR 0017) : règles pures, sans Leaflet, testées à
 * part. Les fonctions qui pilotent Leaflet sont dans `components/fly.ts`.
 */

/** Rayon moyen de la Terre, en km. */
const EARTH_RADIUS_KM = 6371;

/**
 * Distance à vol d'oiseau entre deux points, en km (formule de haversine).
 *
 * On ne peut pas soustraire des latitudes et longitudes comme des coordonnées planes : un
 * degré de longitude rétrécit vers les pôles. La haversine calcule l'angle au centre de la
 * Terre entre les deux points, puis la longueur de l'arc correspondant.
 */
export function distanceKm(a: GeoPoint, b: GeoPoint): number {
  const rad = (degrees: number) => (degrees * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Bornes de la durée d'un vol, en secondes. */
export const MIN_FLIGHT_S = 0.8;
export const MAX_FLIGHT_S = 1.8;

/**
 * Durée du vol selon la distance : assez longue pour suivre le trajet, jamais au point de
 * faire attendre.
 *
 * Elle croît comme le **logarithme** de la distance : passer de 1 à 10 km ajoute autant que
 * de 100 à 1 000 km. Une distance dix fois plus grande ne se vit pas comme dix fois plus
 * longue, et Leaflet dézoome pendant les grands vols, ce qui les raccourcit à l'écran.
 * Repères : rue voisine ≈ 0,9 s, Hội An → Đà Nẵng (30 km) ≈ 1,2 s, Sài Gòn → Hà Nội ≈ 1,7 s.
 */
export function flightDuration(km: number): number {
  const seconds = MIN_FLIGHT_S + 0.3 * Math.log10(1 + Math.max(0, km));
  return Math.min(MAX_FLIGHT_S, seconds);
}

/**
 * Zoom d'arrivée sur un lieu choisi : une étape se montre avec sa ville autour (12), un lieu
 * précis (idée, hébergement, activité) de près (15). On ne dézoome jamais : si l'on regarde
 * déjà de plus près, on garde ce zoom.
 */
export function focusZoom(tone: PlaceTone, currentZoom: number): number {
  return Math.max(currentZoom, tone === 'stop' ? 12 : 15);
}
