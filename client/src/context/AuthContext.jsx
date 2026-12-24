import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  TOKEN_STORAGE_KEY,
  UNAUTHORIZED_EVENT,
  USER_STORAGE_KEY,
  authApi,
  extractErrorMessage,
  isNetworkOrUnavailableError,
  profileApi,
} from '../services/api';
import { AuthContext } from './contexts';

function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [user, setUser] = useState(() => readStoredUser());
  const [isLoading, setIsLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)));
  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const persistSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const refreshProfile = useCallback(async () => {
    const activeToken = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!activeToken) {
      setIsLoading(false);
      return null;
    }

    try {
      const response = await profileApi.getProfile();
      const fetchedUser = response?.data?.data?.user;
      if (fetchedUser) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(fetchedUser));
        setUser(fetchedUser);
      }
      return fetchedUser || null;
    } catch (error) {
      if (isNetworkOrUnavailableError(error)) {
        const storedUser = readStoredUser();
        if (storedUser) {
          setUser(storedUser);
          return storedUser;
        }
      } else if (error?.response?.status === 401) {
        clearSession();
      }
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession();
    };
    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
  }, [clearSession]);

  const login = useCallback(
    async ({ email, password }) => {
      try {
        const response = await authApi.login({ email: email.trim().toLowerCase(), password });
        const payload = response?.data;
        const accessToken = payload?.data?.accessToken;
        const loggedUser = payload?.data?.user;

        if (!accessToken || !loggedUser) {
          throw new Error('Respons login tidak lengkap.');
        }

        persistSession(accessToken, loggedUser);
        return {
          success: true,
          demoMode: false,
          message: payload?.message || 'Login berhasil',
          user: loggedUser,
        };
      } catch (error) {
        throw new Error(extractErrorMessage(error, 'Email atau kata sandi salah.'));
      }
    },
    [persistSession]
  );

  const register = useCallback(
    async ({ nama, email, password }) => {
      const normalizedEmail = email.trim().toLowerCase();
      const trimmedName = nama.trim();
      try {
        const response = await authApi.register({
          nama: trimmedName,
          email: normalizedEmail,
          password,
        });
        const payload = response?.data;
        return {
          success: true,
          demoMode: false,
          message: payload?.message || 'Registrasi akun berhasil. Silakan masuk.',
          user: payload?.data?.user || null,
        };
      } catch (error) {
        throw new Error(extractErrorMessage(error, 'Gagal mendaftarkan akun baru.'));
      }
    },
    []
  );

  const logout = useCallback(async () => {
    const activeToken = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (activeToken) {
      try {
        await authApi.logout();
      } catch {
        // Tetap bersihkan sesi lokal walaupun server tidak terjangkau atau token kedaluwarsa
      }
    }
    clearSession();
    return {
      success: true,
      message: 'Anda telah keluar dari akun Sakinah Zakat.',
    };
  }, [clearSession]);

  const updateBasicProfile = useCallback(
    async ({ nama, domisili }) => {
      if (!user) return null;
      const response = await profileApi.updateProfile({
        nama: nama.trim(),
        domisili: domisili?.trim() || '',
      });
      const updatedUser = response?.data?.data?.user;
      if (!updatedUser) throw new Error('Respons pembaruan profil tidak lengkap.');
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updatedUser));
      setUser(updatedUser);
      return updatedUser;
    },
    [user]
  );

  const changePassword = useCallback(
    async ({ currentPassword, newPassword, confirmNewPassword }) => {
      try {
        const response = await profileApi.updatePassword({
          currentPassword,
          newPassword,
          confirmNewPassword,
        });
        return {
          success: true,
          demoMode: false,
          message: response?.data?.message || 'Kata sandi berhasil diperbarui.',
        };
      } catch (error) {
        if (isNetworkOrUnavailableError(error)) {
          throw new Error('Server API belum terhubung. Penggantian kata sandi memerlukan koneksi ke server.');
        }
        throw new Error(extractErrorMessage(error, 'Gagal memperbarui kata sandi.'));
      }
    },
    []
  );

  const value = useMemo(
    () => ({
      user,
      token,
      isLoading,
      isAuthenticated: Boolean(token && user),
      login,
      register,
      logout,
      refreshProfile,
      updateBasicProfile,
      changePassword,
    }),
    [
      user,
      token,
      isLoading,
      login,
      register,
      logout,
      refreshProfile,
      updateBasicProfile,
      changePassword,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
