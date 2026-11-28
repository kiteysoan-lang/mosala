import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';

export function SignOutButton({ className, children }: { className?: string; children?: ReactNode }) {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  const handleSignOut = async () => {
    setError(null);
    try {
      await signOut();
      navigate('/');
    } catch (signOutError: unknown) {
      setError(signOutError instanceof Error ? signOutError.message : 'La déconnexion a échoué.');
    }
  };

  return (
    <div>
      <button onClick={handleSignOut} className={cn('flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink-600 hover:bg-ink-50', className)}>
        {children ?? <><LogOut className="h-4 w-4" /> Déconnexion</>}
      </button>
      {error && <p className="mt-1 text-xs text-error" role="alert">{error}</p>}
    </div>
  );
}
