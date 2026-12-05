import { useState } from 'react';
import {
  Activity,
  AlertOctagon,
  BarChart3,
  CalendarRange,
  ExternalLink,
  Link2,
  PackageX,
  TrendingUp,
  Warehouse,
} from 'lucide-react';

const CRITICAL_WAREHOUSES = [
  { name: 'CD Callao - Faucett', delayRate: 34.2, note: 'Mayor congestión en ventanas de salida' },
  { name: 'CD Lurín Sur', delayRate: 29.8, note: 'Alta carga hacia rutas del sur' },
  { name: 'CD Huachipa', delayRate: 26.4, note: 'Picos en despacho multi-SKU' },
];

const CRITICAL_CARRIERS = [
  { name: 'Expreso Marvisur', delayRate: 38.5, note: 'Rutas largas (Selva / Sur)' },
  { name: 'Cruz del Sur Cargo', delayRate: 33.1, note: 'Alta variabilidad en sierra' },
  { name: 'Schraff Logística', delayRate: 28.9, note: 'Desvíos en consolidación' },
];

const SEASONALITY_DATA = [
  { mes: 'Ene', indice: 24 },
  { mes: 'Feb', indice: 22 },
  { mes: 'Mar', indice: 31 },
  { mes: 'Abr', indice: 26 },
  { mes: 'May', indice: 29 },
  { mes: 'Jun', indice: 27 },
  { mes: 'Jul', indice: 36 },
  { mes: 'Ago', indice: 25 },
  { mes: 'Sep', indice: 28 },
  { mes: 'Oct', indice: 33 },
  { mes: 'Nov', indice: 38 },
  { mes: 'Dic', indice: 42 },
];

