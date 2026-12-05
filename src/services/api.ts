import {
  DEMO_EN_TRANSITO,
  DEMO_METRICAS,
  DEMO_OPCIONES,
  simulatePrediction,
} from '../data/demoData';
import type {
  ApiResult,
  DestinoOption,
  MetricasResponse,
  ModelMetric,
  OpcionesResponse,
  PedidoEnTransito,
  PredictRequest,
  PredictResponse,
  RiskLevel,
} from '../types/api';

export const API_BASE_URL: string =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/+$/, '') ||
  'https://api-ml-alicorp.onrender.com';

// 45s timeout to allow Render free-tier instances to wake up from cold start
const REQUEST_TIMEOUT_MS = 45000;

async function fetchWithTimeout(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });
  } finally {
    window.clearTimeout(timer);
  }
}

function normalizeProbability(val: number): number {
  if (Number.isNaN(val)) return 0;
  const pct = val <= 1 && val >= 0 ? val * 100 : val;
  return Math.round(pct * 10) / 10;
}

function normalizeRiskLevel(level: string | undefined, prob: number): RiskLevel {
  const clean = (level || '').toLowerCase();
  if (clean.includes('alto')) return 'Alto';
  if (clean.includes('medio')) return 'Medio';
  if (clean.includes('bajo')) return 'Bajo';
  if (prob >= 53.4) return 'Alto';
  if (prob >= 47.5) return 'Medio';
  return 'Bajo';
}

export async function getOpciones(): Promise<ApiResult<OpcionesResponse>> {
  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/opciones`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const raw = await res.json();

    const plazosAlmacen: Record<string, number> = raw.plazo_por_almacen || {};
    const plazosDestino: Record<string, number> = raw.plazos_estandar || {};
    const rawDestinos = Array.isArray(raw.destinos) ? raw.destinos : [];
    const destinos: DestinoOption[] = rawDestinos.map((d: string | DestinoOption) => {
      if (typeof d === 'string') {
        return { nombre: d, plazo_estandar_dias: plazosDestino[d] };
      }
      return {
        nombre: d.nombre,
        plazo_estandar_dias: d.plazo_estandar_dias ?? plazosDestino[d.nombre],
      };
    });

    return {
      data: {
        destinos,
        transportistas: Array.isArray(raw.transportistas) ? raw.transportistas : [],
        almacenes: Array.isArray(raw.almacenes) ? raw.almacenes : [],
        plazo_por_almacen: plazosAlmacen,
        plazos_estandar: plazosDestino,
      },
      source: 'api',
    };
  } catch (err) {
    const msg =
      err instanceof Error
        ? err.name === 'AbortError'
          ? 'Tiempo de espera agotado al despertar la API.'
          : err.message
        : 'Error de conexión';
    return {
      data: DEMO_OPCIONES,
      source: 'demo',
      error: `No se pudo conectar a ${API_BASE_URL}/opciones (${msg}). Mostrando catálogo de respaldo.`,
    };
  }
}

export async function predecirRiesgo(
  payload: PredictRequest
): Promise<ApiResult<PredictResponse>> {
  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/predecir`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const raw = await res.json();

    const prob = normalizeProbability(Number(raw.probabilidad_retraso ?? raw.probabilidad ?? 0));
    const nivel = normalizeRiskLevel(raw.nivel_riesgo, prob);

    const factoresRaw = Array.isArray(raw.factores_principales)
      ? raw.factores_principales
      : Array.isArray(raw.factores)
      ? raw.factores
      : [];

    const factores = factoresRaw.map(
      (f: {
        factor?: string;
        nombre?: string;
        efecto?: string;
        impacto?: string | number;
        peso?: number;
        detalle?: string;
      }) => {
        const impStr =
          typeof f.efecto === 'string'
            ? f.efecto.toLowerCase()
            : typeof f.impacto === 'string'
            ? f.impacto.toLowerCase()
            : '';
        const impacto: 'aumenta' | 'reduce' =
          impStr.includes('reduc') || impStr.includes('baja')
            ? 'reduce'
            : 'aumenta';
        const numericWeight =
          typeof f.impacto === 'number'
            ? f.impacto
            : typeof f.peso === 'number'
            ? f.peso
            : undefined;
        return {
          factor: f.factor || f.nombre || 'Factor operativo',
          impacto,
          peso: numericWeight,
          detalle: f.detalle,
        };
      }
    );

    return {
      data: {
        probabilidad_retraso: prob,
        nivel_riesgo: nivel,
        recomendacion:
          raw.recomendacion ||
          raw.recomendacion_operativa ||
          'Evaluar ventana de despacho según el nivel de riesgo obtenido.',
        factores,
        variables_calculadas: raw.variables_calculadas,
      },
      source: 'api',
    };
  } catch (err) {
    const msg =
      err instanceof Error
        ? err.name === 'AbortError'
          ? 'Tiempo de espera agotado.'
          : err.message
        : 'Error de conexión';
    return {
      data: simulatePrediction(payload),
      source: 'demo',
      error: `No se pudo obtener respuesta de ${API_BASE_URL}/predecir (${msg}). Predicción calculada con motor local.`,
    };
  }
}

