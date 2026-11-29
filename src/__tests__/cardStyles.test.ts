import { CARD_STYLE_COPY, CARD_STYLE_LIST, CARD_STYLES, canShareStyle, isCardStyle } from '@/domain/cardStyles';
import { isPlusFeature, PLUS_FEATURES } from '@/domain/plus';

describe('card styles', () => {
  it('keeps the Night card free and the others for Plus', () => {
    expect(canShareStyle('night', false)).toBe(true);
    expect(canShareStyle('foil', false)).toBe(false);
    expect(canShareStyle('chart', false)).toBe(false);
    for (const id of CARD_STYLE_LIST) expect(canShareStyle(id, true)).toBe(true);
  });

  it('has words, valid colours and a swatch for every style', () => {
    const hex = /^#[0-9A-F]{6}$/;
    for (const id of CARD_STYLE_LIST) {
      const look = CARD_STYLES[id];
      expect(CARD_STYLE_COPY[id].label.length).toBeGreaterThan(0);
      for (const c of [look.ground, look.shade, look.ink, look.muted, look.accent, look.starCore, look.glow, ...look.swatch])
        expect(c).toMatch(hex);
      expect(look.backdrop >= 0 && look.backdrop <= 1).toBe(true);
    }
    expect(isCardStyle('foil')).toBe(true);
    expect(isCardStyle('neon')).toBe(false);
  });

  it('has a Plus page entry for card styles and sky colours', () => {
    expect(isPlusFeature('cardStyles')).toBe(true);
    expect(isPlusFeature('skyColours')).toBe(true);
    expect(PLUS_FEATURES.cardStyles.title.length).toBeGreaterThan(0);
  });
});
