import { useMemo, type ComponentRef, type Ref } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, StyleSheet, Text, View, type TextStyle } from 'react-native';
import Svg, {
  ClipPath,
  Defs,
  G,
  Line,
  LinearGradient,
  RadialGradient,
  Rect,
  Stop,
  Circle,
} from 'react-native-svg';

import { useSvgId } from '@/components/art/svgId';
import { starColor } from '@/components/sky/StarChartView';
import { cardSky, NAME_WIDTH as NAME_W } from '@/domain/cardSky';
import { CARD_SIZE, CARD_WORDMARK, cardFigures, type CardShape, type CardSummary } from '@/domain/skyCard';
import type { StarChart } from '@/domain/starChart';
import { CARD_STYLES, FOIL_STOPS, type CardStyleId } from '@/domain/cardStyles';
import type { SkyColourId } from '@/domain/skyColours';
import { cardBackdrop } from '@/features/share/cardBackdrop';
import { useLanguage } from '@/i18n/LocaleProvider';
import { scriptType } from '@/i18n/script';
import { fontFamily, NIGHT_PALETTES } from '@/theme/tokens';

export type CardView = ComponentRef<typeof View>;

type Props = {
  ref?: Ref<CardView>;
  shape: CardShape;
  /** Width on screen in points. Everything inside scales with it. */
  width: number;
  /** The reader's star chart, as the Sky lays it out. Null while it loads. */
  chart: StarChart | null;
  /** First night of the period, or null for all time. Books finished before it are drawn fainter. */
  from: string | null;
  summary: CardSummary;
  /** "November 2026" or "All my nights". */
  period: string;
  showTitles: boolean;
  /** The card's look. Night is free; the others are Plus (checked by the caller). */
  cardStyle?: CardStyleId;
  /** The colour of the night behind a Night card. */
  skyColour?: SkyColourId;
};

/** Where things sit on each shape, in the card's own 360-wide units. */
const LAYOUT = {
  story: {
    head: 46,
    title: 22,
    // Without titles the sky takes the room they would have used.
    sky: { top: 100, height: 304, tall: 376 },
    minZoom: 0.45,
    number: 29,
    titlesGap: 74,
    mark: 610,
  },
  square: {
    head: 26,
    title: 17,
    sky: { top: 70, height: 178, tall: 178 },
    // The square's sky is short: it crops a big sky sooner, so the stars keep their room.
    minZoom: 0.6,
    number: 24,
    titlesGap: 54,
    mark: 334,
  },
} as const;

const W = 360;

/**
 * The reader's sky as a picture to share, the way the Sky screen shows it:
 * deep space in the night's indigo and plum, their finished books as stars
 * joined into the constellations of their reading paths, with room between
 * them. A few numbers, and the book titles only if they turn them on. The
 * stars are vectors and the space behind them a still image, so the card can
 * be captured as a picture on any phone. Always a night card, whatever the
 * app's own theme: in the reader's colour of the night, or in one of the
 * Plus styles (gold foil, a printed star chart), see `cardStyles.ts`.
 */
