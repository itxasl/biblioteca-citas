#!/usr/bin/env node
/**
 * Importa entradas de https://edozegauza.wordpress.com/
 * Uso: node scripts/importar-wordpress.mjs
 */
import * as fs   from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const citasDir  = path.join(__dirname, '..', 'src', 'content', 'citas');

// ── Helpers ───────────────────────────────────────────────────────────────────

function slugify(s) {
  return (s||'').toLowerCase().normalize('NFD')
    .replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
}

function nombreArchivo(autor, titulo) {
  const apellido = (autor.split(/\s+/).pop() ?? autor).slice(0, 20);
  const palabra  = ((titulo.split(/\s+/).find(p => p.length > 3) ?? titulo.split(/\s+/)[0])||'x').slice(0,20);
  let base = `${slugify(apellido)}-${slugify(palabra)}` || 'cita';
  let ruta = path.join(citasDir, `${base}.md`);
  let i = 2;
  while (fs.existsSync(ruta)) { ruta = path.join(citasDir, `${base}-${i}.md`); i++; }
  return ruta;
}

function decodeEntities(s) {
  return s
    .replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>')
    .replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&#8220;/g,'"')
    .replace(/&#8221;/g,'"').replace(/&#8216;/g,"'").replace(/&#8217;/g,"'")
    .replace(/&#8211;/g,'–').replace(/&#8212;/g,'—').replace(/&#8230;/g,'…')
    .replace(/&#\d+;/g,'').replace(/&nbsp;/g,' ');
}

// Convierte HTML a texto plano preservando saltos de línea
function htmlATexto(html) {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<p[^>]*>/gi, '')
    .replace(/<strong[^>]*>(.*?)<\/strong>/gi, '$1')
    .replace(/<em[^>]*>(.*?)<\/em>/gi, '$1')
    .replace(/<[^>]+>/g, '')
    .split('\n').map(l => decodeEntities(l.trim())).filter(Boolean)
    .join('\n').trim();
}

// Extrae texto de etiqueta específica en XML
function getTag(xml, tag) {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const m  = xml.match(re);
  if (!m) return '';
  return decodeEntities(m[1].replace(/<!\[CDATA\[/,'').replace(/\]\]>/,'').trim());
}

function getCats(xml) {
  const re = /<category[^>]*>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/category>/gi;
  const cats = []; let m;
  while ((m = re.exec(xml)) !== null) {
    const c = decodeEntities(m[1].trim());
    if (c && c !== 'Sin categoría') cats.push(c);
  }
  return cats;
}

function parseFecha(pubDate) {
  try { return new Date(pubDate).toISOString().split('T')[0]; }
  catch { return new Date().toISOString().split('T')[0]; }
}

/**
 * Analiza el HTML de una entrada y extrae:
 * - cuerpo: texto de la cita
 * - autor: nombre del autor
 * - obra: título del libro/obra
 * El HTML tiene el patrón: párrafos con texto + párrafo final con <strong>Autor,</strong> <em>Obra</em>
 */
function parsearContenido(html) {
  // Dividimos en párrafos <p>...</p>
  const parrafos = [];
  const reP = /<p[^>]*>([\s\S]*?)<\/p>/gi;
  let m;
  while ((m = reP.exec(html)) !== null) {
    const inner = m[1].trim();
    if (!inner) continue;
    parrafos.push(inner);
  }

  // Busca el párrafo de atribución: contiene <strong> (autor) y opcionalmente <em> (obra)
  let autorParrafoIdx = -1;
  let autor = '', obra = '';

  for (let i = parrafos.length - 1; i >= 0; i--) {
    const p = parrafos[i];
    if (p.includes('<strong')) {
      // Extrae autor de <strong>
      const mAutor = p.match(/<strong[^>]*>([\s\S]*?)<\/strong>/i);
      if (mAutor) {
        autor = decodeEntities(mAutor[1].replace(/<[^>]+>/g,'').replace(/,\s*$/, '').trim());
      }
      // Extrae obra de <em>
      const mObra = p.match(/<em[^>]*>([\s\S]*?)<\/em>/i);
      if (mObra) {
        obra = decodeEntities(mObra[1].replace(/<[^>]+>/g,'').replace(/[.,]\s*$/, '').trim());
      }
      autorParrafoIdx = i;
      break;
    }
  }

  // El cuerpo son todos los párrafos anteriores al de atribución (o todos si no hay atribución)
  const parrafosCuerpo = autorParrafoIdx >= 0
    ? parrafos.slice(0, autorParrafoIdx)
    : parrafos;

  // Filtra párrafos de traducción/nota ("Traducción …", "Trad. …")
  const cuerpoFiltrado = parrafosCuerpo.filter(p => {
    const t = htmlATexto(p).toLowerCase();
    return !t.startsWith('traducción') && !t.startsWith('trad.') && !t.startsWith('traducido');
  });

  const cuerpo = cuerpoFiltrado.map(p => htmlATexto(p)).join('\n').trim();

  return { cuerpo, autor, obra };
}

function inferirTipo(cats) {
  const l = cats.map(c => c.toLowerCase());
  if (l.some(c => c.includes('poema') || c === 'poemas')) return 'poema';
  if (l.some(c => c.includes('cancion') || c.includes('canción') || c.includes('música'))) return 'canción';
  return 'libro';
}

// ── Descarga ──────────────────────────────────────────────────────────────────

async function fetchPage(n) {
  const url = `https://edozegauza.wordpress.com/feed/?paged=${n}`;
  try {
    const r = await fetch(url, { headers: {'User-Agent':'Mozilla/5.0'} });
    return r.ok ? r.text() : '';
  } catch { return ''; }
}

function extraerItems(xml) {
  const items = []; const re = /<item>([\s\S]*?)<\/item>/g; let m;
  while ((m = re.exec(xml)) !== null) items.push(m[1]);
  return items;
}

// ── Main ──────────────────────────────────────────────────────────────────────

console.log('\n📥 Importando de edozegauza.wordpress.com…\n');

const allItems = [];
for (let p = 1; p <= 10; p++) {
  process.stdout.write(`  Página ${p}… `);
  const xml = await fetchPage(p);
  if (!xml || xml.includes('Página no encontrada')) { console.log('fin.'); break; }
  const items = extraerItems(xml);
  if (!items.length) { console.log('vacía.'); break; }
  console.log(`${items.length} entradas`);
  allItems.push(...items);
}

console.log(`\n  Total: ${allItems.length} entradas\n`);

let creadas = 0, saltadas = 0;

for (const item of allItems) {
  const html    = getTag(item, 'content:encoded');
  const titulo  = getTag(item, 'title');
  const fecha   = parseFecha(getTag(item, 'pubDate'));
  const cats    = getCats(item);
  const tipo    = inferirTipo(cats);

  const { cuerpo, autor, obra } = parsearContenido(html);

  if (!cuerpo) { saltadas++; continue; }

  const autorFinal = autor || 'Desconocido';
  const obraFinal  = obra  || titulo || 'Sin título';

  // Etiquetas: categorías que no sean el propio autor ni palabras de control
  const autorNorm = slugify(autorFinal);
  const skip = new Set(['fragmentos','citas','poemas','poema','english','español','traducción']);
  const etiquetas = cats
    .filter(c => !skip.has(c.toLowerCase()) && slugify(c) !== autorNorm)
    .map(c => c.toLowerCase())
    .slice(0, 5);

  const etqYaml = etiquetas.length
    ? `\netiquetas: [${etiquetas.map(e=>`"${e}"`).join(', ')}]`
    : '';

  const contenido = `---
tipo: ${tipo}
libro: "${obraFinal.replace(/"/g,"'")}"
autor: "${autorFinal.replace(/"/g,"'")}"${etqYaml}
fecha: ${fecha}
---

${cuerpo}
`;

  const ruta = nombreArchivo(autorFinal, obraFinal);
  fs.writeFileSync(ruta, contenido, 'utf-8');
  console.log(`  ✓ ${autor || '?'}  —  ${obraFinal}`);
  creadas++;
}

console.log(`\n✅  Importadas: ${creadas}  |  Saltadas: ${saltadas}\n`);
