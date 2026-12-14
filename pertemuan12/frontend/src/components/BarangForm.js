import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Button, HelperText, Text, TextInput, useTheme } from 'react-native-paper';

const FIELD_ANGKA = [
  ['hargaBeli', 'Harga beli'],
  ['hargaJual', 'Harga jual'],
  ['stok', 'Stok'],
  ['minStok', 'Stok minimum'],
];

function nilaiAwal(awal) {
  return {
    nama: awal?.nama ?? '',
    kategori: awal?.kategori ?? '',
    satuan: awal?.satuan ?? 'Pcs',
    hargaBeli: awal ? String(awal.hargaBeli) : '',
    hargaJual: awal ? String(awal.hargaJual) : '',
    stok: awal ? String(awal.stok) : '',
    minStok: awal ? String(awal.minStok) : '',
    supplier: awal?.supplier ?? '',
    deskripsi: awal?.deskripsi ?? '',
  };
}

export function BarangForm({ awal, labelSimpan = 'Simpan', onSubmit }) {
  const theme = useTheme();
  const [form, setForm] = useState(() => nilaiAwal(awal));
  const [error, setError] = useState('');
  const [menyimpan, setMenyimpan] = useState(false);

  const ubah = (field, value) => {
    setForm((sebelumnya) => ({ ...sebelumnya, [field]: value }));
  };

  const validasi = () => {
    if (!form.nama.trim()) {
      return 'Nama barang wajib diisi.';
    }

    if (!form.kategori.trim()) {
      return 'Kategori wajib diisi.';
    }

    for (const [field, label] of FIELD_ANGKA) {
      const nilai = form[field].trim();

      if (nilai !== '' && !/^\d+$/.test(nilai)) {
        return `${label} harus berupa angka bulat dan tidak boleh negatif.`;
      }
    }

    return '';
  };

  const simpan = async () => {
    const pesan = validasi();

    if (pesan) {
      setError(pesan);
      return;
    }

    setError('');
    setMenyimpan(true);

    try {
      await onSubmit({
        nama: form.nama.trim(),
        kategori: form.kategori.trim(),
        satuan: form.satuan.trim() || 'Pcs',
        hargaBeli: Number(form.hargaBeli || 0),
        hargaJual: Number(form.hargaJual || 0),
        stok: Number(form.stok || 0),
        minStok: Number(form.minStok || 0),
        supplier: form.supplier.trim(),
        deskripsi: form.deskripsi.trim(),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan barang.');
    } finally {
      setMenyimpan(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.grup}>
          <Text variant="titleMedium" style={styles.judulGrup}>
            Informasi Barang
          </Text>
          <TextInput
            mode="outlined"
            label="Nama barang *"
            value={form.nama}
            onChangeText={(value) => ubah('nama', value)}
            style={styles.input}
            autoCapitalize="words"
          />
          <TextInput
            mode="outlined"
            label="Kategori *"
            placeholder="Contoh: Sembako"
            value={form.kategori}
            onChangeText={(value) => ubah('kategori', value)}
            style={styles.input}
            autoCapitalize="words"
          />
          <TextInput
            mode="outlined"
            label="Satuan"
            placeholder="Contoh: Karung, Pcs, Kg"
            value={form.satuan}
            onChangeText={(value) => ubah('satuan', value)}
            style={styles.input}
          />
        </View>

        <View style={styles.grup}>
          <Text variant="titleMedium" style={styles.judulGrup}>
            Harga & Stok
          </Text>
          <View style={styles.baris}>
            <TextInput
              mode="outlined"
              label="Harga beli"
              value={form.hargaBeli}
              onChangeText={(value) => ubah('hargaBeli', value)}
              keyboardType="number-pad"
              style={[styles.input, styles.setengah]}
            />
            <TextInput
              mode="outlined"
              label="Harga jual"
              value={form.hargaJual}
              onChangeText={(value) => ubah('hargaJual', value)}
              keyboardType="number-pad"
              style={[styles.input, styles.setengah]}
            />
          </View>
          <View style={styles.baris}>
            <TextInput
              mode="outlined"
              label="Stok"
              value={form.stok}
              onChangeText={(value) => ubah('stok', value)}
              keyboardType="number-pad"
              style={[styles.input, styles.setengah]}
            />
            <TextInput
              mode="outlined"
              label="Stok minimum"
              value={form.minStok}
              onChangeText={(value) => ubah('minStok', value)}
              keyboardType="number-pad"
              style={[styles.input, styles.setengah]}
            />
          </View>
        </View>

        <View style={styles.grup}>
          <Text variant="titleMedium" style={styles.judulGrup}>
            Pelengkap
          </Text>
          <TextInput
            mode="outlined"
            label="Supplier"
            value={form.supplier}
            onChangeText={(value) => ubah('supplier', value)}
            style={styles.input}
          />
          <TextInput
            mode="outlined"
            label="Deskripsi"
            value={form.deskripsi}
            onChangeText={(value) => ubah('deskripsi', value)}
            style={styles.input}
            multiline
            numberOfLines={4}
          />
        </View>

        <HelperText type="error" visible={Boolean(error)} style={styles.error}>
          {error}
        </HelperText>

        <Button
          mode="contained"
          onPress={simpan}
          loading={menyimpan}
          disabled={menyimpan}
          style={styles.tombol}
          contentStyle={styles.isiTombol}
        >
          {menyimpan ? 'Menyimpan...' : labelSimpan}
        </Button>

        <Text variant="bodySmall" style={[styles.catatan, { color: theme.colors.onSurfaceVariant }]}>
          Tanda * menandakan kolom wajib. Harga dan stok diisi angka tanpa titik.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scroll: {
    padding: 16,
    paddingBottom: 40,
  },
  grup: {
    marginBottom: 20,
  },
  judulGrup: {
    marginBottom: 10,
    fontWeight: '700',
  },
  input: {
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
  },
  baris: {
    flexDirection: 'row',
    gap: 12,
  },
  setengah: {
    flex: 1,
  },
  error: {
    marginBottom: 4,
  },
  tombol: {
    borderRadius: 14,
    marginTop: 4,
  },
  isiTombol: {
    paddingVertical: 6,
  },
  catatan: {
    marginTop: 12,
    textAlign: 'center',
  },
});
