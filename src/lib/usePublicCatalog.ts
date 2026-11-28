import { useCallback } from 'react';
import { loadPublicCatalog } from '@/lib/platformData';
import { useRemoteData } from '@/lib/useRemoteData';

export function usePublicCatalog() {
  const load = useCallback(() => loadPublicCatalog(), []);
  return useRemoteData(load);
}
