import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CampoDetalle } from "@/components/campos/campo-detalle";

export default async function CampoDetallePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: campo, error } = await supabase
    .from("campos")
    .select(
      "*, campo_fotos(id, url, orden), campo_caracteristicas(id, titulo, descripcion, orden)",
    )
    .eq("id", id)
    .single();

  if (error || !campo) {
    notFound();
  }

  const fotos = [...(campo.campo_fotos ?? [])].sort(
    (a, b) => a.orden - b.orden,
  );
  const caracteristicas = [...(campo.campo_caracteristicas ?? [])].sort(
    (a, b) => a.orden - b.orden,
  );

  return (
    <CampoDetalle campo={campo} fotos={fotos} caracteristicas={caracteristicas} />
  );
}
