import Link from "next/link";
import Image from "next/image";
import { MapPin, Ruler } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn, formatCLP, formatHectareas } from "@/lib/utils";
import type { EstadoCampo } from "@/lib/types/database.types";

const ESTADO_BADGE: Record<
  EstadoCampo,
  { label: string; className: string }
> = {
  disponible: {
    label: "Disponible",
    className: "bg-accent text-accent-foreground",
  },
  reservado: {
    label: "Reservado",
    className: "bg-amber-100 text-amber-900",
  },
  vendido: {
    label: "Vendido",
    className: "bg-muted text-muted-foreground",
  },
};

interface CampoCardProps {
  id: string;
  nombre: string;
  comuna: string | null;
  superficie_hectareas: number | null;
  precio_clp: number | null;
  estado: EstadoCampo;
  fotoUrl: string | null;
}

export function CampoCard({
  id,
  nombre,
  comuna,
  superficie_hectareas,
  precio_clp,
  estado,
  fotoUrl,
}: CampoCardProps) {
  const badge = ESTADO_BADGE[estado];

  return (
    <Link href={`/campos/${id}`}>
      <Card className="overflow-hidden transition-shadow hover:shadow-md">
        <div className="relative aspect-[4/3] w-full bg-muted">
          {fotoUrl ? (
            <Image
              src={fotoUrl}
              alt={nombre}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 50vw, 300px"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              Sin foto
            </div>
          )}
          <Badge className={cn("absolute right-2 top-2", badge.className)}>
            {badge.label}
          </Badge>
        </div>
        <CardContent className="space-y-1.5 p-3">
          <h3 className="line-clamp-1 font-semibold">{nombre}</h3>
          {comuna && (
            <p className="flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" />
              {comuna}
            </p>
          )}
          <p className="flex items-center gap-1 text-sm text-muted-foreground">
            <Ruler className="h-3.5 w-3.5" />
            {formatHectareas(superficie_hectareas)}
          </p>
          <p className="pt-1 font-semibold text-primary">
            {formatCLP(precio_clp)}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}
