"use client";

import { useCallback, useState } from "react";

// Custom hook wrapping the browser Geolocation API.
export function useGeolocation() {
  const [state, setState] = useState({ loading: false, error: null, coords: null });

  const request = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setState({ loading: false, error: "Geolocation is not supported by this browser.", coords: null });
      return;
    }
    setState((s) => ({ ...s, loading: true, error: null }));
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        setState({ loading: false, error: null, coords: { latitude: coords.latitude, longitude: coords.longitude } }),
      (err) => setState({ loading: false, error: err.message || "Unable to get location.", coords: null }),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  return { ...state, request };
}
