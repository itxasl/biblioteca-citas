export const prerender = false;

import type { APIRoute } from 'astro';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { buildFrontmatter } from '../../utils';

const citasDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '..', '..', '..', 'src', 'content', 'citas'
);

function slugify(s: string) {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
}

function nombreArchivo(autor: string, titulo: string) {
  const apellido    = autor.trim().split(' ').pop() ?? autor;
  const palabraTit  = titulo.trim().split(' ').find(p => p.length > 3) ?? titulo.split(' ')[0];
  let base = `${slugify(apellido)}-${slugify(palabraTit)}`;
  let ruta = path.join(citasDir, `${base}.md`);
  let i = 2;
  while (fs.existsSync(ruta)) { ruta = path.join(citasDir, `${base}-${i}.md`); i++; }
  return ruta;
}

export const POST: APIRoute = async ({ request }) => {
  const d = await request.json();
  const { tipo, titulo, obra, autor, pagina, etiquetas, portada, imagen, video, texto } = d;

  if (!autor || !texto) {
    return new Response(JSON.stringify({ error: 'Faltan campos obligatorios' }), { status: 400 });
  }

  const fm = buildFrontmatter({
    tipo, titulo, obra, autor, pagina,
    etiquetas: etiquetas ?? [],
    portada, imagen, video,
  });

  const archivo = nombreArchivo(autor, titulo);
  fs.writeFileSync(archivo, `${fm}\n${texto}\n`, 'utf-8');

  return new Response(JSON.stringify({ ok: true, archivo: path.basename(archivo) }), { status: 200 });
};
