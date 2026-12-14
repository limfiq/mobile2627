import { Stack, useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import {
  Button,
  Card,
  Chip,
  Dialog,
  FAB,
  Icon,
  IconButton,
  Portal,
  Searchbar,
  Text,
  useTheme,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BadgeStok } from '../../components/BadgeStok';
import { LayarMemuat } from '../../components/StatusScreen';
import { useAuth } from '../../context/AuthContext';
import { getBarang } from '../../services/barang';
import { warnaStok } from '../../theme';
import { formatRupiah } from '../../utils/format';

function KartuBarang({ item, onPress }) {
  const kritis = item.stok <= item.minStok;

  return (
    <Card style={styles.kartu} mode="elevated" onPress={onPress}>
      <Card.Content>
        <View style={styles.kartuAtas}>
          <View style={styles.kartuInfo}>
            <Text variant="labelSmall" style={styles.kode}>
              {item.kode}
            </Text>
            <Text variant="titleMedium" style={styles.namaBarang} numberOfLines={2}>
              {item.nama}
            </Text>
            <Text variant="bodySmall" style={styles.kategoriBarang}>
              {item.kategori} · {item.satuan}
            </Text>
          </View>
          <BadgeStok stok={item.stok} minStok={item.minStok} ringkas />
        </View>

        <View style={styles.kartuBawah}>
          <Text variant="titleSmall" style={styles.harga}>
            {formatRupiah(item.hargaJual)}
          </Text>
          <View style={styles.stokInfo}>
            <Icon
              source="package-variant-closed"
              size={16}
              color={kritis ? warnaStok.kritis : warnaStok.aman}
            />
            <Text
              variant="bodySmall"
              style={{ color: kritis ? warnaStok.kritis : warnaStok.aman }}
            >
              Stok {item.stok} / min {item.minStok}
            </Text>
          </View>
        </View>
      </Card.Content>
    </Card>
  );
}

export default function BarangListScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { user, logout } = useAuth();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [cari, setCari] = useState('');
  const [kategori, setKategori] = useState('Semua');
  const [hanyaKritis, setHanyaKritis] = useState(false);
  const [dialogKeluar, setDialogKeluar] = useState(false);

  const muat = useCallback(async (mode = 'awal') => {
    if (mode === 'refresh') {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError('');

    try {
      setItems(await getBarang());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat barang.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      muat();
    }, [muat]),
  );

  const daftarKategori = useMemo(() => {
    const unik = new Set(items.map((item) => item.kategori).filter(Boolean));
    return ['Semua', ...Array.from(unik).sort((a, b) => a.localeCompare(b))];
  }, [items]);

  const kategoriAktif = daftarKategori.includes(kategori) ? kategori : 'Semua';

  const tampil = useMemo(() => {
    const kata = cari.trim().toLowerCase();

    return items.filter((item) => {
      if (kata) {
        const teks = `${item.nama} ${item.kode} ${item.kategori}`.toLowerCase();

        if (!teks.includes(kata)) {
          return false;
        }
      }

      if (kategoriAktif !== 'Semua' && item.kategori !== kategoriAktif) {
        return false;
      }

      if (hanyaKritis && item.stok > item.minStok) {
        return false;
      }

      return true;
    });
  }, [items, cari, kategoriAktif, hanyaKritis]);

  const totalKritis = useMemo(
    () => items.filter((item) => item.stok <= item.minStok).length,
    [items],
  );

  const keluar = async () => {
    setDialogKeluar(false);
    await logout();
    router.replace('/login');
  };

  const bukaTambah = () => router.push('/barang/tambah');

  if (loading && items.length === 0) {
    return <LayarMemuat pesan="Memuat daftar barang..." />;
  }

  return (
    <SafeAreaView style={styles.aman} edges={['left', 'right', 'bottom']}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <IconButton
              icon="logout"
              iconColor="#FFFFFF"
              accessibilityLabel="Keluar akun"
              onPress={() => setDialogKeluar(true)}
            />
          ),
        }}
      />

      <FlatList
        data={tampil}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.daftar}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => muat('refresh')}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
        ListHeaderComponent={
          <View>
            <View style={styles.sapaan}>
              <View style={styles.sapaanAtas}>
                <View style={styles.flex}>
                  <Text variant="bodyMedium" style={styles.halo}>
                    Halo, {user?.nama || 'Pengguna'}
                  </Text>
                  <Text variant="headlineMedium" style={styles.totalAngka}>
                    {items.length}
                  </Text>
                  <Text variant="bodySmall" style={styles.totalLabel}>
                    barang tercatat
                  </Text>
                </View>
                <View style={styles.ikonStok}>
                  <Icon source="package-variant" size={34} color="#FFFFFF" />
                </View>
              </View>

              <View style={styles.pilKritis}>
                <Icon
                  source={totalKritis > 0 ? 'alert-outline' : 'check-circle-outline'}
                  size={16}
                  color="#FFFFFF"
                />
                <Text variant="labelMedium" style={styles.teksPil}>
                  {totalKritis > 0
                    ? `${totalKritis} barang stok kritis`
                    : 'Semua stok aman'}
                </Text>
              </View>
            </View>

            <Searchbar
              placeholder="Cari nama, kode, atau kategori"
              value={cari}
              onChangeText={setCari}
              style={styles.searchbar}
              inputStyle={styles.searchInput}
            />

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipBaris}
            >
              {daftarKategori.map((namaKategori) => (
                <Chip
                  key={namaKategori}
                  selected={kategoriAktif === namaKategori}
                  showSelectedCheck={false}
                  onPress={() => setKategori(namaKategori)}
                  style={styles.chip}
                >
                  {namaKategori}
                </Chip>
              ))}
              <Chip
                icon={hanyaKritis ? 'alert' : 'alert-outline'}
                selected={hanyaKritis}
                showSelectedCheck={false}
                onPress={() => setHanyaKritis((sebelumnya) => !sebelumnya)}
                style={styles.chip}
                selectedColor={warnaStok.kritis}
              >
                Stok kritis
              </Chip>
            </ScrollView>

            {error ? (
              <View style={styles.errorBox}>
                <Icon source="alert-circle-outline" size={20} color={theme.colors.error} />
                <Text variant="bodySmall" style={styles.errorTeks}>
                  {error}
                </Text>
                <Button compact onPress={() => muat()}>
                  Coba lagi
                </Button>
              </View>
            ) : null}

            <Text variant="labelMedium" style={styles.jumlahTampil}>
              {tampil.length} barang ditampilkan
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.kosong}>
            <Icon source="package-variant-closed" size={56} color={theme.colors.outline} />
            <Text variant="titleMedium" style={styles.kosongJudul}>
              {items.length === 0 ? 'Belum ada barang' : 'Barang tidak ditemukan'}
            </Text>
            <Text variant="bodySmall" style={styles.kosongTeks}>
              {items.length === 0
                ? 'Tambahkan barang pertama Anda untuk mulai mencatat stok.'
                : 'Coba ubah kata kunci atau filter yang dipilih.'}
            </Text>
            {items.length === 0 ? (
              <Button mode="contained" icon="plus" onPress={bukaTambah} style={styles.tombolKosong}>
                Tambahkan Barang
              </Button>
            ) : null}
          </View>
        }
        renderItem={({ item }) => (
          <KartuBarang item={item} onPress={() => router.push(`/barang/${item.id}`)} />
        )}
      />

      <FAB
        icon="plus"
        label="Tambah"
        style={styles.fab}
        onPress={bukaTambah}
        color="#FFFFFF"
      />

      <Portal>
        <Dialog visible={dialogKeluar} onDismiss={() => setDialogKeluar(false)}>
          <Dialog.Title>Keluar akun?</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">
              Anda perlu masuk kembali untuk mengelola barang.
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDialogKeluar(false)}>Batal</Button>
            <Button textColor={theme.colors.error} onPress={keluar}>
              Keluar
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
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
  daftar: {
    padding: 16,
    paddingBottom: 110,
  },
  sapaan: {
    backgroundColor: '#0F766E',
    borderRadius: 22,
    padding: 18,
    marginBottom: 16,
  },
  sapaanAtas: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  halo: {
    color: '#CCFBF1',
  },
  totalAngka: {
    color: '#FFFFFF',
    fontWeight: '800',
    marginTop: 2,
  },
  totalLabel: {
    color: '#CCFBF1',
  },
  ikonStok: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pilKritis: {
    marginTop: 14,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  teksPil: {
    color: '#FFFFFF',
  },
  searchbar: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#DCE7E4',
    elevation: 0,
  },
  searchInput: {
    fontSize: 14,
  },
  chipBaris: {
    gap: 8,
    paddingVertical: 12,
    paddingRight: 8,
  },
  chip: {
    backgroundColor: '#FFFFFF',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEE2E2',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  errorTeks: {
    flex: 1,
    color: '#7F1D1D',
  },
  jumlahTampil: {
    marginTop: 8,
    marginBottom: 10,
    opacity: 0.6,
  },
  kartu: {
    marginBottom: 12,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
  },
  kartuAtas: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  kartuInfo: {
    flex: 1,
  },
  kode: {
    color: '#0F766E',
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  namaBarang: {
    fontWeight: '700',
    marginTop: 2,
  },
  kategoriBarang: {
    marginTop: 2,
    opacity: 0.65,
  },
  kartuBawah: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    gap: 8,
  },
  harga: {
    color: '#0F766E',
    fontWeight: '700',
  },
  stokInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  kosong: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  kosongJudul: {
    marginTop: 14,
    fontWeight: '700',
  },
  kosongTeks: {
    marginTop: 6,
    textAlign: 'center',
    opacity: 0.65,
  },
  tombolKosong: {
    marginTop: 20,
    borderRadius: 12,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 20,
    backgroundColor: '#B45309',
  },
});
