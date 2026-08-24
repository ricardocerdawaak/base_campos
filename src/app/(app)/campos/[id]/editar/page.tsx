import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CampoForm } from "@/components/campos/campo-form";

export default async function EditarCampoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: campo, error }, { data: corredores }] = await Promise.all([
    supabase
      .from("campos")
      .select(
        "*, campo_fotos(id, url, orden), campo_caracteristicas(id, titulo, descripcion, orden)",
      )
      .eq("id", id)
      .single(),
    supabase.from("perfiles").select("id, nombre").order("nombre"),
  ]);

  if (error || !campo) {
    notFound();
  }

  const fotos = [...(campo.campo_fotos ?? [])]
    .sort((a, b) => a.orden - b.orden)
    .map((f) => ({ id: f.id, url: f.url, orden: f.orden }));

  const caracteristicas = [...(campo.campo_caracteristicas ?? [])]
    .sort((a, b) => a.orden - b.orden)
    .map((c) => ({
      id: c.id,
      titulo: c.titulo,
      descripcion: c.descripcion ?? "",
    }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Editar campo</h1>
        <p className="text-sm text-muted-foreground">{campo.nombre}</p>
      </div>
      <CampoForm
        campoId={campo.id}
        fotosIniciales={fotos}
        corredores={corredores ?? []}
        defaultValues={{
          nombre: campo.nombre,
          comuna: campo.comuna ?? "",
          ubicacion: campo.ubicacion ?? "",
          superficie_hectareas: campo.superficie_hectareas,
          precio_clp: campo.precio_clp,
          descripcion: campo.descripcion ?? "",
          estado: campo.estado,
          corredor_id: campo.corredor_id,
          caracteristicas,
        }}
      />
    </div>
  );
}
