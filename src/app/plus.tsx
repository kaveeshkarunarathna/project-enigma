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

const PLANS: Product[] = [PRODUCTS.yearly, PRODUCTS.lifetime, PRODUCTS.monthly];

const STORE_NAME = Platform.OS === 'ios' ? 'the App Store' : 'Google Play';

/**
 * Stellibria Plus. Opened from Settings, or when a reader taps something
 * Plus unlocks (then `feature` says which, and it leads). Calm: one starlight
 * button, a plain list of what Plus adds, what stays free, and an easy way out.
 */
export default function PlusScreen() {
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
        ? 'Plus is back on this phone.'
        : result === 'nothing'
          ? `No Plus on this ${STORE_NAME} account. Tips are thank-yous, so they are not restored.`
          : `${STORE_NAME} cannot be reached right now. Please try again when you are online.`,
    );
  }

  const label =
    busy === chosenPlan.id
      ? 'Opening…'
      : current === chosenPlan.id
        ? 'You have this'
        : trial
          ? `Start ${trial} days free`
          : chosenPrice
            ? `Get Plus for ${chosenPrice.price}${per(chosenPlan)}`
            : 'Get Plus';

  return (
    <Screen
      back
      title="Stellibria Plus"
      caption={active ? 'Thank you for reading with Plus.' : 'Go further with your reading.'}>
      {active ? (
        <Glass style={styles.thanks}>
          <SupporterStar size={44} />
          <View style={styles.flex}>
            <Text variant="heading">You have Plus</Text>
            <Text tone="mist">
              {[lifetime ? 'For good' : 'Every feature is open', supporterSince(supporter)]
                .filter(Boolean)
                .join(', ')}
              . Thank you for keeping Stellibria going.
            </Text>
          </View>
        </Glass>
      ) : feature ? (
        <Glass style={styles.lead}>
          <Text variant="heading">{PLUS_FEATURES[feature].title}</Text>
          <Text tone="mist">{PLUS_FEATURES[feature].line}</Text>
        </Glass>
      ) : null}

      <Section title="Plus adds">
        {PLUS_LIST.filter((f) => f !== feature || active).map((f) => (
          <Perk key={f} title={PLUS_FEATURES[f].title} line={PLUS_FEATURES[f].line} />
        ))}
        <Perk title="A star in your sky" line="A small star beside your sky, and first go at new sky colours." />
      </Section>

      <Section title="Always free">
        <Text tone="mist" style={styles.free}>
          The Lamp and your pages, the Sky, the Moon Log, the journal with its nightly questions, and backups.
          No ads, no account, and your reading never leaves your phone, with or without Plus.
        </Text>
      </Section>

      {!store ? (
        <Text tone="mist">{`Plus is bought in the app from ${STORE_NAME}.`}</Text>
      ) : lifetime ? null : (
        <Section title="Choose a plan">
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
              ? 'One payment. Plus stays yours, on every phone with your store account.'
              : trial && chosenPrice
                ? `Free for ${trial} days, then ${chosenPrice.price}${per(chosenPlan)}. Cancel in ${STORE_NAME} before the trial ends and you pay nothing.`
                : `Renews through ${STORE_NAME} until you cancel. Cancel any time in ${STORE_NAME}.`}
          </Text>
          {feature ? (
            <Pressable accessibilityRole="button" haptic={false} onPress={goBack} style={styles.link}>
              <Text tone="mist">Not now</Text>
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
        <Section title="Leave a tip">
          <Text tone="mist" style={styles.free}>
            A one-off thank you to the maker, as often or as rarely as you like. Tips do not unlock Plus.
          </Text>
          <View style={styles.tips}>
            {TIPS.map((t) => (
              <Tip key={t.id} product={t} price={priceOf(t)?.price ?? null} busy={busy === t.id} onPress={() => buy(t)} />
            ))}
          </View>
          {supporter.tips > 0 ? (
            <Text variant="caption">
              {supporter.tips === 1 ? 'You left a tip. Thank you.' : `You left ${supporter.tips} tips. Thank you.`}
            </Text>
          ) : null}
        </Section>
      ) : null}

      {store ? (
        <View style={styles.footer}>
          <Pressable accessibilityRole="button" haptic={false} onPress={restore} style={styles.link}>
            <Text tone="mist">{busy === 'restore' ? 'Restoring…' : 'Restore purchases'}</Text>
          </Pressable>
          {supporter.via === 'subscription' ? (
            <Pressable
              accessibilityRole="button"
              haptic={false}
              onPress={() => store.manage(productById(supporter.productId ?? '') ?? null)}
              style={styles.link}>
              <Text tone="mist">{`Manage or cancel in ${STORE_NAME}`}</Text>
            </Pressable>
          ) : null}
          <Text variant="caption">
            {`Payments are handled by ${STORE_NAME}. Stellibria never sees your card, your name or your email, and there is no account: Plus is linked to your ${STORE_NAME} account, so Restore purchases brings it back on a new phone.`}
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
      return product.kind === 'tip' ? 'Thank you for the tip' : 'Plus is open. Thank you';
    case 'pending':
      return `Waiting for your payment to clear with ${STORE_NAME}. Plus opens as soon as it does.`;
    case 'cancelled':
      return 'No purchase was made.';
    case 'owned':
      return 'You already own this. It is restored on this phone.';
    case 'error':
      return outcome.message;
  }
}

function per(p: Product): string {
  return p.period === 'year' ? ' a year' : p.period === 'month' ? ' a month' : '';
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
  const { colors } = useTheme();
  const trial = trialOffered && product.kind === 'subscription' ? price?.trialDays : undefined;
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={`${product.name}${price ? `, ${price.price}${per(product)}` : ''}${trial ? `, ${trial} days free` : ''}${yours ? ', yours' : ''}`}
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
          <Text variant="heading">{yours ? `${product.name} · yours` : product.name}</Text>
          <Text variant="caption">{trial ? `${trial} days free. ${product.line}` : product.line}</Text>
        </View>
        {price ? (
          <View style={styles.price}>
            <Text>{price.price}</Text>
            <Text variant="caption">{product.period ? `a ${product.period}` : 'once'}</Text>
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
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Tip ${price ?? ''}, ${product.name}`}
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
