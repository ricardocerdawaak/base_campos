"use client";

import { useFieldArray, useFormContext, type Control } from "react-hook-form";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import type { CampoFormValues } from "@/lib/validations/campo";

interface CampoCaracteristicasEditorProps {
  control: Control<CampoFormValues>;
}

export function CampoCaracteristicasEditor({
  control,
}: CampoCaracteristicasEditorProps) {
  const { register } = useFormContext<CampoFormValues>();
  const { fields, append, remove, move } = useFieldArray({
    control,
    name: "caracteristicas",
  });

  return (
    <div className="space-y-3">
      {fields.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Agrega los puntos destacados de este campo: especies, riego,
          construcciones, actividades posibles, etc.
        </p>
      )}

      {fields.map((field, index) => (
        <div
          key={field.id}
          className="space-y-2 rounded-md border border-border p-3"
        >
          <div className="flex items-start gap-2">
            <div className="flex-1 space-y-2">
              <div className="space-y-1">
                <Label htmlFor={`caracteristicas.${index}.titulo`}>
                  Título
                </Label>
                <Input
                  id={`caracteristicas.${index}.titulo`}
                  placeholder="Ej: Viñedo de 5 ha"
                  {...register(`caracteristicas.${index}.titulo`)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor={`caracteristicas.${index}.descripcion`}>
                  Descripción breve
                </Label>
                <Textarea
                  id={`caracteristicas.${index}.descripcion`}
                  rows={2}
                  placeholder="Ej: Cabernet Sauvignon en plena producción"
                  {...register(`caracteristicas.${index}.descripcion`)}
                />
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => move(index, index - 1)}
                disabled={index === 0}
              >
                <ArrowUp className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => move(index, index + 1)}
                disabled={index === fields.length - 1}
              >
                <ArrowDown className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => remove(index)}
                className="text-destructive hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      ))}

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => append({ titulo: "", descripcion: "" })}
      >
        <Plus className="mr-2 h-4 w-4" />
        Agregar característica
      </Button>
    </div>
  );
}