export async function getPedidosEnTransito(): Promise<ApiResult<PedidoEnTransito[]>> {
  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/en-transito`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const raw = await res.json();
    const list = Array.isArray(raw) ? raw : Array.isArray(raw.pedidos) ? raw.pedidos : [];

    const normalized: PedidoEnTransito[] = list.map(
      (item: Record<string, unknown>, idx: number) => {
        const prob = normalizeProbability(
          Number(item.probabilidad_retraso ?? item.probabilidad ?? 0)
        );
        return {
          id_distribucion: item.id_distribucion
            ? String(item.id_distribucion)
            : undefined,
          id_pedido: String(item.id_pedido ?? item.id ?? `PED-${idx + 1}`),
          destino: String(item.destino ?? 'N/A'),
          transportista: String(item.transportista ?? 'N/A'),
          almacen: String(item.almacen ?? 'N/A'),
          fecha_despacho: String(item.fecha_despacho ?? ''),
          fecha_compromiso: item.fecha_compromiso
            ? String(item.fecha_compromiso)
            : undefined,
          cantidad_total:
            item.cantidad_total !== undefined ? Number(item.cantidad_total) : undefined,
          n_productos:
            item.n_productos !== undefined ? Number(item.n_productos) : undefined,
          probabilidad_retraso: prob,
          nivel_riesgo: normalizeRiskLevel(item.nivel_riesgo as string | undefined, prob),
        };
      }
    );

    normalized.sort((a, b) => b.probabilidad_retraso - a.probabilidad_retraso);

    return {
      data: normalized,
      source: 'api',
    };
  } catch (err) {
    const msg =
      err instanceof Error
        ? err.name === 'AbortError'
          ? 'Tiempo de espera agotado.'
          : err.message
        : 'Error de conexión';
    const sortedDemo = [...DEMO_EN_TRANSITO].sort(
      (a, b) => b.probabilidad_retraso - a.probabilidad_retraso
    );
    return {
      data: sortedDemo,
      source: 'demo',
      error: `No se pudo obtener ${API_BASE_URL}/en-transito (${msg}). Mostrando pedidos de respaldo.`,
    };
  }
}

export async function getMetricas(): Promise<ApiResult<MetricasResponse>> {
  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/metricas`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const raw = await res.json();

    const modeloActivo: string = raw.modelo_activo || 'Regresión Logística';
    const rawComparativa = Array.isArray(raw.comparativa_modelos)
      ? raw.comparativa_modelos
      : Array.isArray(raw.modelos)
      ? raw.modelos
      : [];

    const modelos: ModelMetric[] =
      rawComparativa.length > 0
        ? rawComparativa.map((m: Record<string, unknown>) => {
            const nombre = String(m.modelo ?? m.nombre ?? 'Modelo');
            return {
              nombre,
              auc: Number(m.auc_prueba ?? m.auc ?? 0),
              auc_cv: m.auc_cv !== undefined ? Number(m.auc_cv) : undefined,
              recall: Number(m.recall ?? 0),
              precision: Number(m.precision ?? 0),
              seleccionado:
                typeof m.seleccionado === 'boolean'
                  ? m.seleccionado
                  : nombre.toLowerCase() === modeloActivo.toLowerCase(),
              descripcion: m.descripcion ? String(m.descripcion) : undefined,
            };
          })
        : DEMO_METRICAS.modelos;

    const rawUmbrales = raw.umbrales || {};
    const medioDesde = Number(
      rawUmbrales.medio_desde_pct ?? rawUmbrales.bajo_max ?? 47.5
    );
    const altoDesde = Number(
      rawUmbrales.alto_desde_pct ?? rawUmbrales.alto_min ?? 53.4
    );

    return {
      data: {
        modelo_activo: modeloActivo,
        tasa_base_retraso_pct:
          raw.tasa_base_retraso_pct !== undefined
            ? Number(raw.tasa_base_retraso_pct)
            : undefined,
        modelos,
        umbrales: {
          bajo_max: medioDesde,
          medio_max: altoDesde,
          alto_min: altoDesde,
        },
        nota_entrenamiento:
          raw.nota_entrenamiento ||
          `El entrenamiento actual se realizó con datos simulados (${
            raw.registros_entrenamiento ?? 856
          } registros). El modelo está preparado para reentrenarse con datos reales de Alicorp S.A.A.`,
        registros_entrenamiento:
          raw.registros_entrenamiento !== undefined
            ? Number(raw.registros_entrenamiento)
            : undefined,
      },
      source: 'api',
    };
  } catch (err) {
    const msg =
      err instanceof Error
        ? err.name === 'AbortError'
          ? 'Tiempo de espera agotado.'
          : err.message
        : 'Error de conexión';
    return {
      data: DEMO_METRICAS,
      source: 'demo',
      error: `No se pudo obtener ${API_BASE_URL}/metricas (${msg}). Mostrando ficha técnica de respaldo.`,
    };
  }
}
