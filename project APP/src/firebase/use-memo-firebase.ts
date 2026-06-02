'use client';

import { useMemo, DependencyList } from 'react';

/**
 * A hook to memoize Firebase references or queries.
 * This is crucial to prevent infinite re-renders when passing 
 * references created inline to useCollection or useDoc.
 */
export function useMemoFirebase<T>(factory: () => T, deps: DependencyList): T {
  return useMemo(factory, deps);
}
