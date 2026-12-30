"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

const listeners = new Set<() => void>();

function subscribe(onStoreChange: () => void) {
  listeners.add(onStoreChange);
  window.addEventListener("popstate", onStoreChange);
  return () => {
    listeners.delete(onStoreChange);
    window.removeEventListener("popstate", onStoreChange);
  };
}

function readParam(key: string) {
  return new URLSearchParams(window.location.search).get(key);
}

function writeParam(key: string, value: string | null) {
  const params = new URLSearchParams(window.location.search);
  if (params.get(key) === value) return;
  if (value === null) {
    params.delete(key);
  } else {
    params.set(key, value);
  }
  const query = params.toString();
  const { pathname, hash } = window.location;
  window.history.replaceState(
    null,
    "",
    `${pathname}${query ? `?${query}` : ""}${hash}`
  );
  listeners.forEach((listener) => listener());
}

export function useUrlState<T extends string>(
  key: string,
  defaultValue: T,
  allowedValues?: readonly T[]
) {
  const raw = useSyncExternalStore(
    subscribe,
    () => readParam(key),
    () => null
  );
  const value = (
    raw !== null && (!allowedValues || allowedValues.includes(raw as T))
      ? raw
      : defaultValue
  ) as T;
  const setValue = useCallback(
    (next: T) => writeParam(key, next === defaultValue ? null : next),
    [key, defaultValue]
  );

  return [value, setValue] as const;
}

// 输入框即时回显，URL 延迟写入，避免每次按键都触发路由更新
export function useUrlSearch(key: string, delay = 300) {
  const [urlValue, setUrlValue] = useUrlState<string>(key, "");
  const [value, setValue] = useState(urlValue);
  const committed = useRef(urlValue);

  useEffect(() => {
    if (urlValue === committed.current) return;
    committed.current = urlValue;
    setValue(urlValue);
  }, [urlValue]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const next = value.trim();
      committed.current = next;
      setUrlValue(next);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [value, delay, setUrlValue]);

  return [value, setValue, urlValue] as const;
}
