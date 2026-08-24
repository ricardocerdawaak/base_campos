"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { campoSchema, type CampoFormValues } from "@/lib/validations/campo";

interface FotoInput {
  url: string;
  orden: number;
}

export async function saveCampo(input: {
  id?: string;
  values: CampoFormValues;
  fotos: FotoInput[];
}) {
  const parsed = campoSchema.parse(input.values);
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const campoPayload = {
    nombre: parsed.nombre,
    comuna: parsed.comuna || null,
    ubicacion: parsed.ubicacion || null,
    superficie_hectareas: parsed.superficie_hectareas ?? null,
    precio_clp: parsed.precio_clp ?? null,
    descripcion: parsed.descripcion || null,
    estado: parsed.estado,
    corredor_id: parsed.corredor_id ?? user?.id ?? null,
  };

  let campoId = input.id;

  if (campoId) {
    const { error } = await supabase
      .from("campos")
      .update(campoPayload)
      .eq("id", campoId);
    if (error) throw new Error(error.message);
  } else {
    const { data, error } = await supabase
      .from("campos")
      .insert({ ...campoPayload, creado_por: user?.id ?? null })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    campoId = data.id;
  }

  const { error: deleteCaracteristicasError } = await supabase
    .from("campo_caracteristicas")
    .delete()
    .eq("campo_id", campoId);
  if (deleteCaracteristicasError) {
    throw new Error(deleteCaracteristicasError.message);
  }

  if (parsed.caracteristicas.length > 0) {
    const { error } = await supabase.from("campo_caracteristicas").insert(
      parsed.caracteristicas.map((c, i) => ({
        campo_id: campoId,
        titulo: c.titulo,
        descripcion: c.descripcion || null,
        orden: i,
      })),
    );
    if (error) throw new Error(error.message);
  }

  const { error: deleteFotosError } = await supabase
    .from("campo_fotos")
    .delete()
    .eq("campo_id", campoId);
  if (deleteFotosError) throw new Error(deleteFotosError.message);

  if (input.fotos.length > 0) {
    const { error } = await supabase.from("campo_fotos").insert(
      input.fotos.map((f, i) => ({
        campo_id: campoId,
        url: f.url,
        orden: i,
      })),
    );
    if (error) throw new Error(error.message);
  }

  revalidatePath("/campos");
  revalidatePath(`/campos/${campoId}`);
  redirect(`/campos/${campoId}`);
}

export async function deleteCampo(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("campos").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/campos");
  redirect("/campos");
}
