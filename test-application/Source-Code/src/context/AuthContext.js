import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createId } from '../utils/id';

const USERS_KEY = '@movingmate/users_v1';
const SESSION_KEY = '@movingmate/current_user_v1';

const AuthContext = createContext(null);

function sanitizeUser(record) {
  if (!record) return null;
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    createdAt: record.createdAt,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      try {
        const storedSession = await AsyncStorage.getItem(SESSION_KEY);
        if (storedSession && active) {
          const parsed = JSON.parse(storedSession);
          if (parsed && parsed.id && parsed.email) {
            setUser(sanitizeUser(parsed));
          }
        }
      } catch (err) {
        console.warn('MovingMate: failed to restore session', err);
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }
    restoreSession();
    return () => {
      active = false;
    };
  }, []);

  const readUsers = useCallback(async () => {
    const raw = await AsyncStorage.getItem(USERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  }, []);

  const register = useCallback(
    async ({ name, email, password }) => {
      setAuthError(null);
      const cleanName = String(name ?? '').trim();
      const cleanEmail = String(email ?? '').trim().toLowerCase();
      const cleanPassword = String(password ?? '');

      try {
        const users = await readUsers();
        const exists = users.some((u) => u.email?.toLowerCase() === cleanEmail);
        if (exists) {
          const message = 'Email already registered.';
          setAuthError(message);
          return { ok: false, error: message };
        }

        const newRecord = {
          id: createId('user'),
          name: cleanName,
          email: cleanEmail,
          password: cleanPassword,
          createdAt: new Date().toISOString(),
        };

        await AsyncStorage.setItem(USERS_KEY, JSON.stringify([...users, newRecord]));
        const safeUser = sanitizeUser(newRecord);
        await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
        setUser(safeUser);
        return { ok: true, user: safeUser };
      } catch (err) {
        const message = 'Unable to save your account right now. Please try again.';
        setAuthError(message);
        console.warn('MovingMate register error:', err);
        return { ok: false, error: message };
      }
    },
    [readUsers]
  );

  const login = useCallback(
    async ({ email, password }) => {
      setAuthError(null);
      const cleanEmail = String(email ?? '').trim().toLowerCase();
      const cleanPassword = String(password ?? '');

      try {
        const users = await readUsers();
        const matched = users.find((u) => u.email?.toLowerCase() === cleanEmail);
        if (!matched) {
          const message = 'No account found with this email.';
          setAuthError(message);
          return { ok: false, error: message };
        }
        if (matched.password !== cleanPassword) {
          const message = 'Wrong password.';
          setAuthError(message);
          return { ok: false, error: message };
        }

        const safeUser = sanitizeUser(matched);
        await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
        setUser(safeUser);
        return { ok: true, user: safeUser };
      } catch (err) {
        const message = 'Unable to sign in right now. Please try again.';
        setAuthError(message);
        console.warn('MovingMate login error:', err);
        return { ok: false, error: message };
      }
    },
    [readUsers]
  );

  const logout = useCallback(async () => {
    setAuthError(null);
    try {
      await AsyncStorage.removeItem(SESSION_KEY);
    } catch (err) {
      console.warn('MovingMate logout storage error:', err);
    } finally {
      setUser(null);
    }
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        authError,
        register,
        login,
        logout,
        clearAuthError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return ctx;
}
