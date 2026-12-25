import NextAuth from 'next-auth';
import type { NextMiddleware } from 'next/server';
import { authConfig } from './auth.config';

const auth = NextAuth(authConfig).auth as unknown as NextMiddleware;

const middleware: NextMiddleware = async (request, event) => {
  const response = await auth(request, event);

  // NextAuth memperpanjang cookie sesi di setiap permintaan. Untuk permintaan di belakang layar
  // (prefetch dan sejenisnya) itu dimatikan: kalau jawabannya tiba setelah logout, pengguna akan masuk lagi.
  if (response && request.headers.get('sec-fetch-dest') === 'empty') {
    response.headers.delete('set-cookie');
    response.headers.delete('x-middleware-set-cookie');
  }
  return response;
};

export default middleware;

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|.*\\.png$|.*\\.jpg$|.*\\.svg$|.*\\.ico$).*)'],
};
