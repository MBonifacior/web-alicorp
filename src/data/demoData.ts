import type {
  MetricasResponse,
  OpcionesResponse,
  PedidoEnTransito,
  PredictRequest,
  PredictResponse,
  RiskFactor,
  RiskLevel,
} from '../types/api';

export const DEMO_OPCIONES: OpcionesResponse = {
  destinos: [
    { nombre: 'Lima' },
    { nombre: 'Arequipa' },
    { nombre: 'Trujillo' },
    { nombre: 'Piura' },
    { nombre: 'Cusco' },
    { nombre: 'Huancayo' },
  ],
  transportistas: [
    'Flota Pacífico',
    'Cargo Norte',
    'Logística Sierra Express',
    'Ruta Sur Cargas',
    'Transportes Andinos',
  ],
  almacenes: [
    'Almacén Lima',
    'Almacén Arequipa',
    'Almacén Trujillo',
    'Almacén Huancayo',
    'Almacén Cusco',
    'Almacén Piura',
  ],
  plazo_por_almacen: {
    'Almacén Lima': 3,
    'Almacén Arequipa': 4,
    'Almacén Trujillo': 3,
    'Almacén Huancayo': 3,
    'Almacén Cusco': 5,
    'Almacén Piura': 4,
  },
};

export function simulatePrediction(req: PredictRequest): PredictResponse {
  const pedido = new Date(req.fecha_pedido);
  const despacho = new Date(req.fecha_despacho);
  const compromiso = new Date(req.fecha_compromiso);

  const diasPreparacion = Math.max(
    0,
    Math.round((despacho.getTime() - pedido.getTime()) / (1000 * 60 * 60 * 24))
  );
  const diasTransitoComprometidos = Math.max(
    0,
    Math.round((compromiso.getTime() - despacho.getTime()) / (1000 * 60 * 60 * 24))
  );

  const plazoEstandar =
    req.plazo_estandar_dias ??
    DEMO_OPCIONES.plazo_por_almacen[req.nombre_almacen] ??
    3;

  let score = 34;
  const factores: RiskFactor[] = [];

  if (diasTransitoComprometidos < plazoEstandar) {
    score += 18;
    factores.push({
      factor: `Plazo comprometido (${diasTransitoComprometidos}d vs ${plazoEstandar}d estándar)`,
      impacto: 'aumenta',
      peso: 0.28,
    });
  } else {
    score -= 8;
    factores.push({
      factor: `Plazo comprometido (${diasTransitoComprometidos} días)`,
      impacto: 'reduce',
      peso: 0.12,
    });
  }

  if (['Cusco', 'Arequipa', 'Piura'].includes(req.destino)) {
    score += 12;
    factores.push({
      factor: `Destino de ruta extendida (${req.destino})`,
      impacto: 'aumenta',
      peso: 0.21,
    });
  } else {
    score -= 5;
    factores.push({
      factor: `Destino de alta cobertura (${req.destino})`,
      impacto: 'reduce',
      peso: 0.09,
    });
  }

  if (req.cantidad_total > 1000) {
    score += 10;
    factores.push({
      factor: `Alto volumen de carga (${req.cantidad_total.toLocaleString('es-PE')} uds)`,
      impacto: 'aumenta',
      peso: 0.16,
    });
  }

  if (diasPreparacion > 2) {
    score += 8;
    factores.push({
      factor: `Días de espera en almacén (${diasPreparacion}d)`,
      impacto: 'aumenta',
      peso: 0.14,
    });
  }

  const probabilidad = Math.max(8, Math.min(92, Math.round(score * 10) / 10));
  let nivel_riesgo: RiskLevel = 'Bajo';
  let recomendacion =
    'Despacho dentro de parámetros normales. Mantener seguimiento estándar de ruta.';

  if (probabilidad >= 53.4) {
    nivel_riesgo = 'Alto';
    recomendacion =
      'Priorizar monitoreo en ruta, validar estado con el transportista y alertar preventivamente.';
  } else if (probabilidad >= 47.5) {
    nivel_riesgo = 'Medio';
    recomendacion =
      'Monitorear salida en almacén y confirmar disponibilidad de unidad antes del despacho.';
  }

  return {
    probabilidad_retraso: probabilidad,
    nivel_riesgo,
    recomendacion,
    factores: factores.slice(0, 5),
    variables_calculadas: {
      plazo_comprometido_dias: diasTransitoComprometidos,
      dias_espera: diasPreparacion,
      plazo_estandar_usado: plazoEstandar,
    },
  };
}

export const DEMO_EN_TRANSITO: PedidoEnTransito[] = [
  {
    id_distribucion: 'DS00861',
    id_pedido: 'PD00896',
    destino: 'Lima',
    transportista: 'Flota Pacífico',
    almacen: 'Almacén Lima',
    fecha_despacho: '2026-10-02',
    probabilidad_retraso: 61.7,
    nivel_riesgo: 'Alto',
  },
  {
    id_distribucion: 'DS00863',
    id_pedido: 'PD00899',
    destino: 'Lima',
    transportista: 'Logística Sierra Express',
    almacen: 'Almacén Lima',
    fecha_despacho: '2026-10-05',
    probabilidad_retraso: 57.5,
    nivel_riesgo: 'Alto',
  },
  {
    id_distribucion: 'DS00860',
    id_pedido: 'PD00894',
    destino: 'Piura',
    transportista: 'Cargo Norte',
    almacen: 'Almacén Piura',
    fecha_despacho: '2026-10-01',
    probabilidad_retraso: 56.7,
    nivel_riesgo: 'Alto',
  },
  {
    id_distribucion: 'DS00859',
    id_pedido: 'PD00893',
    destino: 'Arequipa',
    transportista: 'Ruta Sur Cargas',
    almacen: 'Almacén Arequipa',
    fecha_despacho: '2026-10-01',
    probabilidad_retraso: 49.1,
    nivel_riesgo: 'Medio',
  },
  {
    id_distribucion: 'DS00856',
    id_pedido: 'PD00889',
    destino: 'Trujillo',
    transportista: 'Flota Pacífico',
    almacen: 'Almacén Trujillo',
    fecha_despacho: '2026-10-02',
    probabilidad_retraso: 42.8,
    nivel_riesgo: 'Bajo',
  },
];

export const DEMO_METRICAS: MetricasResponse = {
  modelo_activo: 'Regresión Logística',
  tasa_base_retraso_pct: 28.6,
  registros_entrenamiento: 856,
  modelos: [
    {
      nombre: 'Línea base (azar)',
      auc: 0.5,
      auc_cv: 0.5,
      recall: 0.0,
      precision: 0.0,
      seleccionado: false,
      descripcion: 'Referencia base sin capacidad discriminante.',
    },
    {
      nombre: 'Regresión Logística',
      auc: 0.52,
      auc_cv: 0.528,
      recall: 0.475,
      precision: 0.282,
      seleccionado: true,
      descripcion: 'Modelo activo seleccionado por mayor Recall y estabilidad en validación cruzada.',
    },
    {
      nombre: 'Random Forest',
      auc: 0.539,
      auc_cv: 0.516,
      recall: 0.262,
      precision: 0.302,
      seleccionado: false,
      descripcion: 'Ensamble de árboles evaluado como alternativa no lineal.',
    },
  ],
  umbrales: {
    bajo_max: 47.5,
    medio_max: 53.4,
    alto_min: 53.4,
  },
  nota_entrenamiento:
    'El entrenamiento actual se realizó con datos simulados (856 registros históricos sintéticos). El pipeline está preparado para reentrenarse directamente con datos reales de operación de Alicorp S.A.A.',
};
