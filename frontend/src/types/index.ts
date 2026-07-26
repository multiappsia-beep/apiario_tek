export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt?: string;
}

export interface Apiary {
  id: string;
  name: string;
  location?: string;
  latitude?: number;
  longitude?: number;
  userId: string;
  hives?: Hive[];
  createdAt: string;
}

export interface Hive {
  id: string;
  name: string;
  position?: string;
  active: boolean;
  apiaryId: string;
  apiary?: { id: string; name: string };
  devices?: Device[];
  readings?: TelemetryReading[];
  interventions?: Intervention[];
  createdAt: string;
}

export interface Device {
  id: string;
  deviceId: string;
  model?: string;
  firmwareVersion?: string;
  hiveId?: string;
  hive?: { id: string; name: string; apiary?: { id: string; name: string } };
  readings?: TelemetryReading[];
  createdAt: string;
}

export interface TelemetryReading {
  id: string;
  deviceId: string;
  hiveId?: string;
  timestamp: string;
  tempExtC: number;
  humidityPct: number;
  pressureHpa: number;
  tempNest1C: number;
  tempNest2C: number;
  weightG?: number;
  batteryMv?: number;
  statusFlags: string;
  device?: { deviceId: string };
  createdAt: string;
}

export interface AlertRule {
  id: string;
  name: string;
  metric: string;
  operator: string;
  threshold: number;
  active: boolean;
  hiveId?: string;
  createdAt: string;
}

export interface Alert {
  id: string;
  alertRuleId: string;
  hiveId?: string;
  message: string;
  value: number;
  acknowledged: boolean;
  acknowledgedAt?: string;
  alertRule?: { name: string; metric: string };
  hive?: { id: string; name: string };
  createdAt: string;
}

export interface Intervention {
  id: string;
  hiveId: string;
  type: 'inspection' | 'feeding' | 'treatment' | 'harvest';
  notes?: string;
  date: string;
  hive?: { id: string; name: string };
  createdAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ImportResult {
  imported: number;
  duplicated: number;
  errors: string[];
}
