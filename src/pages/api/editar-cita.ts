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

export const POST: APIRoute = async ({ request }) => {
  const d = await request.json();
  const { slug, tipo, titulo, obra, autor, pagina, etiquetas, portada, imagen, video, texto } = d;

  if (!slug || !autor || !texto) {
    return new Response(JSON.stringify({ error: 'Faltan campos obligatorios' }), { status: 400 });
  }

  const ruta = path.join(citasDir, `${slug}.md`);
  if (!fs.existsSync(ruta)) {
    return new Response(JSON.stringify({ error: `No existe: ${slug}.md` }), { status: 404 });
  }

  const fm = buildFrontmatter({
    tipo, titulo, obra, autor, pagina,
    etiquetas: etiquetas ?? [],
    portada, imagen, video,
  });

  fs.writeFileSync(ruta, `${fm}\n${texto}\n`, 'utf-8');
  return new Response(JSON.stringify({ ok: true }), { status: 200 });
};
