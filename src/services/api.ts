import type { AnunciosPaginados, JwtPayload } from '../types';

const API_BASE = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL)
  || 'http://localhost:3000/api';
const TOKEN_KEY = 'residencial_token';

function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

function authHeaders(): Record<string, string> {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function decodeJwtPayload(): JwtPayload | null {
  const token = getToken();
  if (!token) return null;
  try {
    const base64 = token.split('.')[1];
    const json = atob(base64.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(json) as JwtPayload;
  } catch {
    return null;
  }
}

export async function fetchAnuncios(page = 1, limit = 20): Promise<AnunciosPaginados> {
  const url = `${API_BASE}/anuncios?page=${page}&limit=${limit}&activo=true`;
  const res = await fetch(url, { headers: authHeaders() });
  if (!res.ok) throw new Error(`GET /anuncios failed: ${res.status}`);
  return res.json();
}

export async function createAnuncio(data: {
  titulo: string;
  contenido: string;
  tipo: 'info' | 'urgente' | 'mantenimiento';
}): Promise<void> {
  const res = await fetch(`${API_BASE}/anuncios`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(`POST /anuncios failed: ${res.status}`);
}

export async function deleteAnuncio(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/anuncios/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error(`DELETE /anuncios/${id} failed: ${res.status}`);
}
