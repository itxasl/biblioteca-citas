export const prerender = false;

import type { APIRoute } from 'astro';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const citasDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '..', '..', '..', 'src', 'content', 'citas'
);

export const POST: APIRoute = async ({ request }) => {
  const data = await request.json();
  const { slug, tipo, titulo, autor, pagina, etiquetas, texto } = data;

  if (!slug || !titulo || !autor || !texto) {
    return new Response(JSON.stringify({ error: 'Faltan campos obligatorios' }), { status: 400 });
  }

  const ruta = path.join(citasDir, `${slug}.md`);
  if (!fs.existsSync(ruta)) {
    return new Response(JSON.stringify({ error: `No existe el archivo: ${slug}.md` }), { status: 404 });
  }

  const hoy = new Date().toISOString().split('T')[0];
  const paginaYaml = tipo === 'libro' && pagina ? `\npagina: ${Number(pagina)}` : '';
  const etiquetasArr: string[] = etiquetas ?? [];
  const etiquetasYaml = etiquetasArr.length
    ? `\netiquetas: [${etiquetasArr.map((e: string) => `"${e}"`).join(', ')}]`
    : '';

  const contenido = `---
tipo: ${tipo}
libro: "${titulo.replace(/"/g, "'")}"
autor: "${autor.replace(/"/g, "'")}"${paginaYaml}${etiquetasYaml}
fecha: ${hoy}
---

${texto}
`;

  fs.writeFileSync(ruta, contenido, 'utf-8');
  return new Response(JSON.stringify({ ok: true }), { status: 200 });
};
