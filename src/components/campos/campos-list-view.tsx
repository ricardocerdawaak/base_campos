"use client";

import { useEffect, useState } from "react";
import { LayoutGrid, List } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { CampoCard } from "@/components/campos/campo-card";
import { CamposTable, type CampoTableRow } from "@/components/campos/campos-table";

type Vista = "grid" | "tabla";

const STORAGE_KEY = "campos-vista";

export interface CampoListItem extends CampoTableRow {
  fotoUrl: string | null;
}

export function CamposListView({ campos }: { campos: CampoListItem[] }) {
  const [vista, setVista] = useState<Vista>("grid");

  useEffect(() => {
    const guardada = window.localStorage.getItem(STORAGE_KEY);
    if (guardada === "grid" || guardada === "tabla") {
      setVista(guardada);
    }
  }, []);

  function handleChange(value: string) {
    if (value !== "grid" && value !== "tabla") return;
    setVista(value);
    window.localStorage.setItem(STORAGE_KEY, value);
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <ToggleGroup
          type="single"
          value={vista}
          onValueChange={handleChange}
          className="rounded-md border border-border p-1"
        >
          <ToggleGroupItem value="grid" aria-label="Vista de grilla" size="sm">
            <LayoutGrid className="h-4 w-4" />
          </ToggleGroupItem>
          <ToggleGroupItem value="tabla" aria-label="Vista de tabla" size="sm">
            <List className="h-4 w-4" />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      {vista === "grid" ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {campos.map((campo) => (
            <CampoCard
              key={campo.id}
              id={campo.id}
              nombre={campo.nombre}
              comuna={campo.comuna}
              superficie_hectareas={campo.superficie_hectareas}
              precio_clp={campo.precio_clp}
              estado={campo.estado}
              fotoUrl={campo.fotoUrl}
            />
          ))}
        </div>
      ) : (
        <CamposTable campos={campos} />
      )}
    </div>
  );
}
