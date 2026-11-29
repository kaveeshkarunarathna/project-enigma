import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Glass } from '@/components/Glass';
import { Pressable } from '@/components/Pressable';
import { goBack, Screen } from '@/components/Screen';
import { Section } from '@/components/Section';
import { SupporterStar } from '@/components/SupporterStar';
import { Text } from '@/components/Text';
import { whisper } from '@/components/motion/Whisper';
import { useDb } from '@/data/DataProvider';
import { buyProduct, restorePurchases } from '@/data/supporter';
import { isPlusFeature, PLUS_FEATURES, PLUS_LIST } from '@/domain/plus';
import { ALL_PRODUCTS, PRODUCTS, TIPS, productById, supporterSince, type Product } from '@/domain/purchases';
import { getStore } from '@/features/purchases/getStore';
import type { BuyOutcome, Price } from '@/features/purchases/store';
import { useSupporter } from '@/features/purchases/supporter';
import { useTheme } from '@/theme/theme';
import { radius, space } from '@/theme/tokens';
import { t } from '@/i18n';
import { useTranslation } from 'react-i18next';

const PLANS: Product[] = [PRODUCTS.yearly, PRODUCTS.lifetime, PRODUCTS.monthly];

/** The store's name as it reads mid-sentence, in the reader's language. */
const storeName = () => (Platform.OS === 'ios' ? t('plus.storeIos') : t('plus.storeAndroid'));

/**
 * Stellibria Plus. Opened from Settings, or when a reader taps something
 * Plus unlocks (then `feature` says which, and it leads). Calm: one starlight
 * button, a plain list of what Plus adds, what stays free, and an easy way out.
 */
