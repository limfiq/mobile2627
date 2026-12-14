import { Redirect, Stack } from 'expo-router';

import { LayarMemuat } from '../../components/StatusScreen';
import { useAuth } from '../../context/AuthContext';
import { theme } from '../../theme';

export default function BarangLayout() {
  const { loading, token } = useAuth();

  if (loading) {
    return <LayarMemuat pesan="Menyiapkan aplikasi..." />;
  }

  if (!token) {
    return <Redirect href="/login" />;
  }

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.primary },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: { fontWeight: '700' },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: theme.colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Barang UMKM' }} />
      <Stack.Screen name="tambah" options={{ title: 'Tambah Barang' }} />
      <Stack.Screen name="[id]" options={{ title: 'Detail Barang' }} />
      <Stack.Screen name="edit/[id]" options={{ title: 'Ubah Barang' }} />
    </Stack>
  );
}
