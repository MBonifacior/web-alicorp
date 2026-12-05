import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Award,
  Cpu,
  FlaskConical,
  Gauge,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { getMetricas } from '../services/api';
import type { DataSource, MetricasResponse } from '../types/api';
import { SourcePill } from './ui/SourcePill';

interface FichaTecnicaModeloProps {
  onSourceDetected?: (source: DataSource) => void;
}

function formatMetricPct(val: number): string {
  const normalized = val <= 1 ? val * 100 : val;
  return `${normalized.toFixed(1)}%`;
}

export function FichaTecnicaModelo({ onSourceDetected }: FichaTecnicaModeloProps) {
  const [metricas, setMetricas] = useState<MetricasResponse | null>(null);
  const [source, setSource] = useState<DataSource>('demo');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const applyMetricas = (res: Awaited<ReturnType<typeof getMetricas>>) => {
    setMetricas(res.data);
    setSource(res.source);
    setErrorMsg(res.error ?? null);
    onSourceDetected?.(res.source);
    setLoading(false);
  };

  const loadMetricas = async () => {
    setLoading(true);
    setErrorMsg(null);
    const res = await getMetricas();
    applyMetricas(res);
  };

  useEffect(() => {
    let active = true;
    getMetricas().then((res) => {
      if (active) applyMetricas(res);
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section id="modelo" className="scroll-mt-24 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-violet-400">
            Arquitectura ML · GET /metricas
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-100">
            Ficha Técnica del Modelo
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Comparativa de desempeño, umbrales de clasificación y preparación para datos productivos.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <SourcePill
            source={source}
            label={source === 'api' ? 'Métricas API' : 'Métricas Demo'}
          />
          <button
            type="button"
            onClick={loadMetricas}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-violet-500/40 hover:text-white disabled:opacity-50"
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

      {loading || !metricas ? (
        <div className="space-y-4">
          <div className="flex items-center gap-2.5 rounded-xl border border-blue-500/25 bg-blue-950/25 px-4 py-3 text-xs text-blue-200">
            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-blue-400" />
            <span>
              Obteniendo métricas del modelo desde Render (puede tardar unos segundos si el servidor estaba en reposo)...
            </span>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-44 animate-pulse rounded-2xl bg-slate-800/50" />
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Comparativa de Modelos */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {metricas.modelos.map((m) => {
              const isSelected = Boolean(m.seleccionado);
              return (
                <div
                  key={m.nombre}
                  className={`relative rounded-2xl border p-5 backdrop-blur-sm transition ${
                    isSelected
                      ? 'border-emerald-500/40 bg-gradient-to-b from-emerald-950/20 to-slate-900/70 shadow-lg shadow-emerald-950/20'
                      : 'border-slate-800/90 bg-slate-900/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Cpu
                        className={`h-4 w-4 ${
                          isSelected ? 'text-emerald-400' : 'text-slate-400'
                        }`}
                      />
                      <h3 className="text-sm font-semibold text-slate-100">
                        {m.nombre}
                      </h3>
                    </div>
                    {isSelected && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                        <Award className="h-3 w-3" />
                        Activo
                      </span>
                    )}
                  </div>

                  {m.descripcion && (
                    <p className="mt-2 text-xs leading-relaxed text-slate-400">
                      {m.descripcion}
                    </p>
                  )}

                  <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-800/80 pt-4">
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-slate-500">
                        AUC
                      </span>
                      <span className="mt-0.5 block font-mono text-base font-semibold text-slate-100">
                        {m.auc.toFixed(2)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-slate-500">
                        Recall
                      </span>
                      <span className="mt-0.5 block font-mono text-base font-semibold text-blue-300">
                        {formatMetricPct(m.recall)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-slate-500">
                        Precisión
                      </span>
                      <span className="mt-0.5 block font-mono text-base font-semibold text-indigo-300">
                        {formatMetricPct(m.precision)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Umbrales y Nota de Entrenamiento */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-slate-800/90 bg-slate-900/50 p-6 backdrop-blur-sm lg:col-span-5">
              <div className="flex items-center gap-2">
                <Gauge className="h-4 w-4 text-blue-400" />
                <h3 className="text-sm font-semibold text-slate-200">
                  Umbrales de Riesgo Operativo
                </h3>
              </div>

              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between rounded-xl border border-emerald-500/20 bg-emerald-950/15 px-3.5 py-2.5 text-xs">
                  <span className="font-medium text-emerald-300">Riesgo Bajo</span>
                  <span className="font-mono text-slate-200">
                    &lt; {metricas.umbrales.bajo_max}%
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-blue-500/20 bg-blue-950/15 px-3.5 py-2.5 text-xs">
                  <span className="font-medium text-blue-300">Riesgo Medio</span>
                  <span className="font-mono text-slate-200">
                    {metricas.umbrales.bajo_max}% – &lt; {metricas.umbrales.medio_max}%
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-violet-500/25 bg-violet-950/20 px-3.5 py-2.5 text-xs">
                  <span className="font-medium text-violet-300">Riesgo Alto</span>
                  <span className="font-mono text-slate-200">
                    &ge; {metricas.umbrales.alto_min}%
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-indigo-500/25 bg-gradient-to-br from-slate-900/80 via-indigo-950/20 to-slate-900/80 p-6 backdrop-blur-sm lg:col-span-7">
              <div>
                <div className="flex items-center gap-2 text-indigo-300">
                  <FlaskConical className="h-4 w-4" />
                  <h3 className="text-sm font-semibold">
                    Nota sobre Datos y Reentrenamiento
                  </h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  {metricas.nota_entrenamiento}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-800/80 pt-4 text-xs text-slate-400">
                <span className="rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-1 font-mono">
                  Modelo activo: <strong className="text-slate-200">{metricas.modelo_activo}</strong>
                </span>
                {metricas.registros_entrenamiento && (
                  <span className="rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-1 font-mono">
                    Registros base:{' '}
                    <strong className="text-slate-200">
                      {metricas.registros_entrenamiento.toLocaleString('es-PE')}
                    </strong>
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
