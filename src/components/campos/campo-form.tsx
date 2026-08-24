"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { campoSchema, type CampoFormValues } from "@/lib/validations/campo";
import { saveCampo } from "@/app/(app)/campos/actions";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CampoFotosUploader, type FotoItem } from "./campo-fotos-uploader";
import { CampoCaracteristicasEditor } from "./campo-caracteristicas-editor";
import { ESTADOS_CAMPO } from "@/lib/validations/campo";

function isRedirectError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof (error as { digest?: unknown }).digest === "string" &&
    (error as { digest: string }).digest.startsWith("NEXT_REDIRECT")
  );
}

const ESTADO_LABELS: Record<(typeof ESTADOS_CAMPO)[number], string> = {
  disponible: "Disponible",
  reservado: "Reservado",
  vendido: "Vendido",
};

interface CampoFormProps {
  campoId?: string;
  defaultValues?: Partial<CampoFormValues>;
  fotosIniciales?: FotoItem[];
  corredores?: { id: string; nombre: string }[];
}

export function CampoForm({
  campoId,
  defaultValues,
  fotosIniciales = [],
  corredores = [],
}: CampoFormProps) {
  const [fotos, setFotos] = useState<FotoItem[]>(fotosIniciales);
  const [isPending, startTransition] = useTransition();

  const form = useForm<CampoFormValues>({
    resolver: zodResolver(campoSchema),
    defaultValues: {
      nombre: "",
      comuna: "",
      ubicacion: "",
      superficie_hectareas: null,
      precio_clp: null,
      descripcion: "",
      estado: "disponible",
      corredor_id: null,
      caracteristicas: [],
      ...defaultValues,
    },
  });

  function onSubmit(values: CampoFormValues) {
    startTransition(async () => {
      try {
        await saveCampo({ id: campoId, values, fotos });
      } catch (error) {
        if (isRedirectError(error)) {
          throw error;
        }
        toast.error(
          error instanceof Error ? error.message : "No se pudo guardar el campo",
        );
      }
    });
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-6 pb-24 md:pb-6"
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Fotos</CardTitle>
          </CardHeader>
          <CardContent>
            <CampoFotosUploader value={fotos} onChange={setFotos} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Datos generales</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="nombre"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre del campo</FormLabel>
                  <FormControl>
                    <Input placeholder="Fundo Los Robles" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="comuna"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Comuna</FormLabel>
                    <FormControl>
                      <Input placeholder="Pirque" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="estado"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Estado</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {ESTADOS_CAMPO.map((estado) => (
                          <SelectItem key={estado} value={estado}>
                            {ESTADO_LABELS[estado]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="corredor_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Corredor asignado</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value ?? undefined}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona un corredor" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {corredores.map((corredor) => (
                          <SelectItem key={corredor.id} value={corredor.id}>
                            {corredor.nombre}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="ubicacion"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ubicación / referencia</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Camino Los Nogales km 12, Pirque"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="superficie_hectareas"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Superficie (hectáreas)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        inputMode="decimal"
                        placeholder="12.5"
                        {...field}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="precio_clp"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Precio (CLP)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="1"
                        inputMode="numeric"
                        placeholder="350000000"
                        {...field}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="descripcion"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descripción</FormLabel>
                  <FormControl>
                    <Textarea rows={5} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              Características destacadas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CampoCaracteristicasEditor control={form.control} />
          </CardContent>
        </Card>

        <div className="fixed inset-x-0 bottom-16 z-30 border-t border-border bg-background p-3 md:static md:border-0 md:bg-transparent md:p-0">
          <Button type="submit" className="w-full md:w-auto" disabled={isPending}>
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Guardar campo
          </Button>
        </div>
      </form>
    </Form>
  );
}
