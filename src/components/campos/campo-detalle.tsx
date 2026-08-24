"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapPin, Pencil, Ruler, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cn, formatCLP, formatHectareas } from "@/lib/utils";
import { deleteCampo } from "@/app/(app)/campos/actions";
import type { EstadoCampo } from "@/lib/types/database.types";
import { toast } from "sonner";

const ESTADO_BADGE: Record<
  EstadoCampo,
  { label: string; className: string }
> = {
  disponible: {
    label: "Disponible",
    className: "bg-accent text-accent-foreground",
  },
  reservado: { label: "Reservado", className: "bg-amber-100 text-amber-900" },
  vendido: { label: "Vendido", className: "bg-muted text-muted-foreground" },
};

interface CampoDetalleProps {
  campo: {
    id: string;
    nombre: string;
    comuna: string | null;
    ubicacion: string | null;
    superficie_hectareas: number | null;
    precio_clp: number | null;
    descripcion: string | null;
    estado: EstadoCampo;
  };
  fotos: { id: string; url: string }[];
  caracteristicas: { id: string; titulo: string; descripcion: string | null }[];
}

export function CampoDetalle({
  campo,
  fotos,
  caracteristicas,
}: CampoDetalleProps) {
  const [fotoActiva, setFotoActiva] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();
  const badge = ESTADO_BADGE[campo.estado];

  async function handleDelete() {
    setIsDeleting(true);
    try {
      await deleteCampo(campo.id);
    } catch (error) {
      if (
        !(
          typeof error === "object" &&
          error !== null &&
          "digest" in error &&
          String((error as { digest?: unknown }).digest).startsWith(
            "NEXT_REDIRECT",
          )
        )
      ) {
        toast.error("No se pudo eliminar el campo");
        setIsDeleting(false);
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-muted">
          {fotos.length > 0 ? (
            <Image
              src={fotos[fotoActiva].url}
              alt={campo.nombre}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 700px"
              priority
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              Sin fotos
            </div>
          )}
          <Badge className={cn("absolute right-3 top-3", badge.className)}>
            {badge.label}
          </Badge>
        </div>
        {fotos.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {fotos.map((foto, index) => (
              <button
                key={foto.id}
                onClick={() => setFotoActiva(index)}
                className={cn(
                  "relative h-16 w-16 shrink-0 overflow-hidden rounded-md border-2",
                  index === fotoActiva ? "border-primary" : "border-transparent",
                )}
              >
                <Image src={foto.url} alt="" fill className="object-cover" sizes="64px" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{campo.nombre}</h1>
          {campo.comuna && (
            <p className="flex items-center gap-1 text-muted-foreground">
              <MapPin className="h-4 w-4" />
              {campo.comuna}
              {campo.ubicacion ? ` · ${campo.ubicacion}` : ""}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href={`/campos/${campo.id}/editar`}>
              <Pencil className="mr-2 h-4 w-4" />
              Editar
            </Link>
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="sm" className="text-destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                Eliminar
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>¿Eliminar este campo?</AlertDialogTitle>
                <AlertDialogDescription>
                  Se eliminarán también sus fotos y características. Esta
                  acción no se puede deshacer.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction disabled={isDeleting} onClick={handleDelete}>
                  Eliminar
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <Ruler className="h-6 w-6 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Superficie</p>
              <p className="text-lg font-semibold">
                {formatHectareas(campo.superficie_hectareas)}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Precio</p>
            <p className="text-lg font-semibold text-primary">
              {formatCLP(campo.precio_clp)}
            </p>
          </CardContent>
        </Card>
      </div>

      {campo.descripcion && (
        <Card>
          <CardContent className="p-4">
            <h2 className="mb-2 font-semibold">Descripción</h2>
            <p className="whitespace-pre-line text-sm text-muted-foreground">
              {campo.descripcion}
            </p>
          </CardContent>
        </Card>
      )}

      {caracteristicas.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <h2 className="mb-3 font-semibold">Características destacadas</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {caracteristicas.map((c) => (
                <div
                  key={c.id}
                  className="rounded-md border border-border p-3"
                >
                  <p className="font-medium">{c.titulo}</p>
                  {c.descripcion && (
                    <p className="text-sm text-muted-foreground">
                      {c.descripcion}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
