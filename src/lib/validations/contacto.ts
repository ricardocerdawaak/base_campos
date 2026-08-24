import { z } from "zod";

export const ESTADOS_EMBUDO = [
  "nuevo",
  "contactado",
  "visita_agendada",
  "oferta",
  "cerrado_ganado",
  "cerrado_perdido",
] as const;

export const ESTADOS_EMBUDO_LABELS: Record<
  (typeof ESTADOS_EMBUDO)[number],
  string
> = {
  nuevo: "Nuevo",
  contactado: "Contactado",
  visita_agendada: "Visita agendada",
  oferta: "Oferta",
  cerrado_ganado: "Cerrado (ganado)",
  cerrado_perdido: "Cerrado (perdido)",
};

export const contactoSchema = z.object({
  nombre: z.string().min(1, "El nombre es obligatorio").max(120),
  telefono: z.string().max(40).optional().or(z.literal("")),
  email: z
    .string()
    .email("Email inválido")
    .max(160)
    .optional()
    .or(z.literal("")),
  campo_id: z.string().uuid().optional().nullable(),
  estado_embudo: z.enum(ESTADOS_EMBUDO),
  notas: z.string().max(2000).optional().or(z.literal("")),
  proximo_seguimiento: z.string().optional().or(z.literal("")),
});

export type ContactoFormValues = z.infer<typeof contactoSchema>;
