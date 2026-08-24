import { createClient } from "@/lib/supabase/server";
import { CampoForm } from "@/components/campos/campo-form";

export default async function NuevoCampoPage() {
  const supabase = await createClient();
  const { data: corredores } = await supabase
    .from("perfiles")
    .select("id, nombre")
    .order("nombre");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Nuevo campo</h1>
        <p className="text-sm text-muted-foreground">
          Completa los datos para agregarlo a tu cartera.
        </p>
      </div>
      <CampoForm corredores={corredores ?? []} />
    </div>
  );
}
