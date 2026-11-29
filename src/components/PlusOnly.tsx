import { Redirect } from 'expo-router';
import type { ReactNode } from 'react';

import type { PlusFeature } from '@/domain/plus';
import { usePlus } from '@/features/purchases/supporter';

/**
 * Wraps a screen that Plus unlocks. Without Plus it opens the Plus page for
 * that feature in its place, so a deep link or an old button cannot slip past.
 */
export function PlusOnly({ feature, children }: { feature: PlusFeature; children: ReactNode }) {
  const { plus, loading } = usePlus();
  if (loading) return null;
  if (!plus) return <Redirect href={{ pathname: '/plus', params: { feature } }} />;
  return <>{children}</>;
}
