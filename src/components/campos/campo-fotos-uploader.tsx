"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Loader2, Trash2, Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export interface FotoItem {
  id?: string;
  url: string;
  orden: number;
}

interface CampoFotosUploaderProps {
  value: FotoItem[];
  onChange: (fotos: FotoItem[]) => void;
}

export function CampoFotosUploader({
  value,
  onChange,
}: CampoFotosUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const supabase = createClient();

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setIsUploading(true);

    try {
      const nuevas: FotoItem[] = [];

      for (const file of Array.from(files)) {
        const ext = file.name.split(".").pop();
        const path = `${crypto.randomUUID()}.${ext}`;

        const { error } = await supabase.storage
          .from("campos-fotos")
          .upload(path, file, { cacheControl: "3600", upsert: false });

        if (error) {
          toast.error(`No se pudo subir ${file.name}: ${error.message}`);
          continue;
        }

        const {
          data: { publicUrl },
        } = supabase.storage.from("campos-fotos").getPublicUrl(path);

        nuevas.push({ url: publicUrl, orden: 0 });
      }

      const combinadas = [...value, ...nuevas].map((f, i) => ({
        ...f,
        orden: i,
      }));
      onChange(combinadas);
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function moverFoto(index: number, direccion: -1 | 1) {
    const nuevoIndex = index + direccion;
    if (nuevoIndex < 0 || nuevoIndex >= value.length) return;
    const copia = [...value];
    [copia[index], copia[nuevoIndex]] = [copia[nuevoIndex], copia[index]];
    onChange(copia.map((f, i) => ({ ...f, orden: i })));
  }

  function eliminarFoto(index: number) {
    const copia = value.filter((_, i) => i !== index);
    onChange(copia.map((f, i) => ({ ...f, orden: i })));
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {value.map((foto, index) => (
          <div
            key={foto.url}
            className={cn(
              "group relative aspect-square overflow-hidden rounded-md border border-border bg-muted",
              index === 0 && "ring-2 ring-primary",
            )}
          >
            <Image
              src={foto.url}
              alt=""
              fill
              className="object-cover"
              sizes="200px"
            />
            {index === 0 && (
              <span className="absolute left-1 top-1 rounded bg-primary px-1.5 py-0.5 text-[10px] font-medium text-primary-foreground">
                Portada
              </span>
            )}
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-black/60 p-1 opacity-0 transition-opacity group-hover:opacity-100">
              <button
                type="button"
                onClick={() => moverFoto(index, -1)}
                disabled={index === 0}
                className="rounded p-1 text-white disabled:opacity-30"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => eliminarFoto(index)}
                className="rounded p-1 text-white hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => moverFoto(index, 1)}
                disabled={index === value.length - 1}
                className="rounded p-1 text-white disabled:opacity-30"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={isUploading}
          className="flex aspect-square flex-col items-center justify-center gap-1 rounded-md border border-dashed border-border text-muted-foreground hover:bg-secondary"
        >
          {isUploading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <Upload className="h-5 w-5" />
          )}
          <span className="text-xs">Agregar fotos</span>
        </button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      <p className="text-xs text-muted-foreground">
        La primera foto se usa como portada del campo y en la ficha PDF.
      </p>
    </div>
  );
}
