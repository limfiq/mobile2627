import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import {
  Button,
  Card,
  Chip,
  Dialog,
  Divider,
  Icon,
  Portal,
  Text,
  useTheme,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BadgeStok } from '../../components/BadgeStok';
import { LayarError, LayarMemuat } from '../../components/StatusScreen';
import { deleteBarang, getBarangById } from '../../services/barang';
import { formatRupiah, formatTanggal } from '../../utils/format';

function Baris({ label, nilai, tebal = false }) {
  return (
    <View style={styles.baris}>
      <Text variant="bodyMedium" style={styles.label}>
        {label}
      </Text>
      <Text variant="bodyMedium" style={[styles.nilai, tebal ? styles.tebal : null]}>
        {nilai}
      </Text>
    </View>
  );
}

export default function DetailBarangScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const theme = useTheme();

  const [barang, setBarang] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dialogHapus, setDialogHapus] = useState(false);
  const [menghapus, setMenghapus] = useState(false);
  const [errorHapus, setErrorHapus] = useState('');

  const muat = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      setBarang(await getBarangById(id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat detail barang.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      muat();
    }, [muat]),
  );

  const hapus = async () => {
    setMenghapus(true);
    setErrorHapus('');

    try {
      await deleteBarang(id);
      setDialogHapus(false);

      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace('/barang');
      }
    } catch (err) {
      setErrorHapus(err instanceof Error ? err.message : 'Gagal menghapus barang.');
    } finally {
      setMenghapus(false);
    }
  };

  if (!barang) {
    if (loading) {
      return <LayarMemuat pesan="Memuat detail barang..." />;
    }

    return <LayarError pesan={error || 'Barang tidak ditemukan.'} onCobaLagi={muat} />;
  }

  return (
    <SafeAreaView style={styles.aman} edges={['left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.heroAtas}>
            <Chip compact style={styles.chip}>
              {barang.kategori}
            </Chip>
            <BadgeStok stok={barang.stok} minStok={barang.minStok} />
          </View>
          <Text variant="headlineSmall" style={styles.nama}>
            {barang.nama}
          </Text>
          <Text variant="bodySmall" style={styles.kode}>
            {barang.kode} · {barang.satuan}
          </Text>
        </View>

        <Card style={styles.kartu} mode="elevated">
          <Card.Content>
            <Text variant="titleMedium" style={styles.judulKartu}>
              Harga & Stok
            </Text>
            <Baris label="Harga beli" nilai={formatRupiah(barang.hargaBeli)} />
            <Baris label="Harga jual" nilai={formatRupiah(barang.hargaJual)} tebal />
            <Divider style={styles.pemisah} />
            <Baris label="Stok saat ini" nilai={`${barang.stok} ${barang.satuan}`} />
            <Baris label="Stok minimum" nilai={`${barang.minStok} ${barang.satuan}`} />
          </Card.Content>
        </Card>

        <Card style={styles.kartu} mode="elevated">
          <Card.Content>
            <Text variant="titleMedium" style={styles.judulKartu}>
              Informasi Lain
            </Text>
            <Baris label="Supplier" nilai={barang.supplier || '-'} />
            <View style={styles.blokDeskripsi}>
              <Text variant="bodyMedium" style={styles.label}>
                Deskripsi
              </Text>
              <Text variant="bodyMedium" style={styles.deskripsi}>
                {barang.deskripsi || '-'}
              </Text>
            </View>
            <Divider style={styles.pemisah} />
            <View style={styles.waktu}>
              <Icon source="clock-outline" size={14} color={theme.colors.onSurfaceVariant} />
              <Text variant="bodySmall" style={styles.waktuTeks}>
                Diperbarui {formatTanggal(barang.updatedAt)}
              </Text>
            </View>
          </Card.Content>
        </Card>

        <Button
          mode="contained"
          icon="pencil-outline"
          style={styles.tombol}
          contentStyle={styles.isiTombol}
          onPress={() => router.push(`/barang/edit/${barang.id}`)}
        >
          Ubah Barang
        </Button>
        <Button
          mode="outlined"
          icon="trash-can-outline"
          textColor={theme.colors.error}
          style={[styles.tombol, styles.tombolHapus]}
          onPress={() => {
            setErrorHapus('');
            setDialogHapus(true);
          }}
        >
          Hapus Barang
        </Button>
      </ScrollView>

      <Portal>
        <Dialog visible={dialogHapus} onDismiss={() => (menghapus ? null : setDialogHapus(false))}>
          <Dialog.Title>Hapus barang?</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">
              Barang &quot;{barang.nama}&quot; akan dihapus permanen dan tidak dapat dikembalikan.
            </Text>
            {errorHapus ? (
              <Text variant="bodySmall" style={styles.errorHapus}>
                {errorHapus}
              </Text>
            ) : null}
          </Dialog.Content>
          <Dialog.Actions>
            <Button disabled={menghapus} onPress={() => setDialogHapus(false)}>
              Batal
            </Button>
            <Button
              textColor={theme.colors.error}
              loading={menghapus}
              disabled={menghapus}
              onPress={hapus}
            >
              Hapus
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
  scroll: {
    padding: 16,
    paddingBottom: 40,
  },
  hero: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
  },
  heroAtas: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  chip: {
    alignSelf: 'flex-start',
    backgroundColor: '#E4EFEC',
  },
  nama: {
    fontWeight: '800',
    marginTop: 10,
  },
  kode: {
    marginTop: 4,
    opacity: 0.6,
    letterSpacing: 0.4,
  },
  kartu: {
    borderRadius: 18,
    marginBottom: 14,
    backgroundColor: '#FFFFFF',
  },
  judulKartu: {
    fontWeight: '700',
    marginBottom: 10,
  },
  baris: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 5,
  },
  label: {
    opacity: 0.65,
  },
  nilai: {
    flexShrink: 1,
    textAlign: 'right',
  },
  tebal: {
    fontWeight: '700',
    color: '#0F766E',
  },
  pemisah: {
    marginVertical: 10,
  },
  blokDeskripsi: {
    marginTop: 8,
  },
  deskripsi: {
    marginTop: 4,
    lineHeight: 21,
  },
  waktu: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  waktuTeks: {
    opacity: 0.6,
  },
  tombol: {
    borderRadius: 14,
  },
  isiTombol: {
    paddingVertical: 6,
  },
  tombolHapus: {
    marginTop: 10,
  },
  errorHapus: {
    marginTop: 10,
    color: '#B3261E',
  },
});
