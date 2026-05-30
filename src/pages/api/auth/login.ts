export const prerender = false;

import type { APIRoute } from 'astro';
import { createHash } from 'crypto';

const COOKIE = 'eg_auth';
const BASE   = '/biblioteca-citas';

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  const form     = await request.formData();
  const password = (form.get('password') as string ?? '').trim();
  const next     = (form.get('next')     as string ?? BASE + '/');

  const tokenEsperado = createHash('sha256')
    .update(import.meta.env.AUTH_PASSWORD ?? '')
    .digest('hex');

  if (createHash('sha256').update(password).digest('hex') !== tokenEsperado) {
    const dest = encodeURIComponent(next);
    return redirect(`${BASE}/login?next=${dest}&error=1`);
  }

  cookies.set(COOKIE, tokenEsperado, {
    path:     '/',
    httpOnly: true,
    sameSite: 'lax',
    maxAge:   60 * 60 * 24 * 30, // 30 días
  });

  return redirect(next);
};