export function SkyCard({
  ref,
  shape,
  width,
  chart,
  from,
  summary,
  period,
  showTitles,
  cardStyle = 'night',
  skyColour = 'indigo',
}: Props) {
  const { t } = useTranslation();
  const language = useLanguage();
  // A Night card takes the ground and labels of the reader's colour of the night.
  const look =
    cardStyle === 'night'
      ? { ...CARD_STYLES.night, ground: NIGHT_PALETTES[skyColour].night, muted: NIGHT_PALETTES[skyColour].mist }
      : CARD_STYLES[cardStyle];
  const L = LAYOUT[shape];
  const H = CARD_SIZE[shape].height;
  const k = width / W;
  const height = H * k;
  const withTitles = showTitles && summary.titles.length > 0;
  const skyBox = {
    x: 0,
    y: L.sky.top,
    w: W,
    h: withTitles ? L.sky.height : L.sky.tall,
  };
  const figuresTop = skyBox.y + skyBox.h + 12;
  const titlesTop = figuresTop + L.titlesGap;

  const glow = useSvgId('cgl');
  const clip = useSvgId('ccp');
  const floor = useSvgId('cfl');
  const ceiling = useSvgId('cce');
  const vignette = useSvgId('cvg');
  const foil = useSvgId('cfo');

  const backdrop = useMemo(
    () => (look.backdrop > 0 ? cardBackdrop(shape, skyColour) : null),
    [shape, skyColour, look.backdrop],
  );
  const line = look.line === 'foil' ? `url(#${foil})` : look.line;
  const sky = useMemo(
    () => (chart ? cardSky(chart, skyBox, from, L.minZoom) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [chart, from, skyBox.y, skyBox.h, L.minZoom],
  );
  const stars = sky?.stars ?? [];

  const figures = cardFigures(summary);
  const st = (style: TextStyle): TextStyle => style;
  // Translated words follow their script's type rules; book titles and the wordmark keep Latin tracking.
  const tr = (style: TextStyle): TextStyle => scriptType(style, language.script);

  return (
    <View
      ref={ref}
      collapsable={false}
      accessible
      accessibilityRole="image"
      accessibilityLabel={t('share.a11yCard', {
        period,
        figures: figures.map((f) => `${f.value} ${f.unit}`).join(t('common.listSeparator')),
      })}
      style={{ width, height, backgroundColor: look.ground, overflow: 'hidden' }}>
      {backdrop ? (
        <Image
          source={{ uri: backdrop }}
          style={[StyleSheet.absoluteFill, { opacity: look.backdrop }]}
          resizeMode="stretch"
        />
      ) : null}
      <Svg width={width} height={height} viewBox={`0 0 ${W} ${H}`} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id={glow} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={look.glow} stopOpacity={0.9} />
            <Stop offset="0.25" stopColor={look.glow} stopOpacity={0.35} />
            <Stop offset="1" stopColor={look.glow} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id={vignette} cx="50%" cy="42%" r="75%">
            <Stop offset="0.55" stopColor={look.shade} stopOpacity={0} />
            <Stop offset="1" stopColor={look.shade} stopOpacity={0.55 * look.shadeStrength} />
          </RadialGradient>
          <LinearGradient id={floor} x1="0" y1={figuresTop - 30} x2="0" y2={H} gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={look.ground} stopOpacity={0} />
            <Stop offset="0.45" stopColor={look.ground} stopOpacity={0.55 * look.shadeStrength} />
            <Stop offset="1" stopColor={look.ground} stopOpacity={0.8 * look.shadeStrength} />
          </LinearGradient>
          <LinearGradient id={ceiling} x1="0" y1="0" x2="0" y2={skyBox.y} gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={look.ground} stopOpacity={0.55 * look.shadeStrength} />
            <Stop offset="1" stopColor={look.ground} stopOpacity={0} />
          </LinearGradient>
          <LinearGradient id={foil} x1="0" y1="0" x2={W} y2={H} gradientUnits="userSpaceOnUse">
            {FOIL_STOPS.map(([offset, color]) => (
              <Stop key={offset} offset={offset} stopColor={color} />
            ))}
          </LinearGradient>
          <ClipPath id={clip}>
            <Rect x={skyBox.x} y={skyBox.y - 18} width={skyBox.w} height={skyBox.h + 30} />
          </ClipPath>
        </Defs>

        {backdrop ? null : <Rect x={0} y={0} width={W} height={H} fill={look.ground} />}
        <Rect x={0} y={0} width={W} height={H} fill={`url(#${vignette})`} />
        {/* The heading, numbers and titles sit on quieter, darker sky. */}
        <Rect x={0} y={0} width={W} height={skyBox.y} fill={`url(#${ceiling})`} />
        <Rect x={0} y={figuresTop - 30} width={W} height={H - figuresTop + 30} fill={`url(#${floor})`} />

        <G clipPath={`url(#${clip})`}>
          {sky?.threads.map((th) => {
            const o = (th.joined ? 0.7 : 0.3) * th.fog;
            return (
              <G key={th.key}>
                {th.joined ? (
                  <Line
                    x1={th.ax}
                    y1={th.ay}
                    x2={th.bx}
                    y2={th.by}
                    stroke={line}
                    strokeOpacity={0.06 * th.fog}
                    strokeWidth={5}
                    strokeLinecap="round"
                  />
                ) : null}
                <Line
                  x1={th.ax}
                  y1={th.ay}
                  x2={th.bx}
                  y2={th.by}
                  stroke={line}
                  strokeOpacity={look.line === 'foil' ? Math.min(1, o * 1.3) : o}
                  strokeWidth={th.joined ? 1.1 : 0.8}
                  strokeLinecap="round"
                  strokeDasharray={th.joined ? undefined : '2 4'}
                />
              </G>
            );
          })}
          {stars.map((s) => {
            const color = s.light > 0 ? (look.star === 'natural' ? starColor(s.warmth, 0) : look.star) : look.muted;
            const f = s.fog * (s.old ? 0.4 : 1);
            const core = s.light > 0 ? (0.45 + 0.55 * s.light) * f : 0.45 * f;
            const halo = s.r * (s.newest ? 7.5 : 5.5);
            const ray = s.r * 4.2;
            return (
              <G key={s.key}>
                {s.light > 0 ? (
                  <Circle
                    cx={s.x}
                    cy={s.y}
                    r={halo}
                    fill={`url(#${glow})`}
                    // The glow takes the star's own colour through a coloured disc under it.
                    opacity={0.5 * s.light * f * look.glowStrength}
                  />
                ) : null}
                {s.light > 0 ? (
                  <Circle
                    cx={s.x}
                    cy={s.y}
                    r={halo * 0.55}
                    fill={color}
                    opacity={0.1 * s.light * f * look.glowStrength}
                  />
                ) : null}
                {s.finished ? (
                  <G opacity={0.35 * f}>
                    <Line x1={s.x - ray} y1={s.y} x2={s.x + ray} y2={s.y} stroke={color} strokeWidth={0.6} />
                    <Line x1={s.x} y1={s.y - ray} x2={s.x} y2={s.y + ray} stroke={color} strokeWidth={0.6} />
                  </G>
                ) : null}
                {s.light > 0 ? (
                  <>
                    <Circle cx={s.x} cy={s.y} r={s.r} fill={color} opacity={core} />
                    <Circle cx={s.x} cy={s.y} r={s.r * 0.42} fill={look.starCore} opacity={core} />
                  </>
                ) : (
                  <Circle
                    cx={s.x}
                    cy={s.y}
                    r={s.r}
                    fill="none"
                    stroke={look.ink}
                    strokeOpacity={0.5 * core}
                    strokeWidth={0.9}
                  />
                )}
              </G>
            );
          })}
        </G>

        {look.frame ? (
          <G>
            {/* Two fine rules, close to the edge so they clear the wordmark. */}
            <Rect x={7} y={7} width={W - 14} height={H - 14} fill="none" stroke={look.frame} strokeWidth={0.9} opacity={0.8} />
            <Rect x={10.5} y={10.5} width={W - 21} height={H - 21} fill="none" stroke={look.frame} strokeWidth={0.4} opacity={0.6} />
          </G>
        ) : null}
      </Svg>

      {sky?.names.map((n) => (
        <View
          key={n.key}
          style={[
            styles.abs,
            styles.center,
            {
              left: (n.x - NAME_W / 2) * k,
              top: (n.y - 8) * k,
              width: NAME_W * k,
              opacity: n.fog * (n.complete ? 0.95 : 0.7),
            },
          ]}>
          <Text
            allowFontScaling={false}
            numberOfLines={2}
            style={st({
              fontFamily: fontFamily.serifItalic,
              fontSize: (n.complete ? 12.5 : 11) * k,
              lineHeight: (n.complete ? 16 : 14) * k,
              letterSpacing: 0.3 * k,
              textAlign: 'center',
              color: n.complete ? look.ink : look.muted,
            })}>
            {n.title}
          </Text>
        </View>
      ))}

      <View style={[styles.abs, { left: 24 * k, top: L.head * k, right: 96 * k }]}>
        <Text
          allowFontScaling={false}
          style={tr({ ...label, fontSize: 10 * k, letterSpacing: 3.2 * k, color: look.muted })}>
          {t('share.cardHeading')}
        </Text>
        <Text
          allowFontScaling={false}
          numberOfLines={1}
          style={tr({
            ...heading,
            fontSize: L.title * k,
            letterSpacing: L.title * 0.2 * k,
            marginTop: 6 * k,
            color: look.ink,
          })}>
          {period}
        </Text>
      </View>

      {chart && !stars.length ? (
        <View
          style={[styles.abs, styles.center, { left: 0, right: 0, top: (skyBox.y + skyBox.h * 0.42) * k }]}>
          <Text
            allowFontScaling={false}
            style={tr({ ...label, fontSize: 11 * k, letterSpacing: 3 * k, color: look.muted })}>
            {t('share.firstStarWaiting')}
          </Text>
        </View>
      ) : null}

      <View
        style={[
          styles.abs,
          styles.figures,
          { left: 24 * k, right: 24 * k, top: figuresTop * k, gap: 10 * k },
        ]}>
        {figures.map((f) => (
          <View key={f.unit} style={{ flex: f.unit.length > 9 ? 1.35 : 1 }}>
            <Text
              allowFontScaling={false}
              style={st({
                fontFamily: fontFamily.light,
                fontSize: L.number * k,
                lineHeight: L.number * 1.2 * k,
                letterSpacing: 1 * k,
                color: look.ink,
              })}>
              {f.value}
            </Text>
            <Text
              allowFontScaling={false}
              numberOfLines={language.script === 'latin' ? 1 : 2}
              style={tr({
                ...label,
                fontSize: 9 * k,
                letterSpacing: 1.8 * k,
                marginTop: 2 * k,
                color: look.muted,
              })}>
              {f.unit}
            </Text>
          </View>
        ))}
      </View>

      {withTitles ? (
        shape === 'story' ? (
          <View style={[styles.abs, { left: 24 * k, right: 24 * k, top: titlesTop * k, gap: 6 * k }]}>
            {summary.titles.map((title) => (
              <View key={title} style={styles.titleRow}>
                <View
                  style={{
                    width: 4 * k,
                    height: 4 * k,
                    borderRadius: 2 * k,
                    marginRight: 10 * k,
                    backgroundColor: look.accent,
                  }}
                />
                <Text
                  allowFontScaling={false}
                  numberOfLines={1}
                  style={st({
                    ...heading,
                    flex: 1,
                    fontSize: 10.5 * k,
                    letterSpacing: 2 * k,
                    color: look.ink,
                  })}>
                  {title}
                </Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={[styles.abs, { left: 24 * k, right: 24 * k, top: titlesTop * k }]}>
            <Text
              allowFontScaling={false}
              numberOfLines={1}
              style={st({ ...heading, fontSize: 9.5 * k, letterSpacing: 1.8 * k, color: look.ink })}>
              {summary.titles.join('  ·  ')}
            </Text>
          </View>
        )
      ) : null}

      <View style={[styles.abs, styles.center, { left: 0, right: 0, top: L.mark * k }]}>
        <Text
          allowFontScaling={false}
          style={st({
            ...heading,
            fontSize: 11 * k,
            letterSpacing: 6 * k,
            // Letter spacing trails the last letter; this keeps the word centred.
            paddingLeft: 6 * k,
            color: look.ink,
            opacity: 0.85,
          })}>
          {CARD_WORDMARK}
        </Text>
      </View>
    </View>
  );
}

const label: TextStyle = { fontFamily: fontFamily.body, textTransform: 'uppercase' };
const heading: TextStyle = { fontFamily: fontFamily.bold, textTransform: 'uppercase' };

const styles = StyleSheet.create({
  abs: { position: 'absolute' },
  center: { alignItems: 'center' },
  figures: { flexDirection: 'row', justifyContent: 'space-between' },
  titleRow: { flexDirection: 'row', alignItems: 'center' },
});
