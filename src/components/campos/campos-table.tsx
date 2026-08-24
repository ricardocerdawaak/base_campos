"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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

export interface CampoTableRow {
  id: string;
  nombre: string;
  estado: EstadoCampo;
  comuna: string | null;
  superficie_hectareas: number | null;
  precio_clp: number | null;
  corredorNombre: string | null;
}

export function CamposTable({ campos }: { campos: CampoTableRow[] }) {
  const router = useRouter();

  return (
    <div className="overflow-x-auto rounded-md border border-border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead>Comuna</TableHead>
            <TableHead>Superficie</TableHead>
            <TableHead>Precio</TableHead>
            <TableHead>Corredor</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {campos.map((campo) => {
            const badge = ESTADO_BADGE[campo.estado];
            return (
              <TableRow
                key={campo.id}
                className="cursor-pointer"
                onClick={() => router.push(`/campos/${campo.id}`)}
              >
                <TableCell className="font-medium">
                  <Link
                    href={`/campos/${campo.id}`}
                    className="hover:underline"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {campo.nombre}
                  </Link>
                </TableCell>
                <TableCell>
                  <Badge className={cn(badge.className)}>{badge.label}</Badge>
                </TableCell>
                <TableCell>{campo.comuna ?? "-"}</TableCell>
                <TableCell>
                  {formatHectareas(campo.superficie_hectareas)}
                </TableCell>
                <TableCell>{formatCLP(campo.precio_clp)}</TableCell>
                <TableCell>{campo.corredorNombre ?? "-"}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
