import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, HelperText, Text, TextInput } from 'react-native-paper';

import { AuthShell } from '../components/AuthShell';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen() {
  const { token, login } = useAuth();
  const router = useRouter();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [tampilPassword, setTampilPassword] = useState(false);
  const [error, setError] = useState('');
  const [proses, setProses] = useState(false);

  if (token) {
    return <Redirect href="/barang" />;
  }

  async function masuk() {
    if (!username.trim() || !password) {
      setError('Username dan password wajib diisi.');
      return;
    }

    setError('');
    setProses(true);

    try {
      await login({ username: username.trim(), password });
      router.replace('/barang');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal masuk.');
    } finally {
      setProses(false);
    }
  }

  return (
    <AuthShell judul="Masuk" subjudul="Gunakan akun yang sudah terdaftar untuk mengelola barang.">
      <TextInput
        mode="outlined"
        label="Username"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="username"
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
        returnKeyType="send"
        onSubmitEditing={masuk}
        right={
          <TextInput.Icon
            icon={tampilPassword ? 'eye-off-outline' : 'eye-outline'}
            onPress={() => setTampilPassword((sebelumnya) => !sebelumnya)}
          />
        }
      />

      <HelperText type="error" visible={Boolean(error)} style={styles.error}>
        {error}
      </HelperText>

      <Button
        mode="contained"
        onPress={masuk}
        loading={proses}
        disabled={proses}
        style={styles.tombol}
        contentStyle={styles.isiTombol}
      >
        {proses ? 'Memeriksa...' : 'Masuk'}
      </Button>

      <View style={styles.pemisah} />

      <Text variant="bodySmall" style={styles.teksBawah}>
        Belum punya akun?
      </Text>
      <Button mode="text" onPress={() => router.push('/register')}>
        Daftar sekarang
      </Button>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  input: {
    marginBottom: 10,
    backgroundColor: '#FFFFFF',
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