export default function PlusScreen() {
  const { t } = useTranslation();
  const db = useDb();
  const store = getStore();
  const params = useLocalSearchParams<{ feature?: string }>();
  const feature = isPlusFeature(params.feature) ? params.feature : null;
  const { supporter, active } = useSupporter();
  const [prices, setPrices] = useState<Record<string, Price>>({});
  const [chosen, setChosen] = useState<string>(PRODUCTS.yearly.id);
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    store?.prices(ALL_PRODUCTS).then((p) => live && setPrices(p));
    return () => {
      live = false;
    };
  }, [store]);

  const lifetime = supporter.via === 'lifetime';
  const current = active ? supporter.productId : null;
  const plans = PLANS.filter((p) => !(lifetime && p.kind === 'subscription'));
  const chosenPlan = productById(chosen) ?? PRODUCTS.yearly;
  const priceOf = (p: Product): Price | null =>
    prices[p.id] ?? (store?.kind === 'dev' ? { price: p.fallbackPrice, trialDays: p.fallbackTrialDays } : null);
  const chosenPrice = priceOf(chosenPlan);
  // A trial is only for someone who has never had Plus through a subscription.
  const trial = !active && chosenPlan.kind === 'subscription' ? chosenPrice?.trialDays : undefined;

  async function buy(product: Product) {
    if (!store || busy) return;
    setBusy(product.id);
    setNote(null);
    try {
      const outcome = await buyProduct(db, store, product);
      const message = describe(outcome, product);
      if (outcome.status === 'purchased') {
        whisper(message);
        if (feature && product.kind !== 'tip') goBack();
      } else setNote(message);
    } finally {
      setBusy(null);
    }
  }

  async function restore() {
    if (!store || busy) return;
    setBusy('restore');
    setNote(null);
    const result = await restorePurchases(db, store);
    setBusy(null);
    setNote(
      result === 'restored'
        ? t('plus.restored')
        : result === 'nothing'
          ? t('plus.nothingToRestore', { store: storeName() })
          : t('plus.storeOffline', { store: storeName() }),
    );
  }

  const label =
    busy === chosenPlan.id
      ? t('plus.opening')
      : current === chosenPlan.id
        ? t('plus.youHaveThis')
        : trial
          ? t('plus.startTrial', { count: trial })
          : chosenPrice
            ? t('plus.getPlusFor', { price: priced(chosenPrice.price, chosenPlan) })
            : t('plus.getPlus');

  return (
    <Screen
      back
      title={t('settings.plusTitle')}
      caption={active ? t('plus.captionActive') : t('plus.caption')}>
      {active ? (
        <Glass style={styles.thanks}>
          <SupporterStar size={44} />
          <View style={styles.flex}>
            <Text variant="heading">{t('plus.youHave')}</Text>
            <Text tone="mist">
              {t('plus.thanksLine', {
                status: [lifetime ? t('plus.forGood') : t('plus.everyFeature'), supporterSince(supporter)]
                  .filter(Boolean)
                  .join(t('common.listSeparator')),
              })}
            </Text>
          </View>
        </Glass>
      ) : feature ? (
        <Glass style={styles.lead}>
          <Text variant="heading">{PLUS_FEATURES[feature].title}</Text>
          <Text tone="mist">{PLUS_FEATURES[feature].line}</Text>
        </Glass>
      ) : null}

      <Section title={t('plus.adds')}>
        {PLUS_LIST.filter((f) => f !== feature || active).map((f) => (
          <Perk key={f} title={PLUS_FEATURES[f].title} line={PLUS_FEATURES[f].line} />
        ))}
        <Perk title={t('plus.starTitle')} line={t('plus.starLine')} />
      </Section>

      <Section title={t('plus.alwaysFree')}>
        <Text tone="mist" style={styles.free}>
          {t('plus.alwaysFreeLine')}
        </Text>
      </Section>

      {!store ? (
        <Text tone="mist">{t('plus.boughtFrom', { store: storeName() })}</Text>
      ) : lifetime ? null : (
        <Section title={t('plus.choosePlan')}>
          <View style={styles.plans} accessibilityRole="radiogroup">
            {plans.map((p) => (
              <Plan
                key={p.id}
                product={p}
                price={priceOf(p)}
                trialOffered={!active}
                selected={chosen === p.id}
                yours={current === p.id}
                onPress={() => setChosen(p.id)}
              />
            ))}
          </View>
          <View style={styles.action}>
            <Button label={label} disabled={!!busy || current === chosenPlan.id} onPress={() => buy(chosenPlan)} />
          </View>
          <Text variant="caption">
            {chosenPlan.kind === 'lifetime'
              ? t('plus.lifetimeNote')
              : trial && chosenPrice
                ? t('plus.trialNote', { count: trial, price: priced(chosenPrice.price, chosenPlan), store: storeName() })
                : t('plus.renewNote', { store: storeName() })}
          </Text>
          {feature ? (
            <Pressable accessibilityRole="button" haptic={false} onPress={goBack} style={styles.link}>
              <Text tone="mist">{t('restore.notNow')}</Text>
            </Pressable>
          ) : null}
        </Section>
      )}

      {note ? (
        <Text tone="aurora" accessibilityLiveRegion="polite">
          {note}
        </Text>
      ) : null}

      {store ? (
        <Section title={t('plus.tipTitle')}>
          <Text tone="mist" style={styles.free}>
            {t('plus.tipLine')}
          </Text>
          <View style={styles.tips}>
            {TIPS.map((tip) => (
              <Tip key={tip.id} product={tip} price={priceOf(tip)?.price ?? null} busy={busy === tip.id} onPress={() => buy(tip)} />
            ))}
          </View>
          {supporter.tips > 0 ? (
            <Text variant="caption">
              {t('plus.tipsLeft', { count: supporter.tips })}
            </Text>
          ) : null}
        </Section>
      ) : null}

      {store ? (
        <View style={styles.footer}>
          <Pressable accessibilityRole="button" haptic={false} onPress={restore} style={styles.link}>
            <Text tone="mist">{busy === 'restore' ? t('plus.restoring') : t('plus.restore')}</Text>
          </Pressable>
          {supporter.via === 'subscription' ? (
            <Pressable
              accessibilityRole="button"
              haptic={false}
              onPress={() => store.manage(productById(supporter.productId ?? '') ?? null)}
              style={styles.link}>
              <Text tone="mist">{t('plus.manage', { store: storeName() })}</Text>
            </Pressable>
          ) : null}
          <Text variant="caption">
            {t('plus.paymentsNote', { store: storeName() })}
          </Text>
          {store.kind === 'dev' ? (
            <Text variant="caption" tone="aurora">
              Pretend store: nothing is charged. Change what happens next in Dev tools.
            </Text>
          ) : null}
        </View>
      ) : null}
    </Screen>
  );
}

