"use client";

import { useEffect, useState } from "react";

export function useDebounceValue<T>(value: T, delay?: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay || 500);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
import { useCallback, useRef } from "react";

export function useDebounceCallback<Args extends unknown[], Result>(
  callback: (...args: Args) => Result,
  delay?: number,
): (...args: Args) => void {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const debouncedCallback = useCallback(
    (...args: Args) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        callback(...args);
      }, delay || 500);
    },
    [callback, delay],
  );

  return debouncedCallback;
}
