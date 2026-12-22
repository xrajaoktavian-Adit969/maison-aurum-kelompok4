import { NextResponse, type NextRequest } from 'next/server';

// Keluar: hapus semua cookie sesi NextAuth, lalu kembali ke beranda.
export async function GET(request: NextRequest) {
  const home = request.nextUrl.clone();
  home.pathname = '/';
  home.search = '';
  const response = NextResponse.redirect(home);

  for (const cookie of request.cookies.getAll()) {
    if (cookie.name.includes('authjs') || cookie.name.includes('next-auth')) {
      response.cookies.set(cookie.name, '', {
        path: '/',
        maxAge: 0,
        httpOnly: true,
        sameSite: 'lax',
        secure: cookie.name.startsWith('__Secure-') || cookie.name.startsWith('__Host-'),
      });
    }
  }
  return response;
}