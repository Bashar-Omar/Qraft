"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const client = () => true;
const server = () => false;

// Static HTML can appear before React attaches the file and camera handlers.
// The snapshot changes once at hydration. No ongoing subscription is needed.
export function useHydrated() {
  return useSyncExternalStore(subscribe, client, server);
}
