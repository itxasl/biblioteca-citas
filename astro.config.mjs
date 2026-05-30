import { defineConfig } from 'astro/config';
import node from '@astrojs/node';

const isCI = process.env.GITHUB_ACTIONS === 'true';

// ⚠️  Cambia TU_USUARIO por tu nombre de usuario de GitHub
const GITHUB_USER = 'TU_USUARIO';

export default defineConfig({
  site: `https://${GITHUB_USER}.github.io`,
  base: '/biblioteca-citas',
  // En CI se genera estático (GitHub Pages).
  // En local se usa hybrid + node para poder guardar archivos desde el navegador.
  output: isCI ? 'static' : 'hybrid',
  adapter: isCI ? undefined : node({ mode: 'standalone' }),
});
