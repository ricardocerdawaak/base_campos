export type EstadoCampo = "disponible" | "reservado" | "vendido";

export type EstadoEmbudo =
  | "nuevo"
  | "contactado"
  | "visita_agendada"
  | "oferta"
  | "cerrado_ganado"
  | "cerrado_perdido";

export interface Database {
  public: {
    Tables: {
      perfiles: {
        Row: {
          id: string;
          nombre: string;
          telefono: string | null;
          email: string | null;
          logo_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          nombre: string;
          telefono?: string | null;
          email?: string | null;
          logo_url?: string | null;
        };
        Update: {
          nombre?: string;
          telefono?: string | null;
          email?: string | null;
          logo_url?: string | null;
        };
        Relationships: [];
      };
      campos: {
        Row: {
          id: string;
          nombre: string;
          comuna: string | null;
          ubicacion: string | null;
          superficie_hectareas: number | null;
          precio_clp: number | null;
          descripcion: string | null;
          estado: EstadoCampo;
          creado_por: string | null;
          corredor_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          nombre: string;
          comuna?: string | null;
          ubicacion?: string | null;
          superficie_hectareas?: number | null;
          precio_clp?: number | null;
          descripcion?: string | null;
          estado?: EstadoCampo;
          creado_por?: string | null;
          corredor_id?: string | null;
        };
        Update: {
          nombre?: string;
          comuna?: string | null;
          ubicacion?: string | null;
          superficie_hectareas?: number | null;
          precio_clp?: number | null;
          descripcion?: string | null;
          estado?: EstadoCampo;
          corredor_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "campos_corredor_id_fkey";
            columns: ["corredor_id"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
        ];
      };
      campo_caracteristicas: {
        Row: {
          id: string;
          campo_id: string;
          titulo: string;
          descripcion: string | null;
          orden: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          campo_id: string;
          titulo: string;
          descripcion?: string | null;
          orden?: number;
        };
        Update: {
          titulo?: string;
          descripcion?: string | null;
          orden?: number;
        };
        Relationships: [
          {
            foreignKeyName: "campo_caracteristicas_campo_id_fkey";
            columns: ["campo_id"];
            isOneToOne: false;
            referencedRelation: "campos";
            referencedColumns: ["id"];
          },
        ];
      };
      campo_fotos: {
        Row: {
          id: string;
          campo_id: string;
          url: string;
          orden: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          campo_id: string;
          url: string;
          orden?: number;
        };
        Update: {
          url?: string;
          orden?: number;
        };
        Relationships: [
          {
            foreignKeyName: "campo_fotos_campo_id_fkey";
            columns: ["campo_id"];
            isOneToOne: false;
            referencedRelation: "campos";
            referencedColumns: ["id"];
          },
        ];
      };
      contactos: {
        Row: {
          id: string;
          nombre: string;
          telefono: string | null;
          email: string | null;
          campo_id: string | null;
          estado_embudo: EstadoEmbudo;
          notas: string | null;
          proximo_seguimiento: string | null;
          creado_por: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          nombre: string;
          telefono?: string | null;
          email?: string | null;
          campo_id?: string | null;
          estado_embudo?: EstadoEmbudo;
          notas?: string | null;
          proximo_seguimiento?: string | null;
          creado_por?: string | null;
        };
        Update: {
          nombre?: string;
          telefono?: string | null;
          email?: string | null;
          campo_id?: string | null;
          estado_embudo?: EstadoEmbudo;
          notas?: string | null;
          proximo_seguimiento?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "contactos_campo_id_fkey";
            columns: ["campo_id"];
            isOneToOne: false;
            referencedRelation: "campos";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      estado_campo: EstadoCampo;
      estado_embudo: EstadoEmbudo;
    };
    CompositeTypes: Record<string, never>;
  };
}

export type Campo = Database["public"]["Tables"]["campos"]["Row"];
export type CampoCaracteristica =
  Database["public"]["Tables"]["campo_caracteristicas"]["Row"];
export type CampoFoto = Database["public"]["Tables"]["campo_fotos"]["Row"];
export type Contacto = Database["public"]["Tables"]["contactos"]["Row"];
export type Perfil = Database["public"]["Tables"]["perfiles"]["Row"];

export type CampoConFotos = Campo & {
  campo_fotos: CampoFoto[];
  campo_caracteristicas: CampoCaracteristica[];
};
