import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type User = { id: string; email: string; name: string; role: string } | null;

type AuthCtx = {
  user: User;
  token: string | null;
  loading: boolean;
  signIn: (user: NonNullable<User>, token: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const Ctx = createContext<AuthCtx>({
  user: null,
  token: null,
  loading: true,
  signIn: async () => {},
  signOut: async () => {},
});

const KEY_USER = 'plms.user';
const KEY_TOKEN = 'plms.token';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const u = await AsyncStorage.getItem(KEY_USER);
        const t = await AsyncStorage.getItem(KEY_TOKEN);
        if (u && t) {
          setUser(JSON.parse(u));
          setToken(t);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const signIn: AuthCtx['signIn'] = async (u, t) => {
    await AsyncStorage.setItem(KEY_USER, JSON.stringify(u));
    await AsyncStorage.setItem(KEY_TOKEN, t);
    setUser(u);
    setToken(t);
  };

  const signOut = async () => {
    await AsyncStorage.multiRemove([KEY_USER, KEY_TOKEN]);
    setUser(null);
    setToken(null);
  };

  return (
    <Ctx.Provider value={{ user, token, loading, signIn, signOut }}>
      {children}
    </Ctx.Provider>
  );
}

export const useAuth = () => useContext(Ctx);
