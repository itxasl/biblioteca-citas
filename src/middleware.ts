import { defineMiddleware } from 'astro:middleware';
import { createHash } from 'crypto';

const RUTAS_PROTEGIDAS = ['/nueva', '/editar', '/api/nueva-cita', '/api/editar-cita'];
const BASE = '/biblioteca-citas';
const COOKIE = 'eg_auth';

function tokenValido(password: string) {
  return createHash('sha256').update(password).digest('hex');
}

export const onRequest = defineMiddleware(async (ctx, next) => {
  const path = ctx.url.pathname;

  const esProtegida = RUTAS_PROTEGIDAS.some(r => path.startsWith(`${BASE}${r}`));
  if (!esProtegida) return next();

  const cookieAuth  = ctx.cookies.get(COOKIE)?.value ?? '';
  const tokenEsperado = tokenValido(import.meta.env.AUTH_PASSWORD ?? '');

  if (cookieAuth === tokenEsperado) return next();

  // Redirige a login con el destino original
  const destino = encodeURIComponent(path);
  return ctx.redirect(`${BASE}/login?next=${destino}`);
});
