import { useCallback, useEffect, useState } from 'react';

export interface RemoteData<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useRemoteData<T>(load: () => Promise<T>): RemoteData<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    load().then((nextData) => {
      if (active) setData(nextData);
    }).catch((loadError: unknown) => {
      if (active) setError(loadError instanceof Error ? loadError.message : 'Impossible de charger les données.');
    }).finally(() => {
      if (active) setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [load, revision]);

  const refresh = useCallback(() => setRevision((value) => value + 1), []);
  return { data, loading, error, refresh };
}

export function RemoteStatus({ loading, error }: { loading: boolean; error: string | null }) {
  if (loading) return <p className="py-6 text-sm text-ink-500" role="status">Chargement des données…</p>;
  if (error) return <p className="py-6 text-sm text-error" role="alert">Impossible de charger les données : {error}</p>;
  return null;
}
