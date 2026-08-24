"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function updatePerfil(formData: FormData) {
  const nombre = String(formData.get("nombre") ?? "").trim();
  const telefono = String(formData.get("telefono") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("No autenticado");

  const { error } = await supabase
    .from("perfiles")
    .update({
      nombre,
      telefono: telefono || null,
      email: email || null,
    })
    .eq("id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath("/configuracion");
  return { success: true };
}
