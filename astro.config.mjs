import { defineConfig } from 'astro/config';
import node from '@astrojs/node';

// Cambia esto cuando tengas tu repo de GitHub:
// site: 'https://TU_USUARIO.github.io'
// base: '/biblioteca-citas'
export default defineConfig({
  site: 'https://TU_USUARIO.github.io',
  base: '/biblioteca-citas',
  output: 'hybrid',
  adapter: node({ mode: 'standalone' }),
});
