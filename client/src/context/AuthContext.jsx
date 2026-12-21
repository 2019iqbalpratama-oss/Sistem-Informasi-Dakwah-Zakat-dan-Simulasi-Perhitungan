import { useCallback, useEffect, useMemo, useState } from 'react';
import mockData from '../data/mockData.json';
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

const DEMO_TOKEN_PREFIX = 'demo-local-jwt-';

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
  const [isDemoSession, setIsDemoSession] = useState(() => {
    const currentToken = localStorage.getItem(TOKEN_STORAGE_KEY);
    return Boolean(currentToken && currentToken.startsWith(DEMO_TOKEN_PREFIX));
  });

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    setToken(null);
    setUser(null);
    setIsDemoSession(false);
  }, []);

  const persistSession = useCallback((nextToken, nextUser, demo = false) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
    setIsDemoSession(demo);
  }, []);

  const refreshProfile = useCallback(async () => {
    const activeToken = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!activeToken) {
      setIsLoading(false);
      return null;
    }

    if (activeToken.startsWith(DEMO_TOKEN_PREFIX)) {
      const storedUser = readStoredUser() || mockData.demoAccount.user;
      setUser(storedUser);
      setIsDemoSession(true);
      setIsLoading(false);
      return storedUser;
    }

    try {
      const response = await profileApi.getProfile();
      const fetchedUser = response?.data?.data?.user;
      if (fetchedUser) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(fetchedUser));
        setUser(fetchedUser);
        setIsDemoSession(false);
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
      const normalizedEmail = email.trim().toLowerCase();
      try {
        const response = await authApi.login({ email: normalizedEmail, password });
        const payload = response?.data;
        const accessToken = payload?.data?.accessToken;
        const loggedUser = payload?.data?.user;

        if (!accessToken || !loggedUser) {
          throw new Error('Respons login tidak lengkap.');
        }

        persistSession(accessToken, loggedUser, false);
        return {
          success: true,
          demoMode: false,
          message: payload?.message || 'Login berhasil',
          user: loggedUser,
        };
      } catch (error) {
        const isDemoEmail = normalizedEmail === mockData.demoAccount.email;
        if (isNetworkOrUnavailableError(error) && isDemoEmail) {
          const demoToken = `${DEMO_TOKEN_PREFIX}${Date.now()}`;
          const demoUser = { ...mockData.demoAccount.user };
          persistSession(demoToken, demoUser, true);
          return {
            success: true,
            demoMode: true,
            message: 'Masuk menggunakan akun demo lokal (server API belum terhubung).',
            user: demoUser,
          };
        }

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
        if (isNetworkOrUnavailableError(error)) {
          const demoUser = {
            id: Date.now(),
            nama: trimmedName,
            email: normalizedEmail,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          const demoToken = `${DEMO_TOKEN_PREFIX}${Date.now()}`;
          persistSession(demoToken, demoUser, true);
          return {
            success: true,
            demoMode: true,
            autoLoggedIn: true,
            message: 'Registrasi disimpan dalam mode demo lokal (server API belum terhubung).',
            user: demoUser,
          };
        }

        throw new Error(extractErrorMessage(error, 'Gagal mendaftarkan akun baru.'));
      }
    },
    [persistSession]
  );

  const logout = useCallback(async () => {
    const activeToken = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (activeToken && !activeToken.startsWith(DEMO_TOKEN_PREFIX)) {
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
    ({ nama, domisili }) => {
      if (!user) return null;
      const updatedUser = {
        ...user,
        nama: nama.trim(),
        domisili: domisili?.trim() || '',
        updatedAt: new Date().toISOString(),
      };
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updatedUser));
      setUser(updatedUser);
      return updatedUser;
    },
    [user]
  );

  const changePassword = useCallback(
    async ({ currentPassword, newPassword, confirmNewPassword }) => {
      if (isDemoSession) {
        return {
          success: true,
          demoMode: true,
          message: 'Kata sandi diperbarui pada sesi demo lokal.',
        };
      }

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
    [isDemoSession]
  );

  const value = useMemo(
    () => ({
      user,
      token,
      isLoading,
      isDemoSession,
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
      isDemoSession,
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
