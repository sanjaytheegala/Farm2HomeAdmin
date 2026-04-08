"use client";

import { createContext, useContext, useState, useEffect } from "react";

const ViewModeContext = createContext({ mode: "desktop", setMode: () => {} });

export function ViewModeProvider({ children }) {
  const [mode, setModeState] = useState("desktop");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("viewMode");
    if (saved === "mobile" || saved === "desktop") {
      setModeState(saved);
    }
    setMounted(true);
  }, []);

  const setMode = (m) => {
    setModeState(m);
    localStorage.setItem("viewMode", m);
  };

  if (!mounted) return null;

  return (
    <ViewModeContext.Provider value={{ mode, setMode }}>
      {children}
    </ViewModeContext.Provider>
  );
}

export function useViewMode() {
  return useContext(ViewModeContext);
}
