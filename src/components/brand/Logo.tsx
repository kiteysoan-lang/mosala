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
      <svg viewBox="0 0 54 54" className="h-10 w-10 shrink-0" aria-hidden="true">
        <path d="M5 43L24 12h8l11 31" fill="none" stroke={theme === 'light' ? '#173B63' : '#FFFFFF'} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M16 43l9-15 8 15" fill="none" stroke="#16A36A" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx="43" cy="12" r="5" fill="#16A36A"/>
      </svg>
      {variant === 'full' && (
        <span className="leading-none">
          <span className={cn('block font-display text-xl font-extrabold tracking-tight', textColor)}>MOSALA</span>
          <span className={cn('mt-0.5 block text-[7px] font-bold tracking-wide', subColor)}>LES COMPÉTENCES TROUVENT LEUR MARCHÉ</span>
        </span>
      )}
    </span>
  );
}
