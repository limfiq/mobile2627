import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { warnaStok } from '../theme';

export function BadgeStok({ stok, minStok, ringkas = false }) {
  const kritis = Number(stok) <= Number(minStok);
  const label = ringkas
    ? (kritis ? 'Kritis' : 'Aman')
    : (kritis ? 'Stok kritis' : 'Stok aman');

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: kritis ? warnaStok.kritisLatar : warnaStok.amanLatar },
      ]}
    >
      <Text
        variant="labelSmall"
        style={[styles.teks, { color: kritis ? warnaStok.kritis : warnaStok.aman }]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  teks: {
    fontWeight: '700',
  },
});
