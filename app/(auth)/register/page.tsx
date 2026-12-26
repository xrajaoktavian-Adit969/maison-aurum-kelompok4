'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { ExclamationCircleIcon } from '@heroicons/react/24/outline';
import { register } from '@/app/lib/auth-actions';

export default function RegisterPage() {
  const [errorMessage, formAction, isPending] = useActionState(register, undefined);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  return (
    <>
      <h1 className="text-center font-display text-4xl">Buat Akun</h1>
      <p className="mt-2 text-center text-sm text-cream/50">
        Daftar untuk memesan, menyimpan wishlist, dan menulis ulasan.
      </p>

      <form action={formAction} className="mt-10 space-y-5">
        <div>
          <label className="label-lux" htmlFor="name">Nama Lengkap</label>
          <input
            id="name"
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoComplete="name"
            className="input-lux"
          />
        </div>

        <div>
          <label className="label-lux" htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            className="input-lux"
          />
        </div>

        <div>
          <label className="label-lux" htmlFor="password">Kata Sandi</label>
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            name="password"
            required
            minLength={6}
            autoComplete="new-password"
            className="input-lux"
          />

          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="mt-2 text-xs text-gold-300 hover:underline"
          >
            {showPassword ? 'Sembunyikan Password' : 'Lihat Password'}
          </button>
        </div>

        <div>
          <label className="label-lux" htmlFor="confirm">Ulangi Kata Sandi</label>
          <input
            id="confirm"
            type={showConfirmPassword ? 'text' : 'password'}
            name="confirm"
            required
            minLength={6}
            autoComplete="new-password"
            className="input-lux"
          />

          <button
            type="button"
            aria-controls="confirm"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="mt-2 text-xs text-gold-300 hover:underline"
          >
            {showConfirmPassword
              ? 'Sembunyikan Konfirmasi Password'
              : 'Lihat Konfirmasi Password'}
          </button>
        </div>

        <div aria-live="polite" aria-atomic="true">
          {errorMessage && (
            <p className="flex items-center gap-2 border border-rose-300/40 bg-rose-300/5 px-4 py-3 text-sm text-rose-300">
              <ExclamationCircleIcon className="h-5 w-5 shrink-0" />
              {errorMessage}
            </p>
          )}
        </div>

        <button type="submit" disabled={isPending} className="btn-gold w-full">
          {isPending ? 'Mendaftarkan…' : 'Daftar'}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-cream/50">
        Sudah punya akun?{' '}
        <Link href="/login" className="text-gold-300 underline-offset-4 hover:underline">
          Masuk
        </Link>
      </p>
    </>
  );
}
