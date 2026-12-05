import { describe, expect, it } from 'vitest';
import { distanceKm, flightDuration, focusZoom, MAX_FLIGHT_S, MIN_FLIGHT_S } from './flight';

const SAIGON = { lat: 10.7769, lng: 106.7009 };
const HANOI = { lat: 21.0285, lng: 105.8542 };
const HOI_AN = { lat: 15.8801, lng: 108.338 };
const DA_NANG = { lat: 16.0544, lng: 108.2022 };

describe('distanceKm', () => {
  it('mesure à vol d’oiseau', () => {
    expect(distanceKm(SAIGON, HANOI)).toBeCloseTo(1_140, -1);
    expect(distanceKm(HOI_AN, DA_NANG)).toBeCloseTo(24, 0);
    expect(distanceKm(HOI_AN, HOI_AN)).toBe(0);
  });
});

describe('flightDuration', () => {
  it('reste entre ses bornes', () => {
    expect(flightDuration(0)).toBe(MIN_FLIGHT_S);
    expect(flightDuration(-5)).toBe(MIN_FLIGHT_S);
    expect(flightDuration(20_000)).toBe(MAX_FLIGHT_S);
  });

  it('s’allonge avec la distance, sans jamais faire attendre', () => {
    const nearby = flightDuration(0.5);
    const city = flightDuration(distanceKm(HOI_AN, DA_NANG));
    const country = flightDuration(distanceKm(SAIGON, HANOI));
    expect(nearby).toBeLessThan(city);
    expect(city).toBeLessThan(country);
    expect(country).toBeLessThanOrEqual(1.8);
  });
});

describe('focusZoom', () => {
  it('montre une étape avec sa ville, un lieu précis de près', () => {
    expect(focusZoom('stop', 6)).toBe(12);
    expect(focusZoom('idea', 6)).toBe(15);
    expect(focusZoom('lodging', 13)).toBe(15);
  });

  it('ne dézoome jamais', () => {
    expect(focusZoom('stop', 16)).toBe(16);
  });
});
