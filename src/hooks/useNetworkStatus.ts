import { useState, useEffect, useCallback } from "react";

export interface NetworkStatus {
  online: boolean;
  lastChecked: Date;
}

export function useNetworkStatus(checkInterval = 30000): NetworkStatus {
  const [status, setStatus] = useState<NetworkStatus>({
    online: navigator.onLine,
    lastChecked: new Date(),
  });

  // Real connectivity check — try fetching a tiny resource
  const checkConnectivity = useCallback(async () => {
    try {
      // Use a small, reliable endpoint with cache busting
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);

      await fetch("https://dns.google/resolve?name=example.com&type=A", {
        method: "HEAD",
        mode: "no-cors",
        signal: controller.signal,
      });

      clearTimeout(timeout);
      setStatus({ online: true, lastChecked: new Date() });
    } catch {
      // If fetch fails, fall back to navigator.onLine
      setStatus({ online: navigator.onLine, lastChecked: new Date() });
    }
  }, []);

  useEffect(() => {
    // Listen for browser online/offline events
    function handleOnline() {
      setStatus({ online: true, lastChecked: new Date() });
    }

    function handleOffline() {
      setStatus({ online: false, lastChecked: new Date() });
    }

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Initial check
    checkConnectivity();

    // Periodic check
    const interval = setInterval(checkConnectivity, checkInterval);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      clearInterval(interval);
    };
  }, [checkConnectivity, checkInterval]);

  return status;
}
