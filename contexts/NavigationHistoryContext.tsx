'use client';
import { SearchParams } from 'models/searchParams';
import { usePathname, useSearchParams } from 'next/navigation';
import {
  createContext,
  startTransition,
  useEffect,
  useMemo,
  useState,
} from 'react';

type NavigationHistoryType = {
  history: string[];
  setHistory: (history: string[]) => void;
};

export const NavigationHistoryContext = createContext<NavigationHistoryType>({
  history: [],
  setHistory: (_) => {},
});

/**
 * Represents a context provider which holds navigation history.
 */
export default function NavigationHistoryContextProvider({
  value,
  children,
}: {
  value?: string[];
  children: React.ReactNode;
}) {
  const [history, setHistory] = useState<string[]>(value ?? []);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const url = useMemo(
    () =>
      `${pathname}${SearchParams.fromReadonlyURLSearchParams(searchParams)}`,
    [pathname, searchParams]
  );

  useEffect(() => {
    startTransition(() => {
      setHistory((history) => [...history, url]);
    });
  }, [url]);
  return (
    <NavigationHistoryContext.Provider value={{ history, setHistory }}>
      {children}
    </NavigationHistoryContext.Provider>
  );
}