function describe(outcome: BuyOutcome, product: Product): string {
  switch (outcome.status) {
    case 'purchased':
      return product.kind === 'tip' ? t('plus.thanksTip') : t('plus.open');
    case 'pending':
      return t('plus.pending', { store: storeName() });
    case 'cancelled':
      return t('plus.cancelled');
    case 'owned':
      return t('plus.owned');
    case 'error':
      return outcome.message;
  }
}

/** "$14.99 a year", "$1.99 a month", or the price alone for a one-off. */
function priced(price: string, p: Product): string {
  return p.period === 'year'
    ? t('plus.perYear', { price })
    : p.period === 'month'
      ? t('plus.perMonth', { price })
      : price;
}

function Perk({ title, line }: { title: string; line: string }) {
  return (
    <View style={styles.perk}>
      <View style={styles.perkStar}>
        <SupporterStar size={18} dim />
      </View>
      <View style={styles.flex}>
        <Text>{title}</Text>
        <Text variant="caption">{line}</Text>
      </View>
    </View>
  );
}

function Plan({
  product,
  price,
  trialOffered,
  selected,
  yours,
  onPress,
}: {
  product: Product;
  price: Price | null;
  trialOffered: boolean;
  selected: boolean;
  yours: boolean;
  onPress: () => void;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const trial = trialOffered && product.kind === 'subscription' ? price?.trialDays : undefined;
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={[
        product.name,
        price ? priced(price.price, product) : null,
        trial ? t('plus.daysFree', { count: trial }) : null,
        yours ? t('plus.yours') : null,
      ]
        .filter(Boolean)
        .join(t('common.listSeparator'))}
      onPress={onPress}>
      <View
        style={[
          styles.plan,
          {
            borderColor: selected ? colors.starlight : colors.hairline,
            backgroundColor: selected ? colors.raised : 'transparent',
          },
        ]}>
        <View style={styles.flex}>
          <Text variant="heading">{yours ? `${product.name} · ${t('plus.yours')}` : product.name}</Text>
          <Text variant="caption">{trial ? `${t('plus.daysFree', { count: trial })}. ${product.line}` : product.line}</Text>
        </View>
        {price ? (
          <View style={styles.price}>
            <Text>{price.price}</Text>
            <Text variant="caption">
              {product.period === 'year' ? t('plus.aYear') : product.period === 'month' ? t('plus.aMonth') : t('plus.once')}
            </Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

function Tip({
  product,
  price,
  busy,
  onPress,
}: {
  product: Product;
  price: string | null;
  busy: boolean;
  onPress: () => void;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('plus.tipA11y', { price: price ?? '', name: product.name })}
      onPress={onPress}
      disabled={busy}
      style={styles.tipWrap}>
      <View style={[styles.tip, { borderColor: colors.hairline, opacity: busy ? 0.5 : 1 }]}>
        <Text>{price ?? '…'}</Text>
        <Text variant="caption" style={styles.center}>
          {product.name}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  thanks: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg },
  lead: { gap: space.xs, padding: space.lg },
  perk: { flexDirection: 'row', gap: space.md, paddingVertical: space.sm, alignItems: 'flex-start' },
  perkStar: { paddingTop: 3 },
  free: { paddingTop: space.sm },
  plans: { gap: space.sm, paddingTop: space.md },
  plan: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.lg,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth * 2,
  },
  price: { alignItems: 'flex-end' },
  action: { paddingVertical: space.md },
  tips: { flexDirection: 'row', gap: space.sm, paddingVertical: space.md },
  tipWrap: { flex: 1 },
  tip: {
    alignItems: 'center',
    gap: space.xs,
    paddingVertical: space.lg,
    paddingHorizontal: space.sm,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth * 2,
  },
  footer: { gap: space.xs },
  link: { paddingVertical: space.md, alignSelf: 'flex-start' },
});
