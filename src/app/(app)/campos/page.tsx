import Link from "next/link";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { CamposListView } from "@/components/campos/campos-list-view";

export default async function CamposPage() {
  const supabase = await createClient();

  const { data: campos, error } = await supabase
    .from("campos")
    .select(
      "id, nombre, comuna, superficie_hectareas, precio_clp, estado, campo_fotos(url, orden), corredor:perfiles(nombre)",
    )
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  const items = (campos ?? []).map((campo) => {
    const fotos = [...(campo.campo_fotos ?? [])].sort(
      (a, b) => a.orden - b.orden,
    );
    return {
      id: campo.id,
      nombre: campo.nombre,
      comuna: campo.comuna,
      superficie_hectareas: campo.superficie_hectareas,
      precio_clp: campo.precio_clp,
      estado: campo.estado,
      fotoUrl: fotos[0]?.url ?? null,
      corredorNombre: campo.corredor?.nombre ?? null,
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Campos</h1>
          <p className="text-sm text-muted-foreground">
            {items.length} campo{items.length === 1 ? "" : "s"} en tu cartera
          </p>
        </div>
        <Button asChild>
          <Link href="/campos/nuevo">
            <Plus className="mr-2 h-4 w-4" />
            Nuevo campo
          </Link>
        </Button>
      </div>

      {items.length > 0 ? (
        <CamposListView campos={items} />
      ) : (
        <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border py-16 text-center">
          <p className="text-muted-foreground">
            Todavía no tienes campos cargados.
          </p>
          <Button asChild>
            <Link href="/campos/nuevo">
              <Plus className="mr-2 h-4 w-4" />
              Crear el primer campo
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}
