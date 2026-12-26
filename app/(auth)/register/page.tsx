'use client';

import { useActionState, useRef, useState } from 'react';
import Link from 'next/link';
import { ExclamationCircleIcon } from '@heroicons/react/24/outline';
import { register } from '@/app/lib/auth-actions';

function estimateStrength(value: string) {
  if (!value) return null;

  const groups = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^a-zA-Z0-9]/]
    .filter(pattern => pattern.test(value)).length;

  if (value.length < 8 || new Set(value).size < 5) {
    return { label: 'Lemah', color: 'text-red-400' };
  }

  if (value.length >= 12 && groups >= 3) {
    return { label: 'Kuat', color: 'text-green-400' };
  }

  return { label: 'Sedang', color: 'text-yellow-400' };
}

export default function RegisterPage() {
  const [errorMessage, formAction, isPending] = useActionState(register, undefined);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [strength, setStrength] = useState<ReturnType<typeof estimateStrength>>(null);

  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLInputElement>(null);
  const [match, setMatch] = useState<boolean | null>(null);

  function checkMatch() {
    const password = passwordRef.current;
    const confirmation = confirmRef.current;

    if (!password || !confirmation) return;

    const result = confirmation.value === ''
      ? null
      : password.value === confirmation.value;

    setMatch(result);
  }

  return (
    <>
      <h1 className="text-center font-display text-4xl">
        Buat Akun
      </h1>

      <p className="mt-2 text-center text-sm text-cream/50">
        Daftar untuk memesan, menyimpan wishlist, dan menulis ulasan.
      </p>

      <form
        action={formAction}
        onReset={() => {
          setStrength(null);
          setMatch(null);
        }}
        className="mt-10 space-y-5"
      >
        <div>
          <label className="label-lux" htmlFor="name">
            Nama Lengkap
          </label>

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
          <label className="label-lux" htmlFor="email">
            Email
          </label>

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
          <label className="label-lux" htmlFor="password">
            Kata Sandi
          </label>

          <p id="password-help" className="mb-2 text-xs text-cream/70">
            Gunakan 6–72 karakter. Ulangi kata sandi yang sama di kolom berikutnya.
          </p>

          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            name="password"
            ref={passwordRef}
            onChange={(e) => {
              setStrength(estimateStrength(e.target.value));
              checkMatch();
            }}
            aria-describedby="password-help password-strength"
            required
            minLength={6}
            maxLength={72}
            autoComplete="new-password"
            className="input-lux"
          />

          <div id="password-strength" role="status">
            {strength && (
              <p className={`mt-2 text-xs ${strength.color}`}>
                Perkiraan kekuatan kata sandi: {strength.label}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="mt-2 text-xs text-gold-300 hover:underline"
          >
            {showPassword ? 'Sembunyikan Password' : 'Lihat Password'}
          </button>
        </div>

        <div>
          <label className="label-lux" htmlFor="confirm">
            Ulangi Kata Sandi
          </label>

          <input
            id="confirm"
            type={showConfirmPassword ? 'text' : 'password'}
            name="confirm"
            ref={confirmRef}
            onChange={checkMatch}
            aria-invalid={match === false}
            aria-describedby="password-help password-match"
            required
            minLength={6}
            maxLength={72}
            autoComplete="new-password"
            className="input-lux"
          />

          <div id="password-match" role="status">
            {match !== null && (
              <p
                className={
                  match
                    ? 'mt-2 text-xs text-green-400'
                    : 'mt-2 text-xs text-red-400'
                }
              >
                {match
                  ? 'Kata sandi cocok.'
                  : 'Konfirmasi kata sandi tidak cocok.'}
              </p>
            )}
          </div>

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

        <button
          type="submit"
          disabled={isPending}
          className="btn-gold w-full"
        >
          {isPending ? 'Mendaftarkan…' : 'Daftar'}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-cream/50">
        Sudah punya akun?{' '}
        <Link
          href="/login"
          className="text-gold-300 underline-offset-4 hover:underline"
        >
          Masuk
        </Link>
      </p>
    </>
  );
}
