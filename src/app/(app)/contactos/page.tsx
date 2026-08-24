import { Users } from "lucide-react";

export default function ContactosPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Contactos</h1>
      <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border py-16 text-center">
        <Users className="h-10 w-10 text-muted-foreground" />
        <p className="text-muted-foreground">
          El mini CRM de contactos e interesados se construye en la Fase 3.
        </p>
      </div>
    </div>
  );
}
