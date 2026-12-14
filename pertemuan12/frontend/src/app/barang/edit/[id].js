import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';

import { BarangForm } from '../../../components/BarangForm';
import { LayarError, LayarMemuat } from '../../../components/StatusScreen';
import { getBarangById, updateBarang } from '../../../services/barang';

export default function EditBarangScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const [barang, setBarang] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const muat = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      setBarang(await getBarangById(id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat barang.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      muat();
    }, [muat]),
  );

  async function simpan(data) {
    await updateBarang(id, data);

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/barang');
    }
  }

  if (!barang) {
    if (loading) {
      return <LayarMemuat pesan="Menyiapkan form..." />;
    }

    return <LayarError pesan={error || 'Barang tidak ditemukan.'} onCobaLagi={muat} />;
  }

  return <BarangForm awal={barang} labelSimpan="Simpan Perubahan" onSubmit={simpan} />;
}
