#!/usr/bin/env node
import * as readline from 'readline';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const citasDir = path.join(__dirname, '..', 'src', 'content', 'citas');

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (q) => new Promise(r => rl.question(q, r));

function slugify(s) {
  return s.toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function nombreArchivo(autor, titulo) {
  const apellido = autor.split(' ').pop() ?? autor;
  const palabraTitulo = titulo.split(' ').find(p => p.length > 3) ?? titulo.split(' ')[0];
  let base = `${slugify(apellido)}-${slugify(palabraTitulo)}`;
  let ruta = path.join(citasDir, `${base}.md`);
  let i = 2;
  while (fs.existsSync(ruta)) {
    ruta = path.join(citasDir, `${base}-${i}.md`);
    i++;
  }
  return ruta;
}

async function elegirTipo() {
  while (true) {
    const resp = (await ask('Tipo [1=fragmento, 2=cita, 3=poema, 4=canción, 5=viñeta, 6=post] (Enter = fragmento): ')).trim();
    if (resp === '' || resp === '1') return 'fragmento';
    if (resp === '2') return 'cita';
    if (resp === '3') return 'poema';
    if (resp === '4') return 'canción';
    if (resp === '5') return 'viñeta';
    if (resp === '6') return 'post';
    if (['fragmento', 'cita', 'poema', 'canción', 'viñeta', 'post'].includes(resp.toLowerCase())) return resp.toLowerCase();
    console.log('  Escribe un número del 1 al 6.');
  }
}

console.log('\n📖 Nueva cita\n');

const tipo = await elegirTipo();

const labeles = { fragmento: 'Libro / obra', cita: 'Obra (opcional)', poema: 'Poemario (opcional)', 'canción': 'Álbum o canción', 'viñeta': 'Publicación / obra', post: 'Fuente (red social, blog…)' };
const titulo = (await ask(`${labeles[tipo] ?? 'Obra'}: `)).trim();
const autor = (await ask('Autor / artista: ')).trim();

let paginaStr = '';
if (tipo === 'libro') {
  paginaStr = (await ask('Página (opcional, Enter para saltar): ')).trim();
}

const etiquetasStr = (await ask('Etiquetas (separadas por coma, ej: amor,melancolía): ')).trim();

console.log('\nEscribe el texto. Cuando termines, escribe una línea con solo "FIN":');
const lineas = [];
for await (const line of rl) {
  if (line.trim() === 'FIN') break;
  lineas.push(line);
}
rl.close();

const texto = lineas.join('\n').trim();
if (!texto) { console.error('Error: el texto no puede estar vacío.'); process.exit(1); }

const etiquetas = etiquetasStr
  ? etiquetasStr.split(',').map(e => e.trim().toLowerCase()).filter(Boolean)
  : [];

const hoy = new Date().toISOString().split('T')[0];
const pagina = paginaStr && !isNaN(Number(paginaStr)) ? `\npagina: ${Number(paginaStr)}` : '';
const etiquetasYaml = etiquetas.length
  ? `\netiquetas: [${etiquetas.map(e => `"${e}"`).join(', ')}]`
  : '';

const contenido = `---
tipo: ${tipo}
libro: "${titulo}"
autor: "${autor}"${pagina}${etiquetasYaml}
fecha: ${hoy}
---

${texto}
`;

const archivo = nombreArchivo(autor, titulo);
fs.writeFileSync(archivo, contenido, 'utf-8');

const nombreRel = path.relative(process.cwd(), archivo);
console.log(`\n✓ Guardado en ${nombreRel}`);
console.log('\nPróximos pasos:');
console.log('  git add ' + nombreRel);
console.log(`  git commit -m "${tipo}: ${titulo}"`);
console.log('  git push\n');
