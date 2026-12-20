/** One reading of the system, as stored in history and sent to the UI. */
export interface Sample {
  /** Unix seconds. */
  t: number;
  /** Aggregate battery state of charge, percent. */
  soc: number | null;
  /** Usable energy left, watt-hours. */
  availWh: number | null;
  /** Commissioned capacity, watt-hours. */
  capWh: number | null;
  /** Aggregate state of health, percent. */
  sohPct: number | null;
  /** Backup reserve setting, percent. 100 means full-backup mode. */
  reservePct: number | null;
  /**
   * Battery profile as the gateway reports it: "backup", "self-consumption"
   * or "economy" — the Enlighten app's "System Profile". null when unknown.
   */
  profile: string | null;
  /** True when the system has islanded — the grid is down. */
  /** null when the server could not determine the grid state. */
  offGrid: boolean | null;
  shutdown: boolean;
  solarW: number | null;
  loadW: number | null;
  /** Positive imports from the grid, negative exports. */
  gridW: number | null;
  /** Positive discharges the battery, negative charges it. */
  battW: number | null;
  /** RMS volts per leg; absent from samples recorded before 2026-12-03. */
  voltsA?: number | null;
  voltsB?: number | null;
  /** Gateway timestamp of the meter reading behind the voltages. */
  voltsT?: number | null;
}

export interface GatewayError {
  kind: 'token' | 'network';
  message: string;
  renewUrl?: string;
}

export interface StatusResponse {
  ok: boolean;
  error: GatewayError | null;
  sample: Sample | null;
  /** Mean net battery drain in watts, keyed by averaging window in hours (1, 6, 24, 48). */
  avgDrainW: Record<number, number | null>;
  /**
   * SOC points lost per hour while islanded, keyed like avgDrainW and never
   * reaching back before the outage began; null on grid or in the outage's
   * first 10 minutes. Preferred for the runtime estimate when present.
   */
  socDropPerHour: Record<number, number | null>;
  /**
   * AC Wh the batteries delivered per SOC point, learned from closed outages
   * (null until one qualifies). The on-grid runtime estimate uses it in
   * place of the gateway's nominal available Wh.
   */
  whPerSocPoint: number | null;
  calibrationOutages: number;
  gatewayHost: string;
  onHotspot: boolean;
  sampleSeconds: number;
  serverTime: number;
}

export interface HistoryResponse {
  hours: number;
  samples: Sample[];
}

/** One grid outage: the stretch during which the system stayed islanded. */
export interface Outage {
  /** Unix seconds of the first off-grid sample. */
  startTime: number;
  /** Unix seconds of the first on-grid sample after it; null while ongoing. */
  endTime: number | null;
  socStart: number | null;
  socMin: number | null;
  socEnd: number | null;
  /** House consumption while islanded, watt-hours. */
  loadWh: number;
  /** Solar production while islanded, watt-hours. */
  solarWh: number;
  /** Seconds of the outage with no usable readings, left out of the Wh totals. */
  unmeasuredSeconds: number;
}

export interface OutagesResponse {
  outages: Outage[];
}

export type AlertLevel = 'critical' | 'warning';

export interface Alert {
  id: string;
  level: AlertLevel;
  icon: string;
  title: string;
  detail: string;
}

export interface AlertSettings {
  socBelow: number;
  runtimeBelow: number;
  onGridLoss: boolean;
  /** Hours of history the runtime estimate averages the drain over. */
  runtimeAvgHours: number;
  sound: boolean;
}
