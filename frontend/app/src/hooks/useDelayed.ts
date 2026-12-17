import { useCallback, useEffect, useRef } from 'react';

/** setTimeout seguro: cancela los temporizadores pendientes al desmontar la pantalla. */
export const useDelayed = () => {
  const ids = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => ids.current.forEach(clearTimeout), []);
  return useCallback((fn: () => void, ms: number) => {
    ids.current.push(setTimeout(fn, ms));
  }, []);
};
