import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { setPenangananTidakTerautentikasi, setTokenAktif } from '../services/api';
import { login as loginApi, profil, register as registerApi } from '../services/auth';
import { bacaToken, hapusToken, simpanToken } from '../services/storage';

const TOKEN_KEY = 'umkm_token';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(async () => {
    setTokenAktif(null);
    setToken(null);
    setUser(null);

    try {
      await hapusToken(TOKEN_KEY);
    } catch {
      // Token lokal mungkin sudah tidak ada; abaikan.
    }
  }, []);

  // Jika server menolak token (misalnya kedaluwarsa), paksa keluar.
  useEffect(() => {
    setPenangananTidakTerautentikasi(logout);

    return () => setPenangananTidakTerautentikasi(null);
  }, [logout]);

  // Pulihkan sesi dari penyimpanan aman saat aplikasi dibuka.
  useEffect(() => {
    let active = true;

    async function pulihkanSesi() {
      try {
        const tersimpan = await bacaToken(TOKEN_KEY);

        if (!tersimpan) {
          return;
        }

        setTokenAktif(tersimpan);
        const dataUser = await profil();

        if (active) {
          setToken(tersimpan);
          setUser(dataUser);
        }
      } catch {
        setTokenAktif(null);
        try {
          await hapusToken(TOKEN_KEY);
        } catch {
          // Abaikan kegagalan menghapus token lama.
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    pulihkanSesi();

    return () => {
      active = false;
    };
  }, []);

  const simpanSesi = useCallback(async (hasil) => {
    setTokenAktif(hasil.token);
    await simpanToken(TOKEN_KEY, hasil.token);
    setToken(hasil.token);
    setUser(hasil.user);
  }, []);

  const login = useCallback(
    async (kredensial) => {
      const hasil = await loginApi(kredensial);
      await simpanSesi(hasil);
      return hasil;
    },
    [simpanSesi],
  );

  const register = useCallback(
    async (data) => {
      const hasil = await registerApi(data);
      await simpanSesi(hasil);
      return hasil;
    },
    [simpanSesi],
  );

  const value = useMemo(
    () => ({ token, user, loading, login, register, logout }),
    [token, user, loading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth harus dipakai di dalam AuthProvider');
  }

  return context;
}
