import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';

export function AdminAccessLink({ className }: { className?: string }) {
  const { user, isAdmin } = useAuth();
  const [allowed, setAllowed] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    setAllowed(false);
    setError(false);
    if (!user) return;

    isAdmin().then((result) => {
      if (active) setAllowed(result);
    }).catch(() => {
      if (active) setError(true);
    });

    return () => {
      active = false;
    };
  }, [isAdmin, user]);

  if (error) {
    return <span className="text-xs text-error" role="alert">Accès admin non vérifié.</span>;
  }
  if (!allowed) return null;

  return (
    <Link to="/admin" className={cn('btn-outline', className)}>
      <ShieldCheck className="h-4 w-4" />
      Administration
    </Link>
  );
}
