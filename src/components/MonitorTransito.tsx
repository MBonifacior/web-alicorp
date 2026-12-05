import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Filter,
  Loader2,
  PackageCheck,
  RefreshCw,
  Search,
  Truck,
} from 'lucide-react';
import { getPedidosEnTransito } from '../services/api';
import type { DataSource, PedidoEnTransito, RiskLevel } from '../types/api';
import { RiskBadge } from './ui/RiskBadge';
import { SourcePill } from './ui/SourcePill';

interface MonitorTransitoProps {
  onSourceDetected?: (source: DataSource) => void;
}

type RiskFilter = 'Todos' | RiskLevel;

const RISK_FILTERS: RiskFilter[] = ['Todos', 'Alto', 'Medio', 'Bajo'];

export function MonitorTransito({ onSourceDetected }: MonitorTransitoProps) {
  const [pedidos, setPedidos] = useState<PedidoEnTransito[]>([]);
  const [source, setSource] = useState<DataSource>('demo');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [riskFilter, setRiskFilter] = useState<RiskFilter>('Todos');
  const [searchQuery, setSearchQuery] = useState('');

  const applyPedidos = (res: Awaited<ReturnType<typeof getPedidosEnTransito>>) => {
    setPedidos(res.data);
    setSource(res.source);
    setErrorMsg(res.error ?? null);
    onSourceDetected?.(res.source);
    setLoading(false);
  };

  const loadPedidos = async () => {
    setLoading(true);
    setErrorMsg(null);
    const res = await getPedidosEnTransito();
    applyPedidos(res);
  };

  useEffect(() => {
    let active = true;
    getPedidosEnTransito().then((res) => {
      if (active) applyPedidos(res);
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const counts = useMemo(() => {
    return pedidos.reduce(
      (acc, item) => {
        acc.Todos += 1;
        acc[item.nivel_riesgo] += 1;
        return acc;
      },
      { Todos: 0, Alto: 0, Medio: 0, Bajo: 0 } as Record<RiskFilter, number>
    );
  }, [pedidos]);

  const filteredPedidos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return pedidos
      .filter((p) => (riskFilter === 'Todos' ? true : p.nivel_riesgo === riskFilter))
      .filter((p) => {
        if (!q) return true;
        return (
          p.destino.toLowerCase().includes(q) ||
          p.transportista.toLowerCase().includes(q) ||
          p.id_pedido.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.probabilidad_retraso - a.probabilidad_retraso);
  }, [pedidos, riskFilter, searchQuery]);

  return (
    <section id="monitor" className="scroll-mt-24 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-blue-400">
            Seguimiento Activo · GET /en-transito
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-100">
            Monitor de Pedidos en Tránsito
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Pedidos ordenados automáticamente de mayor a menor riesgo de retraso.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <SourcePill
            source={source}
            label={source === 'api' ? 'Tránsito API' : 'Tránsito Demo'}
          />
          <button
            type="button"
            onClick={loadPedidos}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-blue-500/40 hover:text-white disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Actualizar
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="flex items-start gap-2.5 rounded-xl border border-indigo-500/25 bg-indigo-950/30 px-4 py-3 text-xs text-indigo-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Barra de filtros y búsqueda */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-800/90 bg-slate-900/50 p-4 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
            <Filter className="h-3.5 w-3.5" />
            Riesgo:
          </span>
          {RISK_FILTERS.map((level) => {
            const active = riskFilter === level;
            return (
              <button
                key={level}
                type="button"
                onClick={() => setRiskFilter(level)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'border-indigo-500/50 bg-indigo-500/15 text-indigo-200'
                    : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <span>{level}</span>
                <span className="rounded bg-slate-900/80 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                  {counts[level]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar destino o transportista..."
            className="w-full rounded-xl border border-slate-800 bg-slate-950/80 py-2 pl-9 pr-3 text-xs text-slate-100 placeholder-slate-500 outline-none transition focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </div>

      {/* Tabla / Lista */}
      <div className="overflow-hidden rounded-2xl border border-slate-800/90 bg-slate-900/50 backdrop-blur-sm">
        {loading ? (
          <div className="space-y-3 p-5">
            <div className="flex items-center gap-2.5 rounded-xl border border-blue-500/25 bg-blue-950/25 px-4 py-3 text-xs text-blue-200">
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-blue-400" />
              <span>
                Consultando pedidos en tránsito en la API de Render (puede tardar unos segundos si estaba inactiva)...
              </span>
            </div>
            {[1, 2, 3, 4].map((row) => (
              <div key={row} className="h-14 animate-pulse rounded-xl bg-slate-800/50" />
            ))}
          </div>
        ) : filteredPedidos.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <PackageCheck className="h-9 w-9 text-slate-600" />
            <p className="mt-3 text-sm font-medium text-slate-300">
              No hay pedidos que coincidan con el filtro actual
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Prueba limpiando la búsqueda o seleccionando "Todos".
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800/80 bg-slate-950/50 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="px-5 py-3.5">Pedido</th>
                  <th className="px-5 py-3.5">Destino / Almacén</th>
                  <th className="px-5 py-3.5">Transportista</th>
                  <th className="px-5 py-3.5">Despacho / Carga</th>
                  <th className="px-5 py-3.5">Probabilidad</th>
                  <th className="px-5 py-3.5">Nivel</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredPedidos.map((pedido) => {
                  const barColor =
                    pedido.nivel_riesgo === 'Alto'
                      ? 'bg-violet-400'
                      : pedido.nivel_riesgo === 'Medio'
                      ? 'bg-blue-400'
                      : 'bg-emerald-400';

                  return (
                    <tr
                      key={pedido.id_distribucion ?? pedido.id_pedido}
                      className="transition hover:bg-slate-800/30"
                    >
                      <td className="whitespace-nowrap px-5 py-4 font-mono text-xs font-medium text-slate-200">
                        <div>{pedido.id_pedido}</div>
                        {pedido.id_distribucion && (
                          <div className="text-[10px] text-slate-500">
                            {pedido.id_distribucion}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-medium text-slate-100">{pedido.destino}</div>
                        <div className="text-xs text-slate-500">{pedido.almacen}</div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1.5 text-xs text-slate-300">
                          <Truck className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                          <span>{pedido.transportista}</span>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 font-mono text-xs text-slate-400">
                        <div>Desp: {pedido.fecha_despacho || '—'}</div>
                        {pedido.cantidad_total !== undefined ? (
                          <div className="text-[11px] text-slate-500">
                            {pedido.cantidad_total.toLocaleString('es-PE')} uds
                            {pedido.n_productos ? ` · ${pedido.n_productos} SKUs` : ''}
                          </div>
                        ) : (
                          pedido.fecha_compromiso && (
                            <div className="text-[11px] text-slate-500">
                              Comp: {pedido.fecha_compromiso}
                            </div>
                          )
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-800">
                            <div
                              className={`h-full rounded-full ${barColor}`}
                              style={{ width: `${pedido.probabilidad_retraso}%` }}
                            />
                          </div>
                          <span className="font-mono text-xs font-semibold text-slate-200">
                            {pedido.probabilidad_retraso}%
                          </span>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <RiskBadge level={pedido.nivel_riesgo} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
