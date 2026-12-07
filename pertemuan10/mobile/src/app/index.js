import { useCallback, useEffect, useState } from 'react';
import { FlatList, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import {
  ActivityIndicator,
  Button,
  Card,
  Dialog,
  Divider,
  IconButton,
  Portal,
  Snackbar,
  Text,
  TextInput,
} from 'react-native-paper';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  createMahasiswa,
  deleteMahasiswa,
  getMahasiswa,
  getMahasiswaById,
  updateMahasiswa,
} from '../services/mahasiswa';

const emptyForm = { idMahasiswa: '', nama: '', prodi: '', angkatan: '' };

// Mengambil pesan dari Error atau menyediakan pesan untuk kesalahan dengan bentuk lain.
function errorMessage(error) {
  return error instanceof Error ? error.message : 'Terjadi kesalahan yang tidak diketahui.';
}

// Menampilkan daftar mahasiswa serta mengelola bottom sheet dan dialog CRUD.
export default function MahasiswaScreen() {
  const insets = useSafeAreaInsets();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [message, setMessage] = useState('');
  const [dialog, setDialog] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');

  // Memuat ulang daftar dan menyimpan status pemuatan atau pesan kesalahannya.
  const loadStudents = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      setStudents(await getMahasiswa());
    } catch (error) {
      setLoadError(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  // Memuat daftar saat layar pertama dibuka; active mencegah pembaruan setelah layar dilepas.
  useEffect(() => {
    let active = true;
    getMahasiswa()
      .then((data) => { if (active) setStudents(data); })
      .catch((error) => { if (active) setLoadError(errorMessage(error)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  // Mengambil detail berdasarkan ID sebelum membuka bottom sheet.
  async function showDetail(id) {
    setBusy(true);
    try {
      setForm(await getMahasiswaById(id));
      setDialog('detail');
    } catch (error) {
      setMessage(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  // Memvalidasi form, lalu menambah atau mengubah data sesuai dialog yang aktif.
  async function save() {
    const clean = {
      idMahasiswa: form.idMahasiswa.trim(),
      nama: form.nama.trim(),
      prodi: form.prodi.trim(),
      angkatan: form.angkatan.trim(),
    };
    if (!clean.idMahasiswa || !clean.nama || !clean.prodi || !clean.angkatan) {
      setFormError('Semua kolom wajib diisi.');
      return;
    }
    setBusy(true);
    setFormError('');
    try {
      if (dialog === 'edit') {
        await updateMahasiswa(clean);
      } else {
        await createMahasiswa(clean);
      }
      setDialog(null);
      setMessage(dialog === 'edit' ? 'Data berhasil diperbarui.' : 'Mahasiswa berhasil ditambahkan.');
      await loadStudents();
    } catch (error) {
      setFormError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  // Menghapus mahasiswa yang dipilih, lalu memuat ulang daftar jika berhasil.
  async function remove() {
    setBusy(true);
    try {
      await deleteMahasiswa(form.idMahasiswa);
      setDialog(null);
      setMessage('Data mahasiswa berhasil dihapus.');
      await loadStudents();
    } catch (error) {
      setMessage(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  // Menutup dialog dan menghapus pesan form hanya saat tidak ada operasi berlangsung.
  const hideDialog = () => {
    if (!busy) {
      setDialog(null);
      setFormError('');
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <FlatList
        data={students}
        keyExtractor={(item) => item.idMahasiswa}
        contentContainerStyle={styles.list}
        refreshing={loading}
        onRefresh={loadStudents}
        ListHeaderComponent={
          <View>
            <Text variant="labelLarge" style={styles.eyebrow}>DIREKTORI KAMPUS</Text>
            <View style={styles.titleRow}>
              <View style={styles.titleText}>
                <Text variant="headlineMedium" style={styles.title}>Data mahasiswa</Text>
                <Text variant="bodyMedium" style={styles.subtitle}>Kelola data mahasiswa dalam satu tempat.</Text>
              </View>
              <IconButton icon="refresh" accessibilityLabel="Muat ulang data" disabled={loading || busy} onPress={loadStudents} />
            </View>
            <Button
              mode="contained"
              icon="plus"
              disabled={busy}
              onPress={() => { setForm(emptyForm); setFormError(''); setDialog('create'); }}
              style={styles.addButton}>
              Tambah Mahasiswa
            </Button>
            <View style={styles.sectionRow}>
              <Text variant="titleMedium" style={styles.sectionTitle}>Daftar mahasiswa</Text>
              <Text variant="labelLarge" style={styles.count}>{students.length} mahasiswa</Text>
            </View>
            {loadError ? (
              <Card mode="outlined" style={styles.errorCard}>
                <Card.Content>
                  <Text style={styles.errorText}>{loadError}</Text>
                  <Button onPress={loadStudents} disabled={loading}>Coba lagi</Button>
                </Card.Content>
              </Card>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          !loading && !loadError ? (
            <Card mode="outlined" style={styles.card}>
              <Card.Content style={styles.empty}>
                <Text variant="titleMedium">Belum ada mahasiswa</Text>
                <Text variant="bodyMedium" style={styles.subtitle}>Tambahkan data mahasiswa untuk memulai.</Text>
              </Card.Content>
            </Card>
          ) : loading ? <ActivityIndicator style={styles.spinner} /> : null
        }
        renderItem={({ item }) => (
          <Card mode="outlined" style={styles.card} onPress={() => showDetail(item.idMahasiswa)} disabled={busy}>
            <Card.Content>
              <View style={styles.cardHeading}>
                <View style={styles.avatar}>
                  <Text variant="titleMedium" style={styles.avatarText}>{item.nama.trim().charAt(0).toUpperCase()}</Text>
                </View>
                <View style={styles.cardInfo}>
                  <Text variant="titleMedium" style={styles.name}>{item.nama}</Text>
                  <Text variant="bodyMedium" style={styles.subtitle}>{item.idMahasiswa}</Text>
                </View>
                <IconButton icon="chevron-right" accessibilityLabel={`Lihat detail ${item.nama}`} onPress={() => showDetail(item.idMahasiswa)} disabled={busy} />
              </View>
              <Divider style={styles.divider} />
              <Text variant="bodyMedium" style={styles.program}>{item.prodi}</Text>
              <Text variant="bodySmall" style={styles.subtitle}>Angkatan {item.angkatan}</Text>
            </Card.Content>
          </Card>
        )}
      />
      <Modal visible={dialog === 'detail'} transparent animationType="slide" onRequestClose={hideDialog}>
        <View style={styles.sheetOverlay}>
          <Pressable
            style={StyleSheet.absoluteFill}
            accessibilityRole="button"
            accessibilityLabel="Tutup detail mahasiswa"
            onPress={hideDialog}
          />
          <View
            style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 20) }]}
            accessibilityViewIsModal
            onAccessibilityEscape={hideDialog}>
            <View style={styles.sheetHeader}>
              <Text variant="titleLarge" style={styles.name}>Detail mahasiswa</Text>
              <IconButton icon="close" accessibilityLabel="Tutup detail mahasiswa" onPress={hideDialog} />
            </View>
            <ScrollView style={styles.sheetContent}>
              <Text variant="titleLarge" style={styles.name}>{form.nama}</Text>
              <Text style={styles.detail}>NIM: {form.idMahasiswa}</Text>
              <Text style={styles.detail}>Program studi: {form.prodi}</Text>
              <Text style={styles.detail}>Angkatan: {form.angkatan}</Text>
            </ScrollView>
            <View style={styles.sheetActions}>
              <Button textColor="#B3261E" onPress={() => setDialog('delete')}>Hapus</Button>
              <Button mode="contained" onPress={() => { setFormError(''); setDialog('edit'); }}>Edit</Button>
            </View>
          </View>
        </View>
      </Modal>
      <Portal>
        <Dialog visible={dialog === 'create' || dialog === 'edit'} onDismiss={hideDialog}>
          <Dialog.Title>{dialog === 'edit' ? 'Edit mahasiswa' : 'Tambah mahasiswa'}</Dialog.Title>
          <Dialog.ScrollArea style={styles.dialogScroll}>
            <ScrollView keyboardShouldPersistTaps="handled">
              <TextInput label="NIM" mode="outlined" value={form.idMahasiswa} disabled={dialog === 'edit' || busy} onChangeText={(idMahasiswa) => setForm({ ...form, idMahasiswa })} style={styles.input} />
              <TextInput label="Nama" mode="outlined" value={form.nama} disabled={busy} onChangeText={(nama) => setForm({ ...form, nama })} style={styles.input} />
              <TextInput label="Program studi" mode="outlined" value={form.prodi} disabled={busy} onChangeText={(prodi) => setForm({ ...form, prodi })} style={styles.input} />
              <TextInput label="Angkatan" mode="outlined" keyboardType="number-pad" value={form.angkatan} disabled={busy} onChangeText={(angkatan) => setForm({ ...form, angkatan })} style={styles.input} />
              {formError ? <Text style={styles.errorText}>{formError}</Text> : null}
            </ScrollView>
          </Dialog.ScrollArea>
          <Dialog.Actions>
            <Button onPress={hideDialog} disabled={busy}>Batal</Button>
            <Button onPress={save} loading={busy} disabled={busy}>Simpan</Button>
          </Dialog.Actions>
        </Dialog>
        <Dialog visible={dialog === 'delete'} onDismiss={hideDialog}>
          <Dialog.Title>Hapus mahasiswa?</Dialog.Title>
          <Dialog.Content>
            <Text>Data {form.nama} ({form.idMahasiswa}) akan dihapus. Tindakan ini tidak dapat dibatalkan.</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDialog('detail')} disabled={busy}>Batal</Button>
            <Button textColor="#B3261E" onPress={remove} loading={busy} disabled={busy}>Hapus</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
      <Snackbar visible={!!message} onDismiss={() => setMessage('')} duration={4000}>{message}</Snackbar>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F5F7FB' },
  list: { padding: 20, paddingBottom: 40, maxWidth: 720, width: '100%', alignSelf: 'center' },
  eyebrow: { color: '#2455A4', letterSpacing: 1.4, marginTop: 16 },
  titleRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  titleText: { flex: 1 },
  title: { color: '#16243B', fontWeight: '700' },
  subtitle: { color: '#5E6B7E', marginTop: 4 },
  addButton: { marginTop: 24, borderRadius: 12, paddingVertical: 3 },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 32, marginBottom: 12 },
  sectionTitle: { color: '#16243B', fontWeight: '700' },
  count: { color: '#5E6B7E' },
  card: { backgroundColor: '#FFFFFF', borderColor: '#DEE5EF', borderRadius: 16, marginBottom: 12 },
  cardHeading: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 48, height: 48, borderRadius: 16, backgroundColor: '#E8F0FF', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  avatarText: { color: '#2455A4', fontWeight: '700' },
  cardInfo: { flex: 1 },
  name: { color: '#16243B', fontWeight: '700' },
  divider: { marginVertical: 14 },
  program: { color: '#34445C' },
  empty: { alignItems: 'center', paddingVertical: 30 },
  spinner: { marginTop: 24 },
  errorCard: { marginBottom: 12, borderColor: '#E7B8B4', backgroundColor: '#FFF8F7' },
  errorText: { color: '#B3261E', marginVertical: 8 },
  detail: { marginTop: 10 },
  sheetOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0, 0, 0, 0.45)' },
  sheet: { width: '100%', maxWidth: 720, maxHeight: '90%', alignSelf: 'center', backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 24, paddingTop: 12 },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sheetContent: { flexShrink: 1, marginTop: 12 },
  sheetActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, marginTop: 24 },
  dialogScroll: { maxHeight: 420, paddingHorizontal: 24 },
  input: { marginBottom: 12 },
});
