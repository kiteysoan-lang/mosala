import { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';

function LoadingState() {
  return (
    <div className="flex min-h-screen items-center justify-center text-sm text-ink-600" role="status">
      Vérification de votre session…
    </div>
  );
}

export function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingState />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}

export function AdminRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [verifiedUserId, setVerifiedUserId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (loading || !user) return;
    const client = supabase;
    if (!client) {
      setError('Supabase n’est pas configuré.');
      setVerifiedUserId(user.id);
      return;
    }

    setError(null);
    setIsAdmin(null);
    const checkRole = async () => {
      try {
        const { data, error: roleError } = await client.rpc('is_admin');
        if (!active) return;
        if (roleError) setError(roleError.message);
        else setIsAdmin(data);
      } catch (roleError: unknown) {
        if (active) setError(roleError instanceof Error ? roleError.message : 'Impossible de vérifier le rôle administrateur.');
      } finally {
        if (active) setVerifiedUserId(user.id);
      }
    };
    void checkRole();

    return () => {
      active = false;
    };
  }, [loading, user]);

  if (loading || (user && verifiedUserId !== user.id)) return <LoadingState />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (error) {
    return <div className="section py-12 text-center text-error" role="alert">Vérification du rôle administrateur impossible : {error}</div>;
  }
  if (!isAdmin) return <Navigate to="/" replace />;
  return <Outlet />;
}
