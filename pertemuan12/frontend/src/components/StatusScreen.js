import { StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Icon, Text, useTheme } from 'react-native-paper';

export function LayarMemuat({ pesan = 'Memuat data...' }) {
  const theme = useTheme();

  return (
    <View style={[styles.layar, { backgroundColor: theme.colors.background }]}>
      <ActivityIndicator size="large" color={theme.colors.primary} />
      <Text variant="bodyMedium" style={styles.pesan}>
        {pesan}
      </Text>
    </View>
  );
}

export function LayarError({ pesan, onCobaLagi }) {
  const theme = useTheme();

  return (
    <View style={[styles.layar, { backgroundColor: theme.colors.background }]}>
      <Icon source="alert-circle-outline" size={48} color={theme.colors.error} />
      <Text variant="titleMedium" style={styles.judulError}>
        Tidak dapat memuat data
      </Text>
      <Text variant="bodyMedium" style={styles.pesan}>
        {pesan}
      </Text>
      {onCobaLagi ? (
        <Button mode="contained" onPress={onCobaLagi} style={styles.tombol}>
          Coba lagi
        </Button>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  layar: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  pesan: {
    marginTop: 12,
    textAlign: 'center',
    opacity: 0.75,
  },
  judulError: {
    marginTop: 12,
    fontWeight: '700',
  },
  tombol: {
    marginTop: 20,
    borderRadius: 12,
  },
});
