import { StyleSheet, View } from 'react-native';
import { Surface, Text, useTheme } from 'react-native-paper';

import { Radius } from '@/constants/layout';
import { Spacing } from '@/constants/theme';
import { formatMoney } from '@/domain/pricing';
import type { PriceBreakdown } from '@/models/booking';

function Line({ label, amount }: { label: string; amount: number }) {
  return (
    <View style={styles.line}>
      <Text variant="bodyMedium">{label}</Text>
      <Text variant="bodyMedium">{formatMoney(amount)}</Text>
    </View>
  );
}

/** Itemised price so nothing is hidden until the end (FE#2, finding F1). */
export function PriceSummary({ price }: { price: PriceBreakdown }) {
  const theme = useTheme();

  return (
    <Surface elevation={0} style={[styles.box, { backgroundColor: theme.colors.surfaceVariant }]}>
      <Line label={`Rental (${price.days} day${price.days === 1 ? '' : 's'})`} amount={price.basePrice} />
      <Line label="Insurance" amount={price.insuranceCost} />
      {price.fees > 0 && <Line label="One-way fee" amount={price.fees} />}
      <View style={[styles.total, { borderTopColor: theme.colors.outlineVariant }]}>
        <Text variant="titleMedium" style={styles.bold}>
          Total
        </Text>
        <Text variant="titleLarge" style={[styles.bold, { color: theme.colors.primary }]}>
          {formatMoney(price.totalPrice)}
        </Text>
      </View>
    </Surface>
  );
}

const styles = StyleSheet.create({
  box: {
    borderRadius: Radius.lg,
    padding: Spacing.three,
    gap: Spacing.one,
  },
  line: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.two,
  },
  total: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    marginTop: Spacing.one,
    paddingTop: Spacing.two,
  },
  bold: {
    fontWeight: '700',
  },
});
