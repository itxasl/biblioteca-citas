export function slugLibro(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-');
}

export function parseVideo(url: string): string | null {
  if (!url) return null;
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}?rel=0`;
  const vi = url.match(/vimeo\.com\/(\d+)/);
  if (vi) return `https://player.vimeo.com/video/${vi[1]}`;
  return null;
}

export function buildFrontmatter(d: {
  tipo: string;
  titulo?: string;  // título propio de la entrada (poema, canción…)
  obra?: string;    // obra fuente → libro: en YAML
  autor: string;
  pagina?: string; etiquetas: string[];
  portada?: string; imagen?: string; video?: string;
  fecha?: string;
}): string {
  const fecha      = d.fecha ?? new Date().toISOString().split('T')[0];
  const tituloYaml = d.titulo ? `\ntitulo: "${d.titulo.replace(/"/g, "'")}"` : '';
  const libroYaml  = d.obra   ? `\nlibro: "${d.obra.replace(/"/g, "'")}"` : '';
  const pagYaml    = d.tipo === 'fragmento' && d.pagina && !isNaN(Number(d.pagina))
    ? `\npagina: ${Number(d.pagina)}` : '';
  const etqYaml    = d.etiquetas.length
    ? `\netiquetas: [${d.etiquetas.map(e => `"${e}"`).join(', ')}]` : '';
  const portadaYaml = d.portada ? `\nportada: "${d.portada}"` : '';
  const imagenYaml  = d.imagen  ? `\nimagen: "${d.imagen}"`   : '';
  const videoYaml   = d.video   ? `\nvideo: "${d.video}"`     : '';
  return [
    '---',
    `tipo: ${d.tipo}${tituloYaml}${libroYaml}`,
    `autor: "${d.autor.replace(/"/g, "'")}"${pagYaml}${etqYaml}${portadaYaml}${imagenYaml}${videoYaml}`,
    `fecha: ${fecha}`,
    '---',
    '',
  ].join('\n');
}
