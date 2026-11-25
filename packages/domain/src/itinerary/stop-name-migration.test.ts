import { describe, expect, it } from 'vitest';
import { preferredLocalityName } from '../localities/locality';
import { adoptVietnameseStopNames } from './stop-name-migration';

describe('noms vietnamiens des étapes', () => {
  it('préfère le nom vietnamien d’une suggestion, sinon son nom usuel', () => {
    expect(preferredLocalityName({ name: 'Hoi An', vietnameseName: ' Hội An ' })).toBe('Hội An');
    expect(preferredLocalityName({ name: 'Plage Bãi Sao', vietnameseName: '' })).toBe(
      'Plage Bãi Sao',
    );
  });

  it('recopie le nom vietnamien d’une étape dans son nom, et vide le second nom', () => {
    const place = { address: '', location: null };
    const [withVi, withoutVi] = adoptVietnameseStopNames([
      { id: 'a', name: 'Hoi An', place: { ...place, vietnamese: 'Hội An' } },
      { id: 'b', name: 'Village de Bà Nội', place: { ...place, vietnamese: '' } },
    ]);
    expect(withVi).toMatchObject({ name: 'Hội An', place: { vietnamese: '' } });
    expect(withoutVi).toMatchObject({ name: 'Village de Bà Nội', place: { vietnamese: '' } });
  });
});
