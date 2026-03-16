import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

interface DarkModeContextValue {
  dark: boolean;
  toggle: () => void;
  setDark: (v: boolean) => void;
}

const DarkModeContext = createContext<DarkModeContextValue>({
  dark: false,
  toggle: () => {},
  setDark: () => {},
});

export function DarkModeProvider({ children }: { children: ReactNode }) {
  const [dark, setDarkState] = useState(() => {
    try {
      const stored = localStorage.getItem("shs-dark-mode");
      if (stored !== null) return stored === "true";
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("shs-dark-mode", String(dark));
  }, [dark]);

  function toggle() {
    setDarkState((prev) => !prev);
  }

  function setDark(v: boolean) {
    setDarkState(v);
  }

  return (
    <DarkModeContext.Provider value={{ dark, toggle, setDark }}>
      {children}
    </DarkModeContext.Provider>
  );
}

export function useDarkMode() {
  return useContext(DarkModeContext);
}
