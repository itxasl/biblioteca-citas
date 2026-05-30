export const prerender = false;

import type { APIRoute } from 'astro';
import * as fs   from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const uploadsDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '..', '..', '..', 'public', 'uploads'
);

const MAX_MB   = 5;
const ALLOWED  = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
const BASE_URL = '/biblioteca-citas/uploads/';

export const POST: APIRoute = async ({ request }) => {
  try {
    const form = await request.formData();
    const file = form.get('imagen') as File | null;

    if (!file || typeof file === 'string') {
      return new Response(JSON.stringify({ error: 'No se recibió ningún archivo' }), { status: 400 });
    }
    if (!ALLOWED.includes(file.type)) {
      return new Response(JSON.stringify({ error: 'Formato no permitido. Usa JPG, PNG, WebP o GIF.' }), { status: 400 });
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      return new Response(JSON.stringify({ error: `El archivo supera ${MAX_MB} MB` }), { status: 400 });
    }

    const ext      = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
    const nombre   = `${Date.now()}-${Math.random().toString(36).slice(2,7)}.${ext}`;
    const ruta     = path.join(uploadsDir, nombre);

    fs.mkdirSync(uploadsDir, { recursive: true });
    fs.writeFileSync(ruta, Buffer.from(await file.arrayBuffer()));

    return new Response(JSON.stringify({ ok: true, url: BASE_URL + nombre }), { status: 200 });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e.message }), { status: 500 });
  }
};
