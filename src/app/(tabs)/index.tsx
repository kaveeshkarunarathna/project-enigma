import { router, useIsFocused } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import {
  GestureDetector,
  useCompetingGestures,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
  useTapGesture,
} from 'react-native-gesture-handler';
import Animated, {
  Easing,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  cancelAnimation,
  withDecay,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { IconButton } from '@/components/IconButton';
import { Glass } from '@/components/Glass';
import { BarcodeIcon, ExportIcon, GearIcon, LampIcon, XIcon } from '@/components/icons';
import { Rise } from '@/components/motion/Rise';
import { Pressable } from '@/components/Pressable';
import { SupporterStar } from '@/components/SupporterStar';
import { TAB_BAR_SPACE } from '@/components/Screen';
import { Atmosphere, Vignette } from '@/components/sky/Atmosphere';
import { DepthClouds, NearMotes } from '@/components/sky/DepthClouds';
import { BookStar } from '@/components/sky/BookStar';
import { Constellation } from '@/components/sky/Constellation';
import { ConstellationCloseUp } from '@/components/sky/ConstellationCloseUp';
import { Ignite } from '@/components/sky/Ignite';
import { cameraNow, SkyScene } from '@/components/sky/SkyScene';
import type { ChartFocus } from '@/components/sky/StarChartView';
import { WeekStrip } from '@/components/sky/WeekStrip';
import { Text } from '@/components/Text';
import { findClassic } from '@/content/classics';
import { currentBook, listBooks, type Book } from '@/data/books';
import { lastBackupAt } from '@/data/backup';
import { useDb } from '@/data/DataProvider';
import { useLiveQuery } from '@/data/live';
import { paceSessions, skyStats } from '@/data/sessions';
import { backupDue, daysSinceBackup } from '@/domain/backup';
import { weekMessage } from '@/domain/moonlog';
import { finishLine, readingPace, type Pace } from '@/domain/pace';
import { pathProgress } from '@/domain/paths';
import { bookCompletion, litBeads, ringSize, starBrightness } from '@/domain/progress';
import {
  cameraFor,
  hitScene,
  homeCamera,
  layoutScene,
  SCENE_PITCH_LIMIT,
  type SceneCamera,
} from '@/domain/scene';
import {
  homeConstellation,
  type ChartConstellation,
  type ChartStar,
  type StarChart,
} from '@/domain/starChart';
import {
  closeUpScale,
  hitProjected,
  orbitRadius,
  PITCH_LIMIT,
  project,
  REST_PITCH,
  solidOfBox,
} from '@/domain/orbit';
import { skyMood } from '@/domain/skyMood';
import { addDays } from '@/domain/time';
import { bookCaption } from '@/features/books/format';
import { useThisWeek } from '@/features/moonlog/useMoonLog';
import { useTonightsPath } from '@/features/paths/useTonightsPath';
import { useSupporter } from '@/features/purchases/supporter';
import { useStarChart } from '@/features/sky/useStarChart';
import { SKY_CLOUDS } from '@/features/sky/look';
import { FirstSteps } from '@/features/welcome/FirstSteps';
import { useFirstSteps, useWelcomeOnFirstOpen } from '@/features/welcome/useWelcome';
import { useTilt, type Tilt } from '@/features/sky/useTilt';
import { useTheme } from '@/theme/theme';
import { fontFamily, motion, radius, space } from '@/theme/tokens';
import { t } from '@/i18n';
import { formatMonthYear } from '@/i18n/format';

/**
 * The sky: the first screen and the heart of the app. What the reader has
 * read, as a small world in 3D: every finished book is a star, the books of
 * a reading path join into its constellation. Drag to turn the sky, pinch to come closer, tap a constellation
 * and the camera flies to it and brings it close; double tap to come home.
 * Nights read live in the Moon Log. The book in hand rests on glass at the
 * foot of the sky; pull it up for tonight.
 */
export default function SkyScreen() {
  const { t } = useTranslation();
  const db = useDb();
  const insets = useSafeAreaInsets();
  const { active: supporterActive } = useSupporter();
  const { width, height } = useWindowDimensions();
  const { colors, reduceMotion, skyColour } = useTheme();
  const { week, today } = useThisWeek();
  const { data: book, loading } = useLiveQuery(() => currentBook(db), ['books', 'sessions']);
  const { data: shelf } = useLiveQuery(() => listBooks(db), ['books']);
  const { data: stats } = useLiveQuery(() => skyStats(db), ['sessions', 'books']);
  const { data: recent } = useLiveQuery(() => paceSessions(db, addDays(today, -27)), ['sessions'], [today]);
  const { data: lastBackup } = useLiveQuery(() => lastBackupAt(db), ['settings']);
  const path = useTonightsPath(shelf, book);
  useWelcomeOnFirstOpen();
  const firstSteps = useFirstSteps();
  const pace = readingPace(recent ?? [], today);
  // The time of night is read once when the Sky opens; the colourway can change while it is open.
  const [openedAt] = useState(() => new Date());
  const mood = useMemo(
    () => skyMood(openedAt.getHours() + openedAt.getMinutes() / 60, skyColour),
    [openedAt, skyColour],
  );
  const isFocused = useIsFocused();
  // The sensor element is mounted on its own; worklets only ever see the two values.
  const { x: tiltX, y: tiltY, source: tiltSource } = useTilt(isFocused);
  const tilt = useMemo(() => ({ x: tiltX, y: tiltY }), [tiltX, tiltY]);
  const [focus, setFocus] = useState<ChartFocus>(null);
  const [sheet, setSheet] = useState(false);
  // A small warm dot on the gear, instead of a line of text, when a backup is due.
  const backupNudge =
    !!stats && lastBackup !== undefined && backupDue(stats.nightsRead, daysSinceBackup(lastBackup));

  // The chart fills the open sky between the header and the clouds.
  const skyTop = insets.top + 84;
  const horizon = height - TAB_BAR_SPACE - insets.bottom - 70;
  const skyHeight = horizon - skyTop;
  // The clouds rise over the bottom of the sky; the chart is laid out and
  // centred in the clear part above them.
  const clearHeight = skyHeight - 110;
  const viewport = useMemo(() => ({ width, height: clearHeight }), [width, clearHeight]);
  const chart = useStarChart(shelf, viewport);
  const stars = chart ? chart.constellations.reduce((n, c) => n + c.finished, 0) + chart.lone.length : 0;
  const empty = !!chart && stars === 0;

  // A soft tap when a constellation is completed while the sky is open. Once,
  // and never for the ones already complete when it opened.
  const completeKey = chart?.constellations
    .filter((c) => c.complete)
    .map((c) => c.pathId)
    .join('|');
  const knownComplete = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (completeKey === undefined) return;
    const now = new Set(completeKey ? completeKey.split('|') : []);
    const before = knownComplete.current;
    knownComplete.current = now;
    if (before && [...now].some((id) => !before.has(id))) {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
    }
  }, [completeKey]);

  // The sky as a world in 3D, and the camera the reader turns with a finger.
  const scene = useMemo(() => (chart ? layoutScene(chart) : null), [chart]);
  const sceneCentre = useMemo(() => ({ x: width / 2, y: clearHeight * 0.48 }), [width, clearHeight]);
  // The scene draws over the whole screen, so nothing turning out of the sky is cut off at its edges.
  const sceneBleed = useMemo(
    () => ({ top: skyTop, bottom: Math.max(0, height - skyTop - skyHeight) }),
    [skyTop, height, skyHeight],
  );
  const camYaw = useSharedValue(0);
  const camPitch = useSharedValue(0);
  const camZoom = useSharedValue(1);
  const startCamZoom = useSharedValue(1);
  const camTx = useSharedValue(0);
  const camTy = useSharedValue(0);
  const camTz = useSharedValue(0);
  const sceneCam = useMemo(
    () => ({ yaw: camYaw, pitch: camPitch, zoom: camZoom, tx: camTx, ty: camTy, tz: camTz }),
    [camYaw, camPitch, camZoom, camTx, camTy, camTz],
  );
  // The deep-space backdrop turns a little with the sky, far behind it.
  const dx = useDerivedValue(() => -camYaw.get() * 260 - camTx.get() * 0.2);
  const dy = useDerivedValue(() => camPitch.get() * 220 - camTy.get() * 0.2);
  const rot = useSharedValue(0);
  const explore = useMemo(() => ({ dx, dy, scale: camZoom, rot }), [dx, dy, camZoom, rot]);

  /** Moves the camera to look at `to`, gliding unless Reduce Motion is on. */
  const flyTo = useCallback(
    (to: SceneCamera, duration = motion.enter * 1.8) => {
      const set = (v: typeof camYaw, n: number) =>
        v.set(reduceMotion ? n : withTiming(n, { duration, easing: Easing.inOut(Easing.cubic) }));
      set(camYaw, to.yaw);
      set(camPitch, to.pitch);
      set(camZoom, to.zoom);
      set(camTx, to.target.x);
      set(camTy, to.target.y);
      set(camTz, to.target.z);
    },
    [reduceMotion, camYaw, camPitch, camZoom, camTx, camTy, camTz],
  );
  const goHome = useCallback(() => {
    if (!scene || !chart) return;
    flyTo(homeCamera(scene, homeConstellation(chart)));
  }, [scene, chart, flyTo]);
  // Open on the constellation finished last. The sky swings in once, so it reads as a place.
  const placed = useRef(false);
  useEffect(() => {
    if (!scene || !chart || placed.current) return;
    placed.current = true;
    const home = homeCamera(scene, homeConstellation(chart));
    camTx.set(home.target.x);
    camTy.set(home.target.y);
    camTz.set(home.target.z);
    if (reduceMotion) return;
    camYaw.set(-0.55);
    camPitch.set(0.18);
    camZoom.set(0.82);
    flyTo(home, 2200);
  }, [scene, chart, reduceMotion, flyTo, camYaw, camPitch, camZoom, camTx, camTy, camTz]);

  // A constellation brought close: its own camera, turned by the reader's finger.
  const closeId = focus?.pathId ?? null;
  const closeC = closeId ? (chart?.constellations.find((c) => c.pathId === closeId) ?? null) : null;
  const closeMode = useSharedValue(0);
  const yaw = useSharedValue(0);
  const pitch = useSharedValue(0);
  const zoom = useSharedValue(1);
  const startZoom = useSharedValue(1);
  const closeOpen = useSharedValue(0);
  const sceneShown = useDerivedValue(() => 1 - closeOpen.get());
  const lit = useSharedValue(0);
  // One slow sway either way while it rests, so it reads as a thing hanging in space.
  const sway = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion || !closeId) {
      sway.set(0);
      return;
    }
    sway.set(withRepeat(withTiming(1, { duration: 32_000, easing: Easing.linear }), -1, false));
    return () => cancelAnimation(sway);
  }, [reduceMotion, closeId, sway]);
  const yawSeen = useDerivedValue(
    () => yaw.get() + 0.16 * Math.sin(2 * Math.PI * sway.get()) * closeOpen.get(),
  );
  const camera = useMemo(
    () => ({ yaw: yawSeen, pitch, zoom, open: closeOpen, lit }),
    [yawSeen, pitch, zoom, closeOpen, lit],
  );
  const closeCentre = sceneCentre;
  const closeK = closeC ? closeUpScale(closeC.box, { width, height: clearHeight }) : 1;
  const closeStars = closeC?.stars.length ?? 0;
  // Brought close only when the constellation changes, not when one of its stars is chosen.
  useEffect(() => {
    if (!closeId) {
      closeMode.set(0);
      closeOpen.set(reduceMotion ? 0 : withTiming(0, { duration: motion.enter }));
      // The sky eases back to its usual distance.
      camZoom.set(reduceMotion ? 1 : withTiming(1, { duration: motion.enter * 1.6 }));
      return;
    }
    closeMode.set(1);
    yaw.set(0);
    if (reduceMotion) {
      closeOpen.set(1);
      zoom.set(closeK);
      pitch.set(REST_PITCH);
      lit.set(closeStars);
      return;
    }
    // The camera has flown to it; it comes the rest of the way, tipping back to show its depth.
    const ease = { duration: motion.enter * 1.8, easing: Easing.inOut(Easing.cubic) };
    zoom.set(closeK * 0.7);
    pitch.set(0);
    lit.set(0);
    closeOpen.set(withDelay(motion.enter, withTiming(1, { duration: motion.enter })));
    zoom.set(withDelay(motion.enter, withTiming(closeK, ease)));
    pitch.set(withDelay(motion.enter, withTiming(REST_PITCH, ease)));
    // Then its stars light one after another, the way the path was read.
    lit.set(
      withDelay(
        motion.enter * 2,
        withTiming(closeStars, { duration: 340 * closeStars, easing: Easing.linear }),
      ),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [closeId, reduceMotion]);
  // 0 with nothing chosen, 1 with a star or constellation chosen.
  const focusT = useSharedValue(0);
  useEffect(() => {
    const target = focus ? 1 : 0;
    focusT.set(reduceMotion ? target : withTiming(target, { duration: motion.enter }));
  }, [focus, reduceMotion, focusT]);

  const pan = usePanGesture({
    minDistance: 6,
    onUpdate: (e) => {
      'worklet';
      if (closeMode.get() === 1) {
        // Up close, a drag turns the constellation like an object in the hand.
        yaw.set(yaw.get() + e.changeX * 0.009);
        pitch.set(Math.max(-PITCH_LIMIT, Math.min(PITCH_LIMIT, pitch.get() + e.changeY * 0.006)));
        return;
      }
      // On the sky, a drag turns the whole sky about what the camera looks at.
      camYaw.set(camYaw.get() + e.changeX * 0.0055);
      camPitch.set(
        Math.max(-SCENE_PITCH_LIMIT, Math.min(SCENE_PITCH_LIMIT, camPitch.get() - e.changeY * 0.004)),
      );
    },
    onDeactivate: (e) => {
      'worklet';
      if (reduceMotion) return;
      if (closeMode.get() === 1) {
        // A flick keeps it turning a little, and it settles back to its resting tip.
        yaw.set(withDecay({ velocity: e.velocityX * 0.009, deceleration: 0.993 }));
        pitch.set(withTiming(REST_PITCH, { duration: 900, easing: Easing.inOut(Easing.cubic) }));
        return;
      }
      // A flick keeps the sky turning a little, slowing to rest.
      camYaw.set(withDecay({ velocity: e.velocityX * 0.0055, deceleration: 0.994 }));
    },
  });
  const pinch = usePinchGesture({
    onBegin: () => {
      'worklet';
      startZoom.set(zoom.get());
      startCamZoom.set(camZoom.get());
    },
    onUpdate: (e) => {
      'worklet';
      if (closeMode.get() === 1) {
        zoom.set(Math.max(0.6, Math.min(3, startZoom.get() * e.scale)));
        return;
      }
      camZoom.set(Math.max(0.6, Math.min(2.4, startCamZoom.get() * e.scale)));
    },
  });

  const choose = (next: ChartFocus) => {
    setFocus(next);
    if (next) void Haptics.selectionAsync();
  };
  const tap = useTapGesture({
    runOnJS: true,
    maxDistance: 8,
    onActivate: (e) => {
      if (!chart || !scene) return;
      if (closeC) {
        // Up close: a star, by where it is seen now; open sky lets the constellation go back.
        const k = zoom.get();
        const seen = solidOfBox(closeC.stars, closeC.box).map((p) => {
          const q = project(p, yawSeen.get(), pitch.get());
          return { x: closeCentre.x + q.x * k, y: closeCentre.y + q.y * k };
        });
        const i = hitProjected(seen, e.x, e.y, 30);
        if (i >= 0) {
          const star = closeC.stars[i];
          choose({ pathId: closeC.pathId, bookId: star.bookId ?? `entry:${star.title}` });
          return;
        }
        const d = Math.hypot(e.x - closeCentre.x, e.y - closeCentre.y);
        if (d < orbitRadius(closeC.box) * k * 0.9) setFocus({ pathId: closeC.pathId, bookId: null });
        else choose(null);
        return;
      }
      // On the sky: whatever is seen under the finger, from where the camera is now.
      const cam = cameraNow(sceneCam, tilt);
      const hit = hitScene(scene, cam, e.x - sceneCentre.x, e.y - sceneCentre.y);
      if (!hit) {
        choose(null);
        return;
      }
      const pathId = hit.kind === 'path' ? hit.pathId : hit.pathId;
      if (pathId) {
        // A constellation: the camera flies to it, then it comes close and lights star by star.
        const k = scene.constellations.find((c) => c.c.pathId === pathId);
        if (k) flyTo(cameraFor(k), motion.enter * 1.4);
        const bookId = hit.kind === 'book' ? (hit.star.bookId ?? `entry:${hit.star.title}`) : null;
        choose({ pathId, bookId });
        return;
      }
      if (hit.kind === 'book') choose({ pathId: null, bookId: hit.star.bookId ?? `entry:${hit.star.title}` });
    },
  });
  const reset = useTapGesture({
    numberOfTaps: 2,
    runOnJS: true,
    onActivate: () => {
      setFocus(null);
      goHome();
    },
  });
  const gesture = useCompetingGestures(useSimultaneousGestures(pan, pinch), reset, tap);

  const chosenStar =
    focus?.bookId && !focus.planet && !focus.pathId
      ? chart?.lone.find((s) => s.bookId === focus.bookId)
      : null;
  const constellationsDone = chart?.constellations.filter((c) => c.complete).length ?? 0;

  return (
    <View style={[styles.root, { backgroundColor: colors.night }]}>
      {tiltSource}
      <Atmosphere mood={mood} tilt={tilt} explore={explore} focus={focusT} showMoon={SKY_CLOUDS} />

      <GestureDetector gesture={gesture}>
        <View
          style={[styles.skyArea, { top: skyTop, height: skyHeight }]}
          accessible
          accessibilityRole="image"
          accessibilityLabel={chartSummary(chart)}
          accessibilityHint={t('sky.a11yHint')}>
          {scene && !empty ? (
            <SkyScene
              scene={scene}
              camera={sceneCam}
              tilt={tilt}
              width={width}
              height={skyHeight}
              centre={sceneCentre}
              visible={sceneShown}
              picked={focus?.bookId ?? null}
              bleed={sceneBleed}
            />
          ) : null}
          {closeC ? (
            <ConstellationCloseUp
              key={closeC.pathId}
              c={closeC}
              width={width}
              height={skyHeight}
              centre={closeCentre}
              camera={camera}
              picked={focus?.bookId ?? null}
            />
          ) : null}
        </View>
      </GestureDetector>

      {SKY_CLOUDS ? <DepthClouds tilt={tilt} explore={explore} horizon={horizon} /> : null}
      {SKY_CLOUDS ? <NearMotes tilt={tilt} explore={explore} /> : null}
      <Vignette />

      {empty ? (
        <View pointerEvents="none" style={[styles.empty, { top: skyTop + skyHeight * 0.34 }]}>
          <Text style={styles.emptyTitle}>{t('sky.emptyTitle')}</Text>
          <Text variant="caption" style={styles.center}>
            {t('sky.emptyLine')}
          </Text>
        </View>
      ) : null}

      <View style={[styles.header, { top: insets.top + space.sm }]}>
        <View style={styles.titleBlock}>
          <View style={styles.titleRow}>
            <Text style={styles.skyTitle} accessibilityRole="header">
              {t('sky.title')}
            </Text>
            {supporterActive ? (
              <View accessible accessibilityLabel={t('sky.supporterStar')} style={styles.supporterStar}>
                <SupporterStar size={22} />
              </View>
            ) : null}
          </View>
          {chart && !empty ? (
            <Text variant="caption">
              {constellationsDone
                ? t('sky.booksReadAndComplete', {
                    books: t('sky.booksRead', { count: chart.booksFinished }),
                    count: constellationsDone,
                  })
                : t('sky.booksRead', { count: chart.booksFinished })}
            </Text>
          ) : null}
        </View>
        <View style={styles.headerIcons}>
          {!empty ? (
            <IconButton
              icon={ExportIcon}
              label={t('sky.shareLabel')}
              tone="mist"
              size={22}
              onPress={() => router.push('/sky-card')}
            />
          ) : null}
          <View>
            <IconButton
              icon={GearIcon}
              label={backupNudge ? t('sky.settingsBackupNudge') : t('settings.title')}
              tone="mist"
              onPress={() => router.push('/settings')}
            />
            {backupNudge ? (
              <View pointerEvents="none" style={[styles.dot, { backgroundColor: colors.candlelight }]} />
            ) : null}
          </View>
        </View>
      </View>

      {!loading ? (
        <View style={[styles.glance, { bottom: Math.max(insets.bottom, space.md) + 72 }]}>
          {closeC ? (
            <ConstellationGlance
              key={closeC.pathId}
              c={closeC}
              picked={focus?.bookId ?? null}
              onPick={(bookId) => setFocus({ pathId: closeC.pathId, bookId })}
              onClose={() => choose(null)}
              tilt={tilt}
            />
          ) : chosenStar ? (
            <StarGlance key={focus?.bookId} star={chosenStar} onClose={() => choose(null)} tilt={tilt} />
          ) : (
            <Ignite>
              {firstSteps.visible && firstSteps.counts ? (
                <FirstSteps
                  counts={firstSteps.counts}
                  bookId={book?.id ?? null}
                  onHide={firstSteps.hide}
                  tilt={tilt}
                />
              ) : null}
              <Glass tilt={tilt} style={styles.glassPad}>
                {book ? <BookGlance book={book} onOpen={() => setSheet(true)} /> : <NoBookGlance />}
              </Glass>
            </Ignite>
          )}
        </View>
      ) : null}

      <TonightSheet open={sheet} onClose={() => setSheet(false)}>
        {book ? <InHand book={book} pace={pace} /> : <NoBook />}
        <Pressable
          accessibilityRole="button"
          accessibilityHint={t('sky.opensMoonLog')}
          haptic={false}
          onPress={() => {
            setSheet(false);
            router.push('/moonlog');
          }}
          style={styles.week}>
          <Text variant="label">{t('sky.thisWeek')}</Text>
          <WeekStrip week={week} today={today} />
          <Text variant="caption">{weekMessage(week)}</Text>
        </Pressable>
        {path ? <PathGlance path={path} shelf={shelf ?? []} /> : null}
      </TonightSheet>
    </View>
  );
}

function chartSummary(chart: StarChart | null): string {
  if (!chart) return t('sky.title');
  const sep = t('common.listSeparator');
  const done = chart.constellations.filter((c) => c.complete);
  const parts: string[] = [t('sky.a11ySummary', { books: t('sky.booksRead', { count: chart.booksFinished }) })];
  if (done.length) parts.push(t('sky.a11yComplete', { names: done.map((c) => c.title).join(sep) }));
  const going = chart.constellations.filter((c) => !c.complete);
  if (going.length)
    parts.push(...going.map((c) => t('sky.a11yGoing', { name: c.title, done: c.finished, count: c.total })));
  return parts.join('. ');
}

function finishedLabel(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  return t('sky.finishedWhen', { when: formatMonthYear(d.getFullYear(), d.getMonth()) });
}

/**
 * A constellation brought close: a pane of glass under it with its name, how
 * much of it is lit, and its books as a row of small stars. Choosing a book
 * here or tapping its star picks it in the close-up.
 */
function ConstellationGlance({
  c,
  picked,
  onPick,
  onClose,
  tilt,
}: {
  c: ChartConstellation;
  picked: string | null;
  onPick: (bookId: string | null) => void;
  onClose: () => void;
  tilt: Tilt;
}) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const star = picked ? c.stars.find((s) => (s.bookId ?? `entry:${s.title}`) === picked) : null;
  const caption = c.complete
    ? [t('sky.allLit', { count: c.total }), finishedLabel(c.completedAt)].filter(Boolean).join(t('common.listSeparator'))
    : [t('sky.someLit', { done: c.finished, count: c.total }), nextStar(c)].filter(Boolean).join(' ');
  return (
    <Rise>
      <Glass tilt={tilt} style={styles.glassPad}>
        <View style={styles.glanceHead}>
          <View style={styles.inHandText}>
            <Text style={styles.chosenTitle} numberOfLines={2}>
              {c.title}
            </Text>
            <Text variant="caption" numberOfLines={1}>
              {star ? starCaption(star) : caption}
            </Text>
          </View>
          <IconButton icon={XIcon} label={t('sky.backToSky')} tone="mist" size={20} onPress={onClose} />
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
          accessibilityLabel={t('sky.booksIn', { name: c.title })}>
          {c.stars.map((s, i) => {
            const id = s.bookId ?? `entry:${s.title}`;
            const on = id === picked;
            return (
              <Pressable
                key={`${id}${i}`}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${s.title}${t('common.listSeparator')}${starStatus(s)}`}
                onPress={() => onPick(on ? null : id)}
                style={[styles.chip, { borderColor: on ? colors.aurora : 'rgba(234, 219, 193, 0.14)' }]}>
                <StarBead s={s} />
                <Text
                  variant="caption"
                  tone={on ? 'starlight' : 'mist'}
                  numberOfLines={1}
                  style={styles.chipText}>
                  {s.title}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
        <View style={styles.glanceActions}>
          {star?.bookId ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('sky.openNamed', { name: star.title })}
              onPress={() => {
                onClose();
                router.push({ pathname: '/book/[id]', params: { id: star.bookId! } });
              }}
              style={[styles.open, { borderColor: colors.starlight }]}>
              <Text variant="button">{t('sky.openBook')}</Text>
            </Pressable>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('sky.openNamed', { name: c.title })}
            onPress={() => {
              onClose();
              router.push({ pathname: '/paths/[id]', params: { id: c.pathId } });
            }}
            style={[styles.open, { borderColor: star ? 'rgba(234, 219, 193, 0.3)' : colors.starlight }]}>
            <Text variant="button">{t('sky.openPath')}</Text>
          </Pressable>
        </View>
      </Glass>
    </Rise>
  );
}

/** A book's star in the row: lit, part lit, or an outline still waiting. */
function StarBead({ s }: { s: ChartStar }) {
  const { colors } = useTheme();
  const lit = s.state === 'finished';
  const reading = s.state === 'reading';
  return (
    <View style={styles.bead}>
      {lit ? <View style={[styles.beadGlow, { backgroundColor: colors.candlelight }]} /> : null}
      <View
        style={[
          styles.beadCore,
          lit
            ? { backgroundColor: colors.starlight }
            : reading
              ? { backgroundColor: colors.candlelight, opacity: 0.35 + 0.6 * s.fill }
              : { borderWidth: 1, borderColor: colors.mist },
        ]}
      />
    </View>
  );
}

function nextStar(c: ChartConstellation): string {
  const next = c.stars.find((s) => s.state !== 'finished');
  return next ? t('sky.next', { title: next.title }) : '';
}

function starStatus(star: ChartStar): string {
  return (
    (star.state === 'finished'
      ? finishedLabel(star.finishedAt)
      : star.state === 'reading'
        ? t('sky.percentRead', { percent: Math.round(star.fill * 100) })
        : star.state === 'shelf'
          ? t('sky.onShelf')
          : t('sky.notOnShelf')) ?? t('sky.read')
  );
}

function starCaption(star: ChartStar): string {
  return [star.title, star.author, starStatus(star)].filter(Boolean).join(t('common.listSeparator'));
}

/** A chosen lone star. */
function StarGlance({ star, onClose, tilt }: { star: ChartStar; onClose: () => void; tilt: Tilt }) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const caption = [star.author, starStatus(star)].filter(Boolean).join(t('common.listSeparator'));
  return (
    <Rise>
      <Glass tilt={tilt} style={[styles.glassPad, styles.glanceRow]}>
        <View style={styles.inHandText}>
          <Text variant="heading" numberOfLines={2}>
            {star.title}
          </Text>
          <Text variant="caption" numberOfLines={2}>
            {caption}
          </Text>
        </View>
        {star.bookId ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('sky.openNamed', { name: star.title })}
            onPress={() => {
              onClose();
              router.push({ pathname: '/book/[id]', params: { id: star.bookId! } });
            }}
            style={[styles.open, { borderColor: colors.starlight }]}>
            <Text variant="button">{t('sky.openBook')}</Text>
          </Pressable>
        ) : null}
      </Glass>
    </Rise>
  );
}

/** The book in hand, resting on the clouds: its star, title, chapter, and the lamp. */
function BookGlance({ book, onOpen }: { book: Book; onOpen: () => void }) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const progress = { ...book, finished: book.status === 'finished' };
  const classic = book.format === 'classic' ? findClassic(book.title, book.author) : null;
  const swipe = usePanGesture({
    runOnJS: true,
    activeOffsetY: [-12, 12],
    onDeactivate: (e) => {
      if (!e.canceled && e.translationY < -24) onOpen();
    },
  });
  return (
    <GestureDetector gesture={swipe}>
      <View style={styles.glanceRow}>
        <View style={[styles.handle, { backgroundColor: colors.hairline }]} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${book.title}. ${bookCaption(book) ?? ''}`}
          accessibilityHint={t('sky.bookGlanceHint')}
          haptic={false}
          onPress={onOpen}
          style={styles.glanceBook}>
          <BookStar
            size={56}
            brightness={starBrightness(bookCompletion(progress), !!book.startedAt)}
            beads={ringSize(book)}
            lit={litBeads(progress)}
          />
          <View style={styles.inHandText}>
            <Text variant="heading" numberOfLines={1}>
              {book.title}
            </Text>
            {bookCaption(book) ? <Text variant="caption">{bookCaption(book)}</Text> : null}
          </View>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={classic ? t('sky.readHere') : t('sky.lightLamp')}
          onPress={() =>
            classic
              ? router.push({ pathname: '/classics/[id]', params: { id: classic.id } })
              : router.push({ pathname: '/lamp', params: { bookId: book.id } })
          }
          style={[styles.lamp, { backgroundColor: colors.starlight }]}>
          <LampIcon size={24} weight="regular" color={colors.onStarlight} />
        </Pressable>
      </View>
    </GestureDetector>
  );
}

function NoBookGlance() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  return (
    <View style={styles.glanceRow}>
      <View style={styles.glanceBook}>
        <BookStar size={56} brightness={0} beads={12} lit={0} accessibilityLabel={t('sky.unlitStar')} />
        <View style={styles.inHandText}>
          <Text variant="heading">{t('sky.whichBook')}</Text>
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('sky.scanItsBarcode')}
        onPress={() => router.push('/barcode')}
        style={[styles.lamp, { backgroundColor: colors.starlight }]}>
        <BarcodeIcon size={24} weight="regular" color={colors.onStarlight} />
      </Pressable>
    </View>
  );
}

/** Tonight, pulled up from the clouds. The sky dims behind it; tap the sky to let it go. */
function TonightSheet({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const { colors, reduceMotion } = useTheme();
  const { t: translate } = useTranslation();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const t = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) t.set(open ? 1 : 0);
    else t.set(withTiming(open ? 1 : 0, { duration: motion.enter, easing: Easing.out(Easing.cubic) }));
  }, [open, reduceMotion, t]);
  const dim = useAnimatedStyle(() => ({ opacity: t.get() * 0.55 }));
  // Fully below the screen when closed, so nothing of it shows over the clouds.
  const rise = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - t.get()) * height }] }));
  const close = usePanGesture({
    runOnJS: true,
    activeOffsetY: [-12, 12],
    onDeactivate: (e) => {
      if (!e.canceled && e.translationY > 40) onClose();
    },
  });
  return (
    <View
      pointerEvents={open ? 'auto' : 'none'}
      accessibilityElementsHidden={!open}
      importantForAccessibility={open ? 'auto' : 'no-hide-descendants'}
      style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#07071A' }, dim]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={translate('common.close')}
          haptic={false}
          onPress={onClose}
          style={styles.fill}
        />
      </Animated.View>
      <GestureDetector gesture={close}>
        <Animated.View
          accessibilityViewIsModal
          style={[
            styles.sheet,
            {
              backgroundColor: colors.raised,
              borderColor: colors.hairline,
              paddingBottom: TAB_BAR_SPACE + insets.bottom,
            },
            rise,
          ]}>
          <View style={[styles.handle, styles.sheetHandle, { backgroundColor: colors.hairline }]} />
          {children}
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

/** The book being read: its star, where the reader is, and the two ways to count tonight. */
function InHand({ book, pace }: { book: Book; pace: Pace }) {
  const { t } = useTranslation();
  const progress = { ...book, finished: book.status === 'finished' };
  const lit = litBeads(progress);
  const beads = ringSize(book);
  const left = book.pageCount ? Math.max(0, book.pageCount - book.currentPage) : null;
  const toGo = book.currentPage ? finishLine(left, pace.pagesPerWeek, { short: true }) : null;
  // A free classic is read in the app, so its first button opens the reader.
  const classic = book.format === 'classic' ? findClassic(book.title, book.author) : null;

  return (
    <View style={styles.block}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${book.title}. ${bookCaption(book) ?? ''}`}
        accessibilityHint={t('sky.opensBook')}
        haptic={false}
        onPress={() => router.push({ pathname: '/book/[id]', params: { id: book.id } })}
        style={styles.inHand}>
        <BookStar
          size={84}
          brightness={starBrightness(bookCompletion(progress), !!book.startedAt)}
          beads={beads}
          lit={lit}
        />
        <View style={styles.inHandText}>
          <Text variant="label">{t('sky.inYourHands')}</Text>
          <Text variant="heading" numberOfLines={2}>
            {book.title}
          </Text>
          <Text variant="caption">
            {[bookCaption(book), toGo].filter(Boolean).join(t('common.listSeparator'))}
          </Text>
        </View>
      </Pressable>
      <View style={styles.actions}>
        <View style={styles.action}>
          <Button
            label={classic ? t('sky.readHere') : t('sky.lightLamp')}
            accessibilityHint={classic ? t('sky.readHereHint') : t('sky.lightLampHint')}
            onPress={() =>
              classic
                ? router.push({ pathname: '/classics/[id]', params: { id: classic.id } })
                : router.push({ pathname: '/lamp', params: { bookId: book.id } })
            }
          />
        </View>
        <View style={styles.action}>
          <Button
            kind="quiet"
            label={t('sky.logPages')}
            accessibilityHint={t('sky.logPagesHint')}
            onPress={() => router.push({ pathname: '/log', params: { bookId: book.id } })}
          />
        </View>
      </View>
    </View>
  );
}

function NoBook() {
  const { t } = useTranslation();
  return (
    <View style={styles.block}>
      <View style={styles.inHand}>
        <BookStar size={84} brightness={0} beads={12} lit={0} accessibilityLabel={t('sky.unlitStar')} />
        <View style={styles.inHandText}>
          <Text variant="heading">{t('sky.whichBook')}</Text>
          <Text variant="caption">{t('sky.whichBookLine')}</Text>
        </View>
      </View>
      <View style={styles.actions}>
        <View style={styles.action}>
          <Button label={t('sky.scanBarcode')} onPress={() => router.push('/barcode')} />
        </View>
        <View style={styles.action}>
          <Button kind="quiet" label={t('sky.searchByTitle')} onPress={() => router.push('/search')} />
        </View>
      </View>
    </View>
  );
}

function PathGlance({
  path,
  shelf,
}: {
  path: NonNullable<ReturnType<typeof useTonightsPath>>;
  shelf: Book[];
}) {
  const { t } = useTranslation();
  const [width, setWidth] = useState(0);
  const progress = pathProgress(path.books, shelf);
  const pct = Math.floor(progress.fraction * 100);
  const caption = progress.complete
    ? t('sky.allLit', { count: progress.total })
    : t('sky.someLitWay', { done: progress.finished, count: progress.total, percent: pct });
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${path.title}. ${caption}.`}
      accessibilityHint={t('sky.opensPath')}
      haptic={false}
      onPress={() => router.push({ pathname: '/paths/[id]', params: { id: path.id } })}
      style={styles.path}>
      <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={styles.pathSky}>
        {width ? (
          <Constellation
            pathId={path.id}
            states={progress.states}
            fills={progress.fills}
            width={width}
            height={80}
          />
        ) : null}
      </View>
      <Text variant="heading">{path.title}</Text>
      <Text variant="caption">{caption}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  fill: { flex: 1 },
  skyArea: { position: 'absolute', left: 0, right: 0, overflow: 'visible' },
  chart: { position: 'absolute', left: 0, top: 0 },
  titleBlock: { gap: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  supporterStar: { marginTop: 2 },
  skyTitle: { fontFamily: fontFamily.serifItalic, fontSize: 28, lineHeight: 34, letterSpacing: 0.2 },
  emptyTitle: {
    fontFamily: fontFamily.serifItalic,
    fontSize: 22,
    lineHeight: 28,
    textAlign: 'center',
  },
  chosenTitle: { fontFamily: fontFamily.serifItalic, fontSize: 20, lineHeight: 26 },
  open: {
    minHeight: 40,
    paddingHorizontal: space.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    position: 'absolute',
    left: space.gutter,
    right: space.sm,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  headerIcons: { flexDirection: 'row', alignItems: 'center' },
  empty: { position: 'absolute', left: space.xxl, right: space.xxl, gap: space.xs },
  center: { textAlign: 'center' },
  glance: { position: 'absolute', left: space.gutter, right: space.gutter },
  glanceRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingTop: space.md },
  glassPad: { paddingHorizontal: space.lg, paddingBottom: space.md, paddingTop: space.xs },
  glanceHead: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm, paddingTop: space.md },
  glanceActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: space.sm, paddingTop: space.xs },
  chips: { gap: space.sm, paddingVertical: space.xs },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    minHeight: 36,
    paddingHorizontal: space.md,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth * 2,
    backgroundColor: 'rgba(20, 18, 52, 0.35)',
  },
  chipText: { maxWidth: 150 },
  bead: { width: 12, height: 12, alignItems: 'center', justifyContent: 'center' },
  beadGlow: { position: 'absolute', width: 12, height: 12, borderRadius: 6, opacity: 0.3 },
  beadCore: { width: 6, height: 6, borderRadius: 3 },
  glanceBook: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.sm },
  lamp: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  handle: {
    position: 'absolute',
    top: 0,
    left: '50%',
    marginLeft: -18,
    width: 36,
    height: 3,
    borderRadius: 2,
  },
  card: {
    position: 'absolute',
    width: 180,
    padding: space.lg,
    gap: space.xs,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth * 2,
  },
  cardLink: { paddingTop: space.sm, minHeight: 36, justifyContent: 'center' },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: space.gutter,
    paddingTop: space.xxl,
    gap: space.xl,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: StyleSheet.hairlineWidth * 2,
  },
  sheetHandle: { top: space.md },
  block: { gap: space.lg },
  inHand: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  inHandText: { flex: 1, gap: 2 },
  actions: { flexDirection: 'row', gap: space.md },
  action: { flex: 1 },
  path: { gap: space.xs },
  pathSky: { height: 80 },
  week: { gap: space.md },
  dot: { position: 'absolute', top: 10, right: 10, width: 6, height: 6, borderRadius: 3 },
});
