export const prerender = false;

import type { APIRoute } from 'astro';

const BASE   = '/biblioteca-citas';
const COOKIE = 'eg_auth';

export const POST: APIRoute = ({ cookies, redirect }) => {
  cookies.delete(COOKIE, { path: '/' });
  return redirect(BASE + '/');
};
