import { z } from "zod";

export const ESTADOS_CAMPO = ["disponible", "reservado", "vendido"] as const;

export const caracteristicaSchema = z.object({
  id: z.string().optional(),
  titulo: z.string().min(1, "El título es obligatorio").max(80),
  descripcion: z.string().max(280).optional().or(z.literal("")),
});

export const campoSchema = z.object({
  nombre: z.string().min(1, "El nombre es obligatorio").max(120),
  comuna: z.string().max(120).optional().or(z.literal("")),
  ubicacion: z.string().max(200).optional().or(z.literal("")),
  superficie_hectareas: z.coerce
    .number({ invalid_type_error: "Ingresa un número válido" })
    .positive("Debe ser mayor a 0")
    .optional()
    .nullable(),
  precio_clp: z.coerce
    .number({ invalid_type_error: "Ingresa un número válido" })
    .nonnegative("No puede ser negativo")
    .optional()
    .nullable(),
  descripcion: z.string().max(4000).optional().or(z.literal("")),
  estado: z.enum(ESTADOS_CAMPO),
  corredor_id: z.string().uuid().optional().nullable(),
  caracteristicas: z.array(caracteristicaSchema).default([]),
});

export type CampoFormValues = z.infer<typeof campoSchema>;
export type CaracteristicaFormValues = z.infer<typeof caracteristicaSchema>;
