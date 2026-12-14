import { useRouter } from 'expo-router';

import { BarangForm } from '../../components/BarangForm';
import { createBarang } from '../../services/barang';

export default function TambahBarangScreen() {
  const router = useRouter();

  async function simpan(data) {
    await createBarang(data);

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/barang');
    }
  }

  return <BarangForm labelSimpan="Tambah Barang" onSubmit={simpan} />;
}
