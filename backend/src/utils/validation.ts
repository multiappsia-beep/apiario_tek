import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  email: z.string().trim().toLowerCase().email('Email inválido'),
  password: z.string().min(6, 'Password deve ter pelo menos 6 caracteres'),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Email inválido'),
  password: z.string().min(1, 'Password obrigatória'),
});

export const apiarySchema = z.object({
  name: z.string().min(1, 'Nome obrigatório'),
  location: z.string().optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
});

export const hiveSchema = z.object({
  name: z.string().min(1, 'Nome obrigatório'),
  position: z.string().optional(),
  active: z.boolean().optional(),
  apiaryId: z.string().min(1, 'Apiário obrigatório'),
});

export const deviceSchema = z.object({
  deviceId: z.string().min(1, 'Device ID obrigatório'),
  model: z.string().optional(),
  firmwareVersion: z.string().optional(),
  hiveId: z.string().optional().nullable(),
});

export const alertRuleSchema = z.object({
  name: z.string().min(1, 'Nome obrigatório'),
  metric: z.enum(['temp_ext_c', 'humidity_pct', 'pressure_hpa', 'temp_nest1_c', 'temp_nest2_c', 'weight_g', 'battery_mv']),
  operator: z.enum(['gt', 'lt', 'gte', 'lte', 'eq']),
  threshold: z.number(),
  active: z.boolean().optional(),
  hiveId: z.string().optional().nullable(),
});

export const interventionSchema = z.object({
  hiveId: z.string().min(1, 'Colmeia obrigatória'),
  type: z.enum(['inspection', 'feeding', 'treatment', 'harvest']),
  notes: z.string().optional(),
  date: z.string().datetime().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ApiaryInput = z.infer<typeof apiarySchema>;
export type HiveInput = z.infer<typeof hiveSchema>;
export type DeviceInput = z.infer<typeof deviceSchema>;
export type AlertRuleInput = z.infer<typeof alertRuleSchema>;
export type InterventionInput = z.infer<typeof interventionSchema>;
