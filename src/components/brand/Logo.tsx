import { cn } from '@/lib/utils';

interface LogoProps {
  variant?: 'full' | 'compact';
  theme?: 'light' | 'dark';
  className?: string;
}

export function Logo({ variant = 'full', theme = 'light', className }: LogoProps) {
  const textColor = theme === 'light' ? 'text-primary-500' : 'text-white';
  const subColor = theme === 'light' ? 'text-accent-500' : 'text-accent-300';

  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <span className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary-500 text-white shadow-soft">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 7l9-4 9 4" />
          <path d="M3 7v10l9 4 9-4V7" />
          <path d="M12 11v10" />
          <circle cx="12" cy="9" r="1.4" fill="currentColor" stroke="none" />
        </svg>
        <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-accent-500 ring-2 ring-white" />
      </span>
      {variant === 'full' && (
        <span className={cn('font-display text-xl font-extrabold tracking-tight', textColor)}>
          MOSALA
          <span className={cn(' ml-1 text-xs font-semibold', subColor)}>•</span>
        </span>
      )}
    </span>
  );
}
