export const prerender = false;

import type { APIRoute } from 'astro';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const citasDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '..', '..', '..', 'src', 'content', 'citas'
);

function slugify(s: string) {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function nombreArchivo(autor: string, titulo: string) {
  const apellido = autor.trim().split(' ').pop() ?? autor;
  const palabraTitulo = titulo.trim().split(' ').find(p => p.length > 3) ?? titulo.split(' ')[0];
  let base = `${slugify(apellido)}-${slugify(palabraTitulo)}`;
  let ruta = path.join(citasDir, `${base}.md`);
  let i = 2;
  while (fs.existsSync(ruta)) {
    ruta = path.join(citasDir, `${base}-${i}.md`);
    i++;
  }
  return ruta;
}

export const POST: APIRoute = async ({ request }) => {
  const data = await request.json();
  const { tipo, titulo, autor, pagina, etiquetas, texto } = data;

  if (!titulo || !autor || !texto) {
    return new Response(JSON.stringify({ error: 'Faltan campos obligatorios' }), { status: 400 });
  }

  const hoy = new Date().toISOString().split('T')[0];
  const paginaYaml = tipo === 'libro' && pagina ? `\npagina: ${Number(pagina)}` : '';
  const etiquetasArr: string[] = etiquetas ?? [];
  const etiquetasYaml = etiquetasArr.length
    ? `\netiquetas: [${etiquetasArr.map((e: string) => `"${e}"`).join(', ')}]`
    : '';

  const contenido = `---
tipo: ${tipo}
libro: "${titulo}"
autor: "${autor}"${paginaYaml}${etiquetasYaml}
fecha: ${hoy}
---

${texto}
`;

  const archivo = nombreArchivo(autor, titulo);
  fs.writeFileSync(archivo, contenido, 'utf-8');

  const nombre = path.basename(archivo);
  return new Response(JSON.stringify({ ok: true, archivo: nombre }), { status: 200 });
};
