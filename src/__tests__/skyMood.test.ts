import { skyMood } from '@/domain/skyMood';
import { shownSkyColour, SKY_COLOUR_COPY, SKY_COLOUR_LIST, SKY_COLOURS } from '@/domain/skyColours';

describe('skyMood', () => {
  it('is deepest around midnight', () => {
    expect(skyMood(0)).toEqual(skyMood(23));
    expect(skyMood(0).band).toBe(1);
  });

  it('is purple at dusk and blends into the night', () => {
    const dusk = skyMood(18);
    const late = skyMood(20.5);
    expect(dusk.top).not.toBe(skyMood(0).top);
    expect(late.top).not.toBe(dusk.top);
    expect(late.top).not.toBe(skyMood(0).top);
  });

  it('lightens towards dawn', () => {
    expect(skyMood(5.9).floor).not.toBe(skyMood(2).floor);
  });

  it('keeps the night palette in the daytime and wraps hours', () => {
    expect(skyMood(12)).toEqual(skyMood(0));
    expect(skyMood(24 + 18)).toEqual(skyMood(18));
  });

  it('returns valid hex colours', () => {
    for (let h = 0; h < 24; h += 0.5) {
      const m = skyMood(h);
      for (const c of [m.top, m.mid, m.floor]) expect(c).toMatch(/^#[0-9A-F]{6}$/);
    }
  });
});

describe('sky colours', () => {
  it('keeps Indigo as the default sky', () => {
    expect(skyMood(0)).toEqual(skyMood(0, 'indigo'));
    expect(skyMood(0).top).toBe('#141436');
  });

  it('gives each colourway its own sky and nebula, at every hour', () => {
    for (const id of SKY_COLOUR_LIST) {
      for (let h = 0; h < 24; h += 0.5) {
        const m = skyMood(h, id);
        for (const c of [m.top, m.mid, m.floor]) expect(c).toMatch(/^#[0-9A-F]{6}$/);
        for (const rgb of Object.values(m.gas)) {
          expect(rgb).toHaveLength(3);
          for (const v of rgb) expect(v >= 0 && v <= 1).toBe(true);
        }
      }
      if (id !== 'indigo') expect(skyMood(0, id).mid).not.toBe(skyMood(0).mid);
    }
  });

  it('only Indigo is free, and Plus colours fall back to Indigo without Plus', () => {
    expect(SKY_COLOURS.indigo.plus).toBe(false);
    for (const id of SKY_COLOUR_LIST.filter((c) => c !== 'indigo')) {
      expect(SKY_COLOURS[id].plus).toBe(true);
      expect(shownSkyColour(id, false)).toBe('indigo');
      expect(shownSkyColour(id, true)).toBe(id);
    }
    expect(shownSkyColour('indigo', false)).toBe('indigo');
    expect(shownSkyColour('sunset', true)).toBe('indigo');
    expect(shownSkyColour(undefined, true)).toBe('indigo');
  });

  it('has words for every colourway', () => {
    for (const id of SKY_COLOUR_LIST) expect(SKY_COLOUR_COPY[id].label.length).toBeGreaterThan(0);
  });
});
