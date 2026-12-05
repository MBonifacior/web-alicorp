import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  Calendar,
  Clock,
  Layers,
  Loader2,
  MapPin,
  Package,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Truck,
  Warehouse,
} from 'lucide-react';
import { getOpciones, predecirRiesgo } from '../services/api';
import type {
  DataSource,
  OpcionesResponse,
  PredictRequest,
  PredictResponse,
} from '../types/api';
import { RiskBadge } from './ui/RiskBadge';
import { SourcePill } from './ui/SourcePill';

interface SimuladorRiesgoProps {
  onSourceDetected?: (source: DataSource) => void;
}

function getTodayISO(): string {
  return new Date().toISOString().split('T')[0];
}

const INITIAL_TODAY_ISO = getTodayISO();

function addDaysISO(baseDate: string, days: number): string {
  const d = new Date(baseDate + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

export function SimuladorRiesgo({ onSourceDetected }: SimuladorRiesgoProps) {
  const todayISO = INITIAL_TODAY_ISO;

  const [opciones, setOpciones] = useState<OpcionesResponse | null>(null);
  const [optionsSource, setOptionsSource] = useState<DataSource>('demo');
  const [optionsError, setOptionsError] = useState<string | null>(null);
  const [loadingOptions, setLoadingOptions] = useState(true);

  const [destino, setDestino] = useState('');
  const [transportista, setTransportista] = useState('');
  const [almacen, setAlmacen] = useState('');
  const [cantidadTotal, setCantidadTotal] = useState<string>('850');
  const [nProductos, setNProductos] = useState<string>('12');
  const [fechaPedido, setFechaPedido] = useState<string>(todayISO);
  const [fechaDespacho, setFechaDespacho] = useState<string>(() => addDaysISO(todayISO, 1));
  const [fechaCompromiso, setFechaCompromiso] = useState<string>(() => addDaysISO(todayISO, 3));

  const [submitting, setSubmitting] = useState(false);
  const [prediction, setPrediction] = useState<PredictResponse | null>(null);
  const [predictionSource, setPredictionSource] = useState<DataSource>('demo');
  const [predictionNotice, setPredictionNotice] = useState<string | null>(null);

  const applyOpciones = (res: Awaited<ReturnType<typeof getOpciones>>) => {
    setOpciones(res.data);
    setOptionsSource(res.source);
    setOptionsError(res.error ?? null);
    onSourceDetected?.(res.source);

    if (res.data.destinos.length > 0 && !destino) {
      setDestino(res.data.destinos[0].nombre);
    }
    if (res.data.transportistas.length > 0 && !transportista) {
      setTransportista(res.data.transportistas[0]);
    }
    if (res.data.almacenes.length > 0 && !almacen) {
      const firstAlmacen = res.data.almacenes[0];
      setAlmacen(firstAlmacen);
      const plazo =
        res.data.plazo_por_almacen?.[firstAlmacen] ??
        res.data.destinos[0]?.plazo_estandar_dias ??
        3;
      setFechaCompromiso(addDaysISO(addDaysISO(todayISO, 1), plazo));
    }
    setLoadingOptions(false);
  };

  const loadOpciones = async () => {
    setLoadingOptions(true);
    setOptionsError(null);
    const res = await getOpciones();
    applyOpciones(res);
  };

  useEffect(() => {
    let active = true;
    getOpciones().then((res) => {
      if (active) applyOpciones(res);
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const plazoEstandarAlmacen = useMemo(() => {
    if (!opciones || !almacen) return null;
    return opciones.plazo_por_almacen?.[almacen] ?? null;
  }, [opciones, almacen]);

  const plazoComprometidoDias = useMemo(() => {
    if (!fechaDespacho || !fechaCompromiso || fechaCompromiso < fechaDespacho) {
      return null;
    }
    const d1 = new Date(fechaDespacho + 'T00:00:00');
    const d2 = new Date(fechaCompromiso + 'T00:00:00');
    return Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24));
  }, [fechaDespacho, fechaCompromiso]);

  const dateValidationError = useMemo(() => {
    if (!fechaPedido || !fechaDespacho || !fechaCompromiso) {
      return 'Completa todas las fechas del despacho.';
    }
    if (fechaDespacho < fechaPedido) {
      return 'La fecha de despacho no puede ser anterior a la fecha de pedido.';
    }
    if (fechaCompromiso < fechaDespacho) {
      return 'La fecha de compromiso debe ser igual o posterior a la fecha de despacho.';
    }
    return null;
  }, [fechaPedido, fechaDespacho, fechaCompromiso]);

  const numericValidationError = useMemo(() => {
    const cant = Number(cantidadTotal);
    const skus = Number(nProductos);
    if (!Number.isFinite(cant) || cant <= 0) {
      return 'La cantidad total debe ser mayor a 0.';
    }
    if (!Number.isFinite(skus) || skus <= 0 || !Number.isInteger(skus)) {
      return 'El número de productos (SKUs) debe ser un entero positivo.';
    }
    return null;
  }, [cantidadTotal, nProductos]);

  const formError = dateValidationError || numericValidationError;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formError || !destino || !transportista || !almacen) return;

    setSubmitting(true);
    setPredictionNotice(null);

    const payload: PredictRequest = {
      destino,
      nombre_transportista: transportista,
      nombre_almacen: almacen,
      cantidad_total: Number(cantidadTotal),
      n_productos: Number(nProductos),
      fecha_pedido: fechaPedido,
      fecha_despacho: fechaDespacho,
      fecha_compromiso: fechaCompromiso,
    };

    const res = await predecirRiesgo(payload);
    setPrediction(res.data);
    setPredictionSource(res.source);
    setPredictionNotice(res.error ?? null);
    onSourceDetected?.(res.source);
    setSubmitting(false);
  };

  const ringColor =
    prediction?.nivel_riesgo === 'Alto'
      ? '#a78bfa'
      : prediction?.nivel_riesgo === 'Medio'
      ? '#60a5fa'
      : '#34d399';

  const circumference = 2 * Math.PI * 44;
  const strokeDashoffset = prediction
    ? circumference - (prediction.probabilidad_retraso / 100) * circumference
    : circumference;

  return (
    <section id="simulador" className="scroll-mt-24 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-indigo-400">
            Módulo Predictivo · POST /predecir
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-100">
            Simulador de Riesgo al Despachar
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Evalúa la probabilidad de retraso antes de liberar un pedido desde centro de distribución.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <SourcePill
            source={optionsSource}
            label={optionsSource === 'api' ? 'Catálogo API' : 'Catálogo Demo'}
          />
          <button
            type="button"
            onClick={loadOpciones}
            disabled={loadingOptions}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-indigo-500/40 hover:text-white disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingOptions ? 'animate-spin' : ''}`} />
            Recargar opciones
          </button>
        </div>
      </div>

      {optionsError && (
        <div className="flex items-start gap-2.5 rounded-xl border border-indigo-500/25 bg-indigo-950/30 px-4 py-3 text-xs text-indigo-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" />
          <span>{optionsError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Formulario */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-800/90 bg-slate-900/50 p-6 backdrop-blur-sm lg:col-span-7"
        >
          {loadingOptions ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2.5 rounded-xl border border-blue-500/25 bg-blue-950/25 px-4 py-3 text-xs text-blue-200">
                <Loader2 className="h-4 w-4 shrink-0 animate-spin text-blue-400" />
                <span>
                  Cargando catálogo desde la API en Render (puede tardar unos segundos si el servidor estaba en reposo)...
                </span>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-800/60" />
                ))}
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-800/60" />
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Ruta y operadores */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <label className="block space-y-1.5">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                    <MapPin className="h-3.5 w-3.5 text-blue-400" />
                    Destino
                  </span>
                  <select
                    value={destino}
                    onChange={(e) => setDestino(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2.5 text-sm text-slate-100 outline-none transition focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/20"
                  >
                    {opciones?.destinos.map((d) => (
                      <option key={d.nombre} value={d.nombre}>
                        {d.nombre}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                    <Truck className="h-3.5 w-3.5 text-indigo-400" />
                    Transportista
                  </span>
                  <select
                    value={transportista}
                    onChange={(e) => setTransportista(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2.5 text-sm text-slate-100 outline-none transition focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/20"
                  >
                    {opciones?.transportistas.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                    <Warehouse className="h-3.5 w-3.5 text-emerald-400" />
                    Almacén de origen
                  </span>
                  <select
                    value={almacen}
                    onChange={(e) => setAlmacen(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2.5 text-sm text-slate-100 outline-none transition focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/20"
                  >
                    {opciones?.almacenes.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Plazos informativos de solo lectura */}
              <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-800/80 bg-slate-950/50 px-4 py-3 sm:grid-cols-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-1.5 text-slate-400">
                    <Clock className="h-3.5 w-3.5 text-violet-400" />
                    Plazo estándar del almacén
                  </span>
                  <span className="rounded-md border border-slate-800 bg-slate-900 px-2.5 py-1 font-mono font-medium text-slate-200">
                    {plazoEstandarAlmacen !== null
                      ? `${plazoEstandarAlmacen} ${plazoEstandarAlmacen === 1 ? 'día' : 'días'}`
                      : '—'}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-1.5 text-slate-400">
                    <Calendar className="h-3.5 w-3.5 text-blue-400" />
                    Plazo comprometido (calculado)
                  </span>
                  <span
                    className={`rounded-md border px-2.5 py-1 font-mono font-medium ${
                      plazoComprometidoDias === null
                        ? 'border-slate-800 bg-slate-900 text-slate-500'
                        : plazoEstandarAlmacen !== null &&
                          plazoComprometidoDias < plazoEstandarAlmacen
                        ? 'border-violet-500/30 bg-violet-500/10 text-violet-300'
                        : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                    }`}
                  >
                    {plazoComprometidoDias !== null
                      ? `${plazoComprometidoDias} ${plazoComprometidoDias === 1 ? 'día' : 'días'}`
                      : '—'}
                  </span>
                </div>
              </div>

              {/* Volumen y SKUs */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                    <Package className="h-3.5 w-3.5 text-blue-400" />
                    Cantidad total (unidades)
                  </span>
                  <input
                    type="number"
                    min={1}
                    value={cantidadTotal}
                    onChange={(e) => setCantidadTotal(e.target.value)}
                    placeholder="Ej. 850"
                    className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2.5 font-mono text-sm text-slate-100 outline-none transition focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/20"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                    <Layers className="h-3.5 w-3.5 text-indigo-400" />
                    N° de productos (SKUs)
                  </span>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    value={nProductos}
                    onChange={(e) => setNProductos(e.target.value)}
                    placeholder="Ej. 12"
                    className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2.5 font-mono text-sm text-slate-100 outline-none transition focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/20"
                  />
                </label>
              </div>

              {/* Fechas */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <label className="block space-y-1.5">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    Fecha pedido
                  </span>
                  <input
                    type="date"
                    value={fechaPedido}
                    onChange={(e) => setFechaPedido(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-2.5 font-mono text-xs text-slate-100 outline-none transition focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/20"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                    <Calendar className="h-3.5 w-3.5 text-blue-400" />
                    Fecha despacho
                  </span>
                  <input
                    type="date"
                    value={fechaDespacho}
                    onChange={(e) => setFechaDespacho(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-2.5 font-mono text-xs text-slate-100 outline-none transition focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/20"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                    <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                    Fecha compromiso
                  </span>
                  <input
                    type="date"
                    value={fechaCompromiso}
                    onChange={(e) => setFechaCompromiso(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-2.5 font-mono text-xs text-slate-100 outline-none transition focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/20"
                  />
                </label>
              </div>

              {formError && (
                <div className="flex items-center gap-2 rounded-xl border border-violet-400/30 bg-violet-950/30 px-3.5 py-2.5 text-xs text-violet-200">
                  <AlertCircle className="h-4 w-4 shrink-0 text-violet-300" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-slate-500">
                  Validación temporal y cálculo en tiempo real
                </span>
                <button
                  type="submit"
                  disabled={submitting || Boolean(formError)}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-blue-950/40 transition hover:from-blue-500 hover:to-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Evaluando riesgo...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Simular despacho
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </form>

        {/* Tarjeta de Resultado */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-slate-900/50 p-6 backdrop-blur-sm lg:col-span-5">
          {!prediction ? (
            <div className="flex h-full min-h-[320px] flex-col items-center justify-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-800 bg-slate-950/80 text-indigo-400">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-base font-medium text-slate-200">
                Listo para predecir
              </h3>
              <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-slate-400">
                Configura los parámetros del pedido y presiona <strong className="text-slate-300">Simular despacho</strong> para obtener la probabilidad de retraso y sus factores explicativos.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Resultado de Predicción
                </span>
                <div className="flex items-center gap-2">
                  <SourcePill source={predictionSource} />
                  <RiskBadge level={prediction.nivel_riesgo} size="md" />
                </div>
              </div>

              {predictionNotice && (
                <div className="rounded-lg border border-indigo-500/20 bg-indigo-950/25 px-3 py-2 text-[11px] text-indigo-200">
                  {predictionNotice}
                </div>
              )}

              {/* Gauge + Probability */}
              <div className="flex items-center gap-5 rounded-xl border border-slate-800/80 bg-slate-950/60 p-4">
                <div className="relative h-24 w-24 shrink-0">
                  <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="44"
                      stroke="#1e293b"
                      strokeWidth="8"
                      fill="none"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="44"
                      stroke={ringColor}
                      strokeWidth="8"
                      strokeLinecap="round"
                      fill="none"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      className="transition-all duration-700 ease-out"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-mono text-2xl font-semibold text-slate-100">
                      {prediction.probabilidad_retraso}%
                    </span>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-400">
                    Probabilidad de retraso
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-200">
                    {destino} · {transportista}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Desde {almacen} ({cantidadTotal} uds)
                  </p>
                </div>
              </div>

              {/* Recomendación Operativa */}
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-950/15 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                  <ShieldCheck className="h-4 w-4" />
                  Recomendación Operativa
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                  {prediction.recomendacion}
                </p>
              </div>

              {/* Factores */}
              <div>
                <h4 className="mb-2.5 text-xs font-medium uppercase tracking-wider text-slate-400">
                  Factores principales del modelo
                </h4>
                <ul className="space-y-2">
                  {prediction.factores.map((f, idx) => {
                    const increases = f.impacto === 'aumenta';
                    return (
                      <li
                        key={`${f.factor}-${idx}`}
                        className="flex items-center justify-between gap-3 rounded-lg border border-slate-800/70 bg-slate-950/50 px-3 py-2 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          {increases ? (
                            <ArrowUpRight className="h-4 w-4 shrink-0 text-violet-400" />
                          ) : (
                            <ArrowDownRight className="h-4 w-4 shrink-0 text-emerald-400" />
                          )}
                          <span className="text-slate-200">{f.factor}</span>
                        </div>
                        <span
                          className={`shrink-0 rounded-md px-2 py-0.5 font-mono text-[10px] font-medium ${
                            increases
                              ? 'bg-violet-500/15 text-violet-300'
                              : 'bg-emerald-500/15 text-emerald-300'
                          }`}
                        >
                          {increases ? 'Aumenta' : 'Reduce'}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
