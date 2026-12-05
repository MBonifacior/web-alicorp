import { useState } from 'react';
import {
  Activity,
  BarChart3,
  Boxes,
  Cpu,
  Radar,
} from 'lucide-react';
import { FichaTecnicaModelo } from './components/FichaTecnicaModelo';
import { MonitorTransito } from './components/MonitorTransito';
import { ResumenEjecutivoBI } from './components/ResumenEjecutivoBI';
import { SimuladorRiesgo } from './components/SimuladorRiesgo';
import { SourcePill } from './components/ui/SourcePill';
import { API_BASE_URL } from './services/api';
import type { DataSource } from './types/api';

const NAV_ITEMS = [
  { id: 'simulador', label: 'Simulador', icon: Radar },
  { id: 'monitor', label: 'En Tránsito', icon: Activity },
  { id: 'resumen-bi', label: 'Resumen BI', icon: BarChart3 },
  { id: 'modelo', label: 'Modelo ML', icon: Cpu },
];

export function App() {
  const [globalSource, setGlobalSource] = useState<DataSource>('demo');

  return (
    <div className="min-h-screen text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#070B14]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-500/30 bg-gradient-to-br from-blue-600/20 via-indigo-600/20 to-emerald-500/20 text-indigo-300">
              <Boxes className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold tracking-tight text-slate-100">
                  Alicorp S.A.A.
                </span>
                <span className="hidden rounded-md border border-slate-800 bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 sm:inline-block">
                  BI + ML
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Logística · Inventarios y Distribución
              </p>
            </div>
          </div>

          <nav className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
              <a
                key={id}
                href={`#${id}`}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-400 transition hover:bg-slate-800/60 hover:text-slate-100"
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <SourcePill
              source={globalSource}
              label={globalSource === 'api' ? 'Backend Conectado' : 'Modo Demo Activo'}
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl space-y-16 px-4 py-10 sm:px-6 lg:px-8">
        {/* Hero Intro */}
        <section className="rounded-3xl border border-slate-800/80 bg-gradient-to-br from-slate-900/70 via-[#0B1221]/90 to-slate-900/60 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-2.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/25 bg-blue-500/10 px-3 py-1 text-[11px] font-medium text-blue-300">
                Plataforma Analítica de Distribución Nacional
              </div>
              <h1 className="text-2xl font-semibold tracking-tight text-slate-100 sm:text-3xl">
                Control Predictivo de Despachos e Inventarios
              </h1>
              <p className="text-sm leading-relaxed text-slate-400">
                Integra el diagnóstico operativo en Power BI con modelos de Machine Learning para anticipar retrasos en ruta, priorizar pedidos en tránsito y optimizar la cadena de suministro de Alicorp S.A.A.
              </p>
            </div>

            <div className="flex flex-col gap-2 rounded-2xl border border-slate-800/80 bg-slate-950/60 p-4 text-xs lg:min-w-[280px]">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Endpoint REST configurado
              </span>
              <code className="truncate rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1.5 font-mono text-[11px] text-emerald-300">
                {API_BASE_URL}
              </code>
              <span className="text-[11px] text-slate-500">
                {globalSource === 'api'
                  ? 'Respondiendo en tiempo real desde la API.'
                  : 'Sin backend activo: operando con datos de respaldo.'}
              </span>
            </div>
          </div>

          {/* Mobile quick nav */}
          <div className="mt-6 flex flex-wrap gap-2 md:hidden">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
              <a
                key={id}
                href={`#${id}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-1.5 text-xs font-medium text-slate-300"
              >
                <Icon className="h-3.5 w-3.5 text-indigo-400" />
                {label}
              </a>
            ))}
          </div>
        </section>

        <SimuladorRiesgo onSourceDetected={setGlobalSource} />
        <MonitorTransito onSourceDetected={setGlobalSource} />
        <ResumenEjecutivoBI />
        <FichaTecnicaModelo onSourceDetected={setGlobalSource} />
      </main>

      <footer className="mt-16 border-t border-slate-800/70 bg-slate-950/40">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <span>
            Alicorp S.A.A. · Proyecto de Inteligencia de Negocios &amp; Machine Learning
          </span>
          <span className="font-mono text-[11px]">
            VITE_API_URL={API_BASE_URL}
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
