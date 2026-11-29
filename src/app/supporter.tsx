import { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Glass } from '@/components/Glass';
import { Pressable } from '@/components/Pressable';
import { Screen } from '@/components/Screen';
import { Section } from '@/components/Section';
import { SupporterStar } from '@/components/SupporterStar';
import { Text } from '@/components/Text';
import { whisper } from '@/components/motion/Whisper';
import { useDb } from '@/data/DataProvider';
import { buyProduct, restorePurchases } from '@/data/supporter';
import { ALL_PRODUCTS, PRODUCTS, TIPS, productById, supporterSince, type Product } from '@/domain/purchases';
import { getStore } from '@/features/purchases/getStore';
import type { BuyOutcome } from '@/features/purchases/store';
import { useSupporter } from '@/features/purchases/supporter';
import { useTheme } from '@/theme/theme';
import { radius, space } from '@/theme/tokens';

const PLANS: Product[] = [PRODUCTS.lifetime, PRODUCTS.yearly, PRODUCTS.monthly];

const STORE_NAME = Platform.OS === 'ios' ? 'the App Store' : 'Google Play';

/**
 * Support Stellibria. A calm page, reached only from Settings: what support
 * pays for, the three ways to support, a tip jar and restore. Nothing that
 * is free is ever behind it, and it never asks twice.
 */
export default function SupporterScreen() {
  const db = useDb();
  const store = getStore();
  const { supporter, active } = useSupporter();
  const [prices, setPrices] = useState<Record<string, string>>({});
  const [chosen, setChosen] = useState<string>(PRODUCTS.lifetime.id);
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
  const chosenPlan = productById(chosen) ?? PRODUCTS.lifetime;
  const price = (p: Product) => prices[p.id] ?? (store?.kind === 'dev' ? p.fallbackPrice : null);

  async function buy(product: Product) {
    if (!store || busy) return;
    setBusy(product.id);
    setNote(null);
    try {
      const outcome = await buyProduct(db, store, product);
      const message = describe(outcome, product);
      if (outcome.status === 'purchased') whisper(message);
      else setNote(message);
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
        ? 'Your support is back on this phone.'
        : result === 'nothing'
          ? `Nothing to restore on this ${STORE_NAME} account. Tips are thank-yous, so they are not restored.`
          : `${STORE_NAME} cannot be reached right now. Please try again when you are online.`,
    );
  }

  return (
    <Screen back title="Support Stellibria" caption="Everything you use today stays free, always.">
      {active ? (
        <Glass style={styles.thanks}>
          <SupporterStar size={44} />
          <View style={styles.flex}>
            <Text variant="heading">Thank you</Text>
            <Text tone="mist">
              {[
                lifetime ? 'You support Stellibria for life' : 'You support Stellibria',
                supporterSince(supporter),
              ]
                .filter(Boolean)
                .join(', ')}
              . Your star is in the sky.
            </Text>
          </View>
        </Glass>
      ) : null}

      <Text variant="prose" style={styles.letter}>
        Stellibria is made by one person, in Sri Lanka. There are no ads, and nothing about your reading
        ever leaves your phone, so the only thing that keeps it going is readers who choose to help. If it
        has helped you read, you can help it grow.
      </Text>

      <Section title="What your support does">
        <Perk text="Keeps Stellibria free of ads, and free for every reader." />
        <Perk text="Puts a supporter star in your sky, and a thank-you in Settings." />
        <Perk text="Lets you walk new paths and try new sky colours first, before everyone." />
        <Perk text="Never locks anything. Every feature you have now stays free." />
      </Section>

      {!store ? (
        <Text tone="mist">{`Supporting Stellibria works in the app from ${STORE_NAME}.`}</Text>
      ) : lifetime ? null : (
        <Section title="Choose how">
          <View style={styles.plans} accessibilityRole="radiogroup">
            {plans.map((p) => (
              <Plan
                key={p.id}
                product={p}
                price={price(p)}
                selected={chosen === p.id}
                yours={current === p.id}
                onPress={() => setChosen(p.id)}
              />
            ))}
          </View>
          <View style={styles.action}>
            <Button
              label={
                busy === chosenPlan.id
                  ? 'Opening…'
                  : current === chosenPlan.id
                    ? 'You support this way'
                    : price(chosenPlan)
                      ? `Support for ${price(chosenPlan)}${per(chosenPlan)}`
                      : 'Support Stellibria'
              }
              disabled={!!busy || current === chosenPlan.id}
              onPress={() => buy(chosenPlan)}
            />
          </View>
          {chosenPlan.kind === 'subscription' ? (
            <Text variant="caption">
              {`Renews through ${STORE_NAME} until you cancel. You can cancel any time in ${STORE_NAME}, and nothing changes in your sky.`}
            </Text>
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
          <Text tone="mist" style={styles.tipNote}>
            A one-off thank you, as often or as rarely as you like. It does not change anything in the app.
          </Text>
          <View style={styles.tips}>
            {TIPS.map((t) => (
              <Tip key={t.id} product={t} price={price(t)} busy={busy === t.id} onPress={() => buy(t)} />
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
            {`Payments are handled by ${STORE_NAME}. Stellibria never sees your card, your name or your email, and there is no account: your support is linked to your ${STORE_NAME} account, so Restore purchases brings it back on a new phone.`}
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
      return product.kind === 'tip' ? 'Thank you for the tip' : 'Thank you for supporting Stellibria';
    case 'pending':
      return `Waiting for your payment to clear with ${STORE_NAME}. Your star appears as soon as it does.`;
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

function Perk({ text }: { text: string }) {
  return (
    <View style={styles.perk}>
      <View style={styles.perkStar}>
        <SupporterStar size={18} dim />
      </View>
      <Text tone="mist" style={styles.flex}>
        {text}
      </Text>
    </View>
  );
}

function Plan({
  product,
  price,
  selected,
  yours,
  onPress,
}: {
  product: Product;
  price: string | null;
  selected: boolean;
  yours: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={`${product.name}${price ? `, ${price}${per(product)}` : ''}${yours ? ', yours' : ''}`}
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
          <Text variant="caption">{product.line}</Text>
        </View>
        {price ? (
          <View style={styles.price}>
            <Text>{price}</Text>
            {product.period ? <Text variant="caption">{`a ${product.period}`}</Text> : <Text variant="caption">once</Text>}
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
  letter: { maxWidth: 520 },
  perk: { flexDirection: 'row', gap: space.md, paddingVertical: space.sm, alignItems: 'flex-start' },
  perkStar: { paddingTop: 3 },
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
  tipNote: { paddingTop: space.sm },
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
