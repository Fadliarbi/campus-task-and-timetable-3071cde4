import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { createSeed } from "./seed";
import type { AppData, User } from "./types";

const DATA_KEY = "kuliahku-data-v1";
const SESSION_KEY = "kuliahku-session-v1";
const THEME_KEY = "kuliahku-theme";

const EMPTY: AppData = {
  users: [],
  courses: [],
  sessions: [],
  tasks: [],
  announcements: [],
  focus: [],
};

type Theme = "light" | "dark";

interface StoreValue {
  /** false until the saved demo data has been read in the browser */
  ready: boolean;
  data: AppData;
  user: User | null;
  theme: Theme;
  update: (fn: (d: AppData) => AppData) => void;
  /** returns an error message, or null when signed in */
  login: (email: string, password: string) => string | null;
  logout: () => void;
  resetDemo: () => void;
  toggleTheme: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function newId() {
  return crypto.randomUUID();
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<AppData>(EMPTY);
  const [userId, setUserId] = useState<string | null>(null);
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    let loaded: AppData | null = null;
    try {
      const raw = localStorage.getItem(DATA_KEY);
      if (raw) loaded = { ...EMPTY, ...(JSON.parse(raw) as Partial<AppData>) };
    } catch {
      loaded = null;
    }
    setData(loaded ?? createSeed(new Date()));
    setUserId(localStorage.getItem(SESSION_KEY));
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme === "dark") setTheme("dark");
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(DATA_KEY, JSON.stringify(data));
  }, [data, ready]);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem(THEME_KEY, theme);
  }, [theme, ready]);

  const update = useCallback((fn: (d: AppData) => AppData) => setData(fn), []);

  const login = useCallback(
    (email: string, password: string) => {
      const found = data.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
      if (!found || found.password !== password) return "Email atau kata sandi salah.";
      if (!found.active) return "Akun ini dinonaktifkan. Hubungi admin.";
      localStorage.setItem(SESSION_KEY, found.id);
      setUserId(found.id);
      return null;
    },
    [data.users],
  );

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    setUserId(null);
  }, []);

  const resetDemo = useCallback(() => setData(createSeed(new Date())), []);
  const toggleTheme = useCallback(() => setTheme((t) => (t === "dark" ? "light" : "dark")), []);

  const user = useMemo(() => {
    const u = data.users.find((x) => x.id === userId);
    return u && u.active ? u : null;
  }, [data.users, userId]);

  const value = useMemo<StoreValue>(
    () => ({ ready, data, user, theme, update, login, logout, resetDemo, toggleTheme }),
    [ready, data, user, theme, update, login, logout, resetDemo, toggleTheme],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

/** The signed-in user; only call under the signed-in layout. */
export function useMe(): User {
  const { user } = useStore();
  if (!user) throw new Error("No signed-in user");
  return user;
}