export function ResumenEjecutivoBI() {
  const defaultEmbed =
    (import.meta.env.VITE_POWERBI_EMBED_URL as string | undefined) || '';
  const [embedUrlInput, setEmbedUrlInput] = useState(defaultEmbed);
  const [activeEmbedUrl, setActiveEmbedUrl] = useState(defaultEmbed);

  const handleApplyEmbed = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveEmbedUrl(embedUrlInput.trim());
  };

  return (
    <section id="resumen-bi" className="scroll-mt-24 space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-widest text-emerald-400">
          Diagnóstico Power BI · Inventarios &amp; Distribución
        </p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-100">
          Resumen Ejecutivo BI
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Hallazgos clave del análisis descriptivo nacional previo al modelado predictivo.
        </p>
      </div>

      {/* KPIs principales */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800/90 bg-slate-900/50 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              Stock bajo nacional
            </span>
            <PackageX className="h-4 w-4 text-violet-400" />
          </div>
          <p className="mt-3 font-mono text-3xl font-semibold text-slate-100">28</p>
          <p className="mt-1 text-xs text-slate-400">
            Productos bajo punto de reposición
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800/90 bg-slate-900/50 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              Tasa histórica de retraso
            </span>
            <Activity className="h-4 w-4 text-blue-400" />
          </div>
          <p className="mt-3 font-mono text-3xl font-semibold text-slate-100">28.6%</p>
          <p className="mt-1 text-xs text-slate-400">
            Pedidos fuera de fecha compromiso
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800/90 bg-slate-900/50 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              Almacén más crítico
            </span>
            <Warehouse className="h-4 w-4 text-indigo-400" />
          </div>
          <p className="mt-3 text-lg font-semibold text-slate-100">
            CD Callao - Faucett
          </p>
          <p className="mt-1 text-xs text-slate-400">
            34.2% de retraso en despachos
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800/90 bg-slate-900/50 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              Pico estacional
            </span>
            <CalendarRange className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-3 text-lg font-semibold text-slate-100">
            Jul · Nov – Dic
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Campañas Fiestas Patrias y Fin de Año
          </p>
        </div>
      </div>

      {/* Detalle de críticos y estacionalidad */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 rounded-2xl border border-slate-800/90 bg-slate-900/50 p-6 backdrop-blur-sm lg:col-span-6">
          <div className="flex items-center gap-2">
            <AlertOctagon className="h-4 w-4 text-violet-400" />
            <h3 className="text-sm font-semibold text-slate-200">
              Almacenes y Transportistas Críticos
            </h3>
          </div>

          <div className="space-y-4">
            <div>
              <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Centros de Distribución
              </p>
              <div className="space-y-2.5">
                {CRITICAL_WAREHOUSES.map((w) => (
                  <div key={w.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-200">{w.name}</span>
                      <span className="font-mono text-indigo-300">{w.delayRate}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-400"
                        style={{ width: `${Math.min(100, w.delayRate * 2)}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-slate-500">{w.note}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-800/80 pt-4">
              <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Operadores de Transporte
              </p>
              <div className="space-y-2.5">
                {CRITICAL_CARRIERS.map((c) => (
                  <div key={c.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-200">{c.name}</span>
                      <span className="font-mono text-violet-300">{c.delayRate}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-400"
                        style={{ width: `${Math.min(100, c.delayRate * 2)}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-slate-500">{c.note}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Estacionalidad */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-slate-900/50 p-6 backdrop-blur-sm lg:col-span-6">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-emerald-400" />
                <h3 className="text-sm font-semibold text-slate-200">
                  Estacionalidad de Retrasos (%)
                </h3>
              </div>
              <span className="text-[11px] text-slate-500">Últimos 12 meses</span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Incremento marcado de demoras en marzo (campaña escolar), julio y cierre de año (noviembre–diciembre).
            </p>
          </div>

          <div className="mt-6 flex h-48 items-end gap-2 border-b border-slate-800 pb-2">
            {SEASONALITY_DATA.map((d) => {
              const isPeak = d.indice >= 33;
              return (
                <div
                  key={d.mes}
                  className="group flex flex-1 flex-col items-center gap-1.5"
                >
                  <span className="font-mono text-[10px] text-slate-400 opacity-0 transition group-hover:opacity-100">
                    {d.indice}%
                  </span>
                  <div className="flex h-36 w-full items-end justify-center">
                    <div
                      className={`w-full max-w-[22px] rounded-t-md transition-all ${
                        isPeak
                          ? 'bg-gradient-to-t from-indigo-600 to-violet-400'
                          : 'bg-gradient-to-t from-slate-800 to-blue-500/70'
                      }`}
                      style={{ height: `${Math.round((d.indice / 45) * 100)}%` }}
                      title={`${d.mes}: ${d.indice}%`}
                    />
                  </div>
                  <span className="text-[10px] font-medium text-slate-400">
                    {d.mes}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex items-center justify-between text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-violet-400" />
              Meses de alta presión operativa (&ge; 33%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-blue-500/80" />
              Operación regular
            </span>
          </div>
        </div>
      </div>

      {/* Bloque preparado para Power BI iframe */}
      <div className="rounded-2xl border border-slate-800/90 bg-slate-900/50 p-6 backdrop-blur-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-slate-950 text-emerald-400">
              <BarChart3 className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-200">
                Tablero Interactivo de Power BI
              </h3>
              <p className="text-xs text-slate-400">
                Espacio preparado para embeber el reporte corporativo mediante enlace público o seguro.
              </p>
            </div>
          </div>

          <form onSubmit={handleApplyEmbed} className="flex w-full gap-2 sm:w-auto">
            <div className="relative flex-1 sm:w-72">
              <Link2 className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                type="url"
                value={embedUrlInput}
                onChange={(e) => setEmbedUrlInput(e.target.value)}
                placeholder="https://app.powerbi.com/view?r=..."
                className="w-full rounded-xl border border-slate-800 bg-slate-950/80 py-2 pl-8 pr-3 text-xs text-slate-100 placeholder-slate-500 outline-none transition focus:border-emerald-500/50"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-emerald-500/40 hover:text-white"
            >
              Cargar
            </button>
          </form>
        </div>

        {activeEmbedUrl ? (
          <div className="mt-5 overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2 text-[11px] text-slate-400">
              <span className="truncate">{activeEmbedUrl}</span>
              <a
                href={activeEmbedUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-emerald-400 hover:underline"
              >
                Abrir <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <iframe
              title="Dashboard Power BI Alicorp"
              src={activeEmbedUrl}
              className="h-[460px] w-full border-0"
              allowFullScreen
            />
          </div>
        ) : (
          <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-950/40 px-6 py-12 text-center">
            <BarChart3 className="h-8 w-8 text-slate-600" />
            <p className="mt-3 text-sm font-medium text-slate-300">
              Iframe de Power BI listo para conectar
            </p>
            <p className="mt-1 max-w-md text-xs text-slate-500">
              Pega el enlace de inserción de Power BI en el campo superior (o configura{' '}
              <code className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[11px] text-slate-300">
                VITE_POWERBI_EMBED_URL
              </code>
              ) para visualizar el tablero directamente aquí.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
