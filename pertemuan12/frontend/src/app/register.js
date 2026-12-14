import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, HelperText, Text, TextInput } from 'react-native-paper';

import { AuthShell } from '../components/AuthShell';
import { useAuth } from '../context/AuthContext';

export default function RegisterScreen() {
  const { token, register } = useAuth();
  const router = useRouter();

  const [nama, setNama] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [tampilPassword, setTampilPassword] = useState(false);
  const [error, setError] = useState('');
  const [proses, setProses] = useState(false);

  if (token) {
    return <Redirect href="/barang" />;
  }

  async function daftar() {
    if (!nama.trim() || !username.trim() || !password) {
      setError('Nama, username, dan password wajib diisi.');
      return;
    }

    if (username.trim().length < 3) {
      setError('Username minimal 3 karakter.');
      return;
    }

    if (password.length < 6) {
      setError('Password minimal 6 karakter.');
      return;
    }

    setError('');
    setProses(true);

    try {
      await register({ nama: nama.trim(), username: username.trim(), password });
      router.replace('/barang');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mendaftar.');
    } finally {
      setProses(false);
    }
  }

  return (
    <AuthShell judul="Daftar Akun" subjudul="Buat akun untuk mulai mencatat stok barang UMKM.">
      <TextInput
        mode="outlined"
        label="Nama lengkap"
        value={nama}
        onChangeText={setNama}
        autoCapitalize="words"
        style={styles.input}
      />
      <TextInput
        mode="outlined"
        label="Username"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="username-new"
        style={styles.input}
      />
      <TextInput
        mode="outlined"
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry={!tampilPassword}
        autoCapitalize="none"
        style={styles.input}
        right={
          <TextInput.Icon
            icon={tampilPassword ? 'eye-off-outline' : 'eye-outline'}
            onPress={() => setTampilPassword((sebelumnya) => !sebelumnya)}
          />
        }
      />
      <HelperText type="info" visible style={styles.petunjuk}>
        Password minimal 6 karakter.
      </HelperText>

      <HelperText type="error" visible={Boolean(error)} style={styles.error}>
        {error}
      </HelperText>

      <Button
        mode="contained"
        onPress={daftar}
        loading={proses}
        disabled={proses}
        style={styles.tombol}
        contentStyle={styles.isiTombol}
      >
        {proses ? 'Mendaftarkan...' : 'Daftar'}
      </Button>

      <View style={styles.pemisah} />

      <Text variant="bodySmall" style={styles.teksBawah}>
        Sudah punya akun?
      </Text>
      <Button mode="text" onPress={() => (router.canGoBack() ? router.back() : router.replace('/login'))}>
        Kembali ke halaman masuk
      </Button>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  input: {
    marginBottom: 10,
    backgroundColor: '#FFFFFF',
  },
  petunjuk: {
    marginTop: -4,
  },
  error: {
    marginBottom: 2,
  },
  tombol: {
    borderRadius: 14,
    marginTop: 4,
  },
  isiTombol: {
    paddingVertical: 6,
  },
  pemisah: {
    height: 8,
  },
  teksBawah: {
    textAlign: 'center',
    opacity: 0.7,
  },
});
