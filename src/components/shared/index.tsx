import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function StatCard({
  label, value, icon: Icon, trend, color = 'primary'
}: {
  label: string; value: string | number; icon: typeof import('lucide-react').Users;
  trend?: string; color?: 'primary' | 'accent' | 'warning' | 'error';
}) {
  const colorMap = {
    primary: 'bg-primary-50 text-primary-600',
    accent: 'bg-accent-50 text-accent-600',
    warning: 'bg-warning/10 text-warning',
    error: 'bg-error/10 text-error',
  };
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <div className={cn('flex h-11 w-11 items-center justify-center rounded-xl', colorMap[color])}>
          <Icon className="h-5 w-5" />
        </div>
        {trend && <span className="text-xs font-medium text-accent-600">{trend}</span>}
      </div>
      <p className="mt-4 font-display text-2xl font-bold text-ink-700">{value}</p>
      <p className="text-sm text-ink-400">{label}</p>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }: {
  icon: typeof import('lucide-react').Users; title: string; description?: string; action?: ReactNode;
}) {
  return (
    <div className="card flex flex-col items-center justify-center p-12 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-ink-100 text-ink-400">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="mt-4 font-display text-lg font-semibold text-ink-700">{title}</h3>
      {description && <p className="mt-1 text-sm text-ink-400 max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="space-y-4">
      <div className="skeleton h-10 w-48" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-28" />)}
      </div>
      <div className="skeleton h-64" />
    </div>
  );
}

export function Table({ headers, rows }: { headers: string[]; rows: ReactNode[][] }) {
  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink-100 bg-ink-50/50">
              {headers.map((h) => (
                <th key={h} className="px-4 py-3 text-left font-semibold text-ink-600 whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="border-b border-ink-50 last:border-0 hover:bg-ink-50/40 transition-colors">
                {row.map((cell, j) => (
                  <td key={j} className="px-4 py-3 text-ink-600 whitespace-nowrap">{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function Tabs({ tabs, active, onChange }: {
  tabs: { id: string; label: string; count?: number }[];
  active: string; onChange: (id: string) => void;
}) {
  return (
    <div className="flex gap-1 overflow-x-auto scrollbar-none border-b border-ink-100">
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={cn(
            'flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium transition-colors',
            active === t.id ? 'border-primary-500 text-primary-600' : 'border-transparent text-ink-400 hover:text-ink-600'
          )}
        >
          {t.label}
          {t.count !== undefined && (
            <span className={cn('rounded-full px-1.5 py-0.5 text-xs', active === t.id ? 'bg-primary-100 text-primary-600' : 'bg-ink-100 text-ink-500')}>{t.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}
