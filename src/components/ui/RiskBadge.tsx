import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import type { RiskLevel } from '../../types/api';

interface RiskBadgeProps {
  level: RiskLevel;
  size?: 'sm' | 'md';
}

const RISK_STYLES: Record<
  RiskLevel,
  {
    wrapper: string;
    dot: string;
    Icon: typeof CheckCircle2;
  }
> = {
  Bajo: {
    wrapper: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25',
    dot: 'bg-emerald-400',
    Icon: CheckCircle2,
  },
  Medio: {
    wrapper: 'bg-blue-500/10 text-blue-300 border-blue-500/25',
    dot: 'bg-blue-400',
    Icon: Info,
  },
  Alto: {
    wrapper: 'bg-violet-500/15 text-violet-200 border-violet-400/35',
    dot: 'bg-violet-400',
    Icon: AlertTriangle,
  },
};

export function RiskBadge({ level, size = 'sm' }: RiskBadgeProps) {
  const style = RISK_STYLES[level];
  const Icon = style.Icon;
  const padding = size === 'md' ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-[11px]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium tracking-wide ${padding} ${style.wrapper}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>Riesgo {level}</span>
    </span>
  );
}
