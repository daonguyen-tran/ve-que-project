import { describe, expect, it } from 'vitest';
import { joinAddressParts } from './accommodation-suggestion';

describe('joinAddressParts', () => {
  it('assemble les morceaux du plus précis au plus large', () => {
    expect(joinAddressParts(['20 Nguyễn Phúc Tần', 'An Hội', 'Hội An', 'Đà Nẵng'])).toBe(
      '20 Nguyễn Phúc Tần, An Hội, Hội An, Đà Nẵng',
    );
  });

  it('ignore les morceaux vides ou absents', () => {
    expect(joinAddressParts([undefined, ' ', 'Thái Phiên', null, 'Hội An'])).toBe(
      'Thái Phiên, Hội An',
    );
  });

  it('ne répète pas un lieu déjà cité, même écrit sans accents', () => {
    expect(joinAddressParts(['Cửa Đại', 'Hội An', 'Hoi An'])).toBe('Cửa Đại, Hội An');
  });

  it('renvoie une chaîne vide quand il ne reste rien', () => {
    expect(joinAddressParts([undefined, ''])).toBe('');
  });
});
