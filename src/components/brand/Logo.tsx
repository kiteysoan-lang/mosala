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
      <img src="/logo.png" alt="" className="h-10 w-10 shrink-0 object-contain" />
      {variant === 'full' && (
        <span className="leading-none">
          <span className={cn('block font-display text-xl font-extrabold tracking-tight', textColor)}>MOSALA</span>
          <span className={cn('mt-0.5 block text-[7px] font-bold tracking-wide', subColor)}>LES COMPÉTENCES TROUVENT LEUR MARCHÉ</span>
        </span>
      )}
    </span>
  );
}
