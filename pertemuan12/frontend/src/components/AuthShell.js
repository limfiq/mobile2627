import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Icon, Surface, Text, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

export function AuthShell({ judul, subjudul, children }) {
  const theme = useTheme();

  return (
    <SafeAreaView style={[styles.aman, { backgroundColor: theme.colors.primary }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.hero}>
            <View style={styles.logo}>
              <Icon source="storefront-outline" size={36} color={theme.colors.primary} />
            </View>
            <Text variant="headlineMedium" style={styles.judulApl}>
              Barang UMKM
            </Text>
            <Text variant="bodyMedium" style={styles.subjudulApl}>
              Catat stok dagangan dengan rapi
            </Text>
          </View>

          <Surface style={styles.kartu} elevation={2}>
            <Text variant="titleLarge" style={styles.judul}>
              {judul}
            </Text>
            {subjudul ? (
              <Text variant="bodySmall" style={styles.subjudul}>
                {subjudul}
              </Text>
            ) : null}
            <View style={styles.isi}>{children}</View>
          </Surface>

          <Text variant="bodySmall" style={styles.footer}>
            Sistem Informasi Berbasis Mobile
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  aman: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 32,
  },
  hero: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    marginBottom: 14,
  },
  judulApl: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  subjudulApl: {
    color: '#CCFBF1',
    marginTop: 4,
  },
  kartu: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    borderRadius: 24,
    padding: 24,
    backgroundColor: '#FFFFFF',
  },
  judul: {
    fontWeight: '700',
  },
  subjudul: {
    marginTop: 4,
    opacity: 0.7,
  },
  isi: {
    marginTop: 20,
  },
  footer: {
    marginTop: 24,
    textAlign: 'center',
    color: '#CCFBF1',
  },
});
