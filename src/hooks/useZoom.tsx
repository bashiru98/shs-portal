import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";

interface ZoomContext {
  zoom: number;
  zoomIn: () => void;
  zoomOut: () => void;
  resetZoom: () => void;
  setZoom: (z: number) => void;
}

const ZOOM_STEP = 10;
const ZOOM_MIN = 50;
const ZOOM_MAX = 200;
const STORAGE_KEY = "shs-zoom-level";

const Ctx = createContext<ZoomContext>({
  zoom: 100,
  zoomIn: () => {},
  zoomOut: () => {},
  resetZoom: () => {},
  setZoom: () => {},
});

export function ZoomProvider({ children }: { children: ReactNode }) {
  const [zoom, setZoomState] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Number(saved))) : 100;
  });

  const setZoom = useCallback((z: number) => {
    const clamped = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z));
    setZoomState(clamped);
    localStorage.setItem(STORAGE_KEY, String(clamped));
  }, []);

  const zoomIn = useCallback(() => setZoom(zoom + ZOOM_STEP), [zoom, setZoom]);
  const zoomOut = useCallback(() => setZoom(zoom - ZOOM_STEP), [zoom, setZoom]);
  const resetZoom = useCallback(() => setZoom(100), [setZoom]);

  // Keyboard shortcuts: Cmd/Ctrl + Plus/Minus/0
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;

      if (e.key === "=" || e.key === "+") {
        e.preventDefault();
        setZoom(zoom + ZOOM_STEP);
      } else if (e.key === "-") {
        e.preventDefault();
        setZoom(zoom - ZOOM_STEP);
      } else if (e.key === "0") {
        e.preventDefault();
        setZoom(100);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [zoom, setZoom]);

  return (
    <Ctx.Provider value={{ zoom, zoomIn, zoomOut, resetZoom, setZoom }}>
      {children}
    </Ctx.Provider>
  );
}

export function useZoom() {
  return useContext(Ctx);
}
