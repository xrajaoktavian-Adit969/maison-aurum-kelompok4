'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { ExclamationCircleIcon } from '@heroicons/react/24/outline';
import { authenticate } from '@/app/lib/auth-actions';

export default function LoginPage() {
  const [errorMessage, formAction, isPending] = useActionState(authenticate, undefined);

  // Dikontrol supaya email tidak terhapus setelah gagal login
  const [email, setEmail] = useState('');
  const [lihat, setLihat] = useState(false);
  const [capsLock, setCapsLock] = useState(false);

  return (
    <>
      <h1 className="text-center font-display text-4xl">
        Selamat Datang Kembali
      </h1>

      <p className="mt-2 text-center text-sm text-cream/50">
        Masuk untuk melanjutkan belanja Anda.
      </p>

      <form action={formAction} className="mt-10 space-y-6">
        <div>
          <label className="label-lux" htmlFor="email">
            Email
          </label>

          <input
            id="email"
            type="email"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
            required
            autoComplete="email"
            className="input-lux"
          />
        </div>

        <div>
          <label className="label-lux" htmlFor="password">
            Kata Sandi
          </label>

          <input
            id="password"
            type={lihat ? 'text' : 'password'}
            name="password"
            placeholder="Masukkan kata sandi"
            required
            minLength={6}
            autoComplete="current-password"
            onKeyDown={(e) => setCapsLock(e.getModifierState('CapsLock'))}
            onKeyUp={(e) => setCapsLock(e.getModifierState('CapsLock'))}
            onBlur={() => setCapsLock(false)}
            aria-describedby="caps-warning"
            className="input-lux"
          />

          <div id="caps-warning" role="status">
            {capsLock && (
              <p className="mt-2 text-xs text-amber-300">
                Caps Lock aktif.
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setLihat(!lihat)}
          className="text-xs text-gold-300 hover:underline"
        >
          {lihat ? 'Sembunyikan password' : 'Lihat password'}
        </button>

        <div aria-live="polite" aria-atomic="true">
          {errorMessage && (
            <p className="flex items-center gap-2 border border-rose-300/40 bg-rose-300/5 px-4 py-3 text-sm text-rose-300">
              <ExclamationCircleIcon className="h-5 w-5 shrink-0" />
              {errorMessage}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="btn-gold w-full"
        >
          {isPending ? 'Memeriksa…' : 'Masuk'}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-cream/50">
        Belum punya akun?{' '}
        <Link
          href="/register"
          className="text-gold-300 underline-offset-4 hover:underline"
        >
          Daftar sekarang
        </Link>
      </p>

      <p className="mt-4 text-center text-xs">
        <Link
          href="/"
          className="uppercase tracking-[0.2em] text-cream/35 hover:text-gold-300"
        >
          ← Kembali ke toko
        </Link>
      </p>
    </>
  );
}
