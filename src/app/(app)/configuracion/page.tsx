import { createClient } from "@/lib/supabase/server";
import { PerfilForm } from "@/components/configuracion/perfil-form";

export default async function ConfiguracionPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: perfil } = await supabase
    .from("perfiles")
    .select("*")
    .eq("id", user!.id)
    .single();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Configuración</h1>
        <p className="text-sm text-muted-foreground">
          Datos de contacto que se muestran en las fichas de venta.
        </p>
      </div>
      {perfil && <PerfilForm perfil={perfil} />}
    </div>
  );
}
