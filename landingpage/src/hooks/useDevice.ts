import { useRef, useSyncExternalStore } from "react";

import { type DeviceState, createDeviceDetector, getSSRDefaults } from "device-type-detection";

/**
 * Live device-type detection backed by `device-type-detection`.
 * Re-renders on viewport resize so responsive hooks (mobile menu, HeroDemo
 * layout) react without a reload. Same hook pattern as `@recrest/app` so
 * the landing stays consistent with the desktop shell.
 *
 * The page is prerendered, so the server snapshot is a fixed desktop state:
 * hydration then matches the HTML exactly, and React re-renders with the real
 * viewport right after (switching to the mobile drawer where needed).
 */
const SERVER_STATE: DeviceState = getSSRDefaults("desktop");
const getServerState = () => SERVER_STATE;

export function useDevice(): DeviceState {
  const store = useRef<ReturnType<typeof createDeviceDetector> | null>(null);
  if (!store.current && typeof window !== "undefined") store.current = createDeviceDetector();
  const detector = store.current;

  return useSyncExternalStore(
    (cb) => detector?.subscribe(cb) ?? (() => undefined),
    () => detector?.getState() ?? getServerState(),
    getServerState,
  );
}
