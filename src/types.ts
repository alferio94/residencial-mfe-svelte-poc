export interface Anuncio {
  id: string;
  titulo: string;
  contenido: string;
  tipo: 'info' | 'urgente' | 'mantenimiento';
  fechaPublicacion: string;
  activo: boolean;
  creadoPor: {
    id: string;
    nombre: string;
    email: string;
  };
}

export interface AnunciosPaginados {
  data: Anuncio[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export type RolUsuario = 'habitante' | 'vigilante' | 'comite';

export interface JwtPayload {
  sub: string;
  email: string;
  rol: RolUsuario;
  casaId: string | null;
}
