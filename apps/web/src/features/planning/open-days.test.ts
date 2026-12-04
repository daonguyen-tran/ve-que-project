import { describe, expect, it } from 'vitest';
import { toLocalDate as d } from '@ve-que/domain';
import { readOpenDays, toggleOpenDay } from './open-days';

const today = [d('2027-07-12')];

describe('readOpenDays', () => {
  it('sans paramètre, ouvre les jours par défaut (aujourd’hui)', () => {
    expect([...readOpenDays(new URLSearchParams(), today)]).toEqual(['2027-07-12']);
  });

  it('avec le paramètre, suit le choix de l’utilisateur, même « tout replié »', () => {
    expect([...readOpenDays(new URLSearchParams('ouverts=2027-07-13'), today)]).toEqual([
      '2027-07-13',
    ]);
    expect(readOpenDays(new URLSearchParams('ouverts='), today).size).toBe(0);
  });

  it('ignore ce qui n’est pas une date', () => {
    expect([
      ...readOpenDays(new URLSearchParams('ouverts=hier,2027-07-13,2027-13-40'), []),
    ]).toEqual(['2027-07-13']);
  });
});

describe('toggleOpenDay', () => {
  it('ferme le jour ouvert par défaut', () => {
    const next = toggleOpenDay(new URLSearchParams(), today, d('2027-07-12'));
    expect(next.get('ouverts')).toBe('');
  });

  it('ajoute un jour en gardant l’ordre des dates et les autres paramètres', () => {
    const next = toggleOpenDay(new URLSearchParams('vue=carte'), today, d('2027-07-11'));
    expect(next.get('ouverts')).toBe('2027-07-11,2027-07-12');
    expect(next.get('vue')).toBe('carte');
  });
});
