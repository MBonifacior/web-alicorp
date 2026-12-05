export type RiskLevel = 'Bajo' | 'Medio' | 'Alto';

export type DataSource = 'api' | 'demo';

export interface DestinoOption {
  nombre: string;
  plazo_estandar_dias?: number;
}

export interface OpcionesResponse {
  destinos: DestinoOption[];
  transportistas: string[];
  almacenes: string[];
  plazo_por_almacen: Record<string, number>;
  plazos_estandar?: Record<string, number>;
}

export interface PredictRequest {
  destino: string;
  nombre_transportista: string;
  nombre_almacen: string;
  plazo_estandar_dias?: number | null;
  cantidad_total: number;
  n_productos: number;
  fecha_pedido: string;
  fecha_despacho: string;
  fecha_compromiso: string;
}

export interface RiskFactor {
  factor: string;
  impacto: 'aumenta' | 'reduce';
  peso?: number;
  detalle?: string;
}

export interface PredictResponse {
  probabilidad_retraso: number; // 0 to 100
  nivel_riesgo: RiskLevel;
  recomendacion: string;
  factores: RiskFactor[];
  variables_calculadas?: {
    plazo_comprometido_dias?: number;
    dias_espera?: number;
    plazo_estandar_usado?: number;
  };
}

export interface PedidoEnTransito {
  id_distribucion?: string;
  id_pedido: string;
  destino: string;
  transportista: string;
  almacen: string;
  fecha_despacho: string;
  fecha_compromiso?: string;
  cantidad_total?: number;
  n_productos?: number;
  probabilidad_retraso: number; // 0 to 100
  nivel_riesgo: RiskLevel;
}

export interface ModelMetric {
  nombre: string;
  auc: number;
  auc_cv?: number;
  recall: number;
  precision: number;
  seleccionado?: boolean;
  descripcion?: string;
}

export interface RiskThresholds {
  bajo_max: number;
  medio_max: number;
  alto_min: number;
}

export interface MetricasResponse {
  modelo_activo: string;
  tasa_base_retraso_pct?: number;
  modelos: ModelMetric[];
  umbrales: RiskThresholds;
  nota_entrenamiento: string;
  registros_entrenamiento?: number;
}

export interface ApiResult<T> {
  data: T;
  source: DataSource;
  error?: string;
}
