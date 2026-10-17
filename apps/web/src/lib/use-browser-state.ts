"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import type { ZodType } from "zod";

const memory = new Map<string, string>();
const temporaryKeys = new Set<string>();
const CHANGE_EVENT = "zat:browser-state";
const subscribeReady = () => () => {};
const clientReady = () => true;
const serverReady = () => false;
const serverSnapshot = () => null;

function read(key: string) {
  if (temporaryKeys.has(key)) return memory.get(key) ?? null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memory.get(key) ?? null;
  }
}

export function useBrowserState<T>(
  key: string,
  schema: ZodType<T>,
  fallback: T,
) {
  const subscribe = useCallback(
    (notify: () => void) => {
      const onStorage = (event: StorageEvent) => {
        if (event.key === key || event.key === null) {
          temporaryKeys.delete(key);
          notify();
        }
      };
      window.addEventListener("storage", onStorage);
      window.addEventListener(CHANGE_EVENT, notify);
      return () => {
        window.removeEventListener("storage", onStorage);
        window.removeEventListener(CHANGE_EVENT, notify);
      };
    },
    [key],
  );
  const getSnapshot = useCallback(() => read(key), [key]);
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, serverSnapshot);
  const ready = useSyncExternalStore(subscribeReady, clientReady, serverReady);
  const parse = useCallback(
    (raw: string | null) => {
      if (!raw) return fallback;
      try {
        const result = schema.safeParse(JSON.parse(raw));
        return result.success ? result.data : fallback;
      } catch {
        return fallback;
      }
    },
    [schema, fallback],
  );
  const value = useMemo(() => parse(snapshot), [snapshot, parse]);
  const update = useCallback(
    (updater: (current: T) => T) => {
      const result = schema.safeParse(updater(parse(read(key))));
      if (!result.success) return false;
      const serialized = JSON.stringify(result.data);
      memory.set(key, serialized);
      let persisted = true;
      try {
        window.localStorage.setItem(key, serialized);
        temporaryKeys.delete(key);
      } catch {
        temporaryKeys.add(key);
        persisted = false;
      }
      window.dispatchEvent(new Event(CHANGE_EVENT));
      return persisted;
    },
    [key, parse, schema],
  );
  return { value, update, ready };
}
