import { Database, Radio } from 'lucide-react';
import type { DataSource } from '../../types/api';

interface SourcePillProps {
  source: DataSource;
  label?: string;
}

export function SourcePill({ source, label }: SourcePillProps) {
  const isApi = source === 'api';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${
        isApi
          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
          : 'border-indigo-400/30 bg-indigo-500/10 text-indigo-300'
      }`}
      title={
        isApi
          ? 'Datos obtenidos en tiempo real desde la API REST'
          : 'Modo demostración: usando datos locales de respaldo'
      }
    >
      {isApi ? (
        <Radio className="h-3 w-3 text-emerald-400" />
      ) : (
        <Database className="h-3 w-3 text-indigo-400" />
      )}
      <span>{label ?? (isApi ? 'API en vivo' : 'Modo Demo')}</span>
    </span>
  );
}
