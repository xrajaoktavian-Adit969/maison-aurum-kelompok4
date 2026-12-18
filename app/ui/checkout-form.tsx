'use client';

import { useActionState } from 'react';
import { checkout } from '@/app/lib/actions';
import { PAYMENT_METHODS } from '@/app/lib/site';
import { SubmitButton } from '@/app/ui/submit-button';

export function CheckoutForm({ defaultName }: { defaultName: string }) {
  const [error, formAction] = useActionState(checkout, undefined);

  return (
    <form action={formAction} className="space-y-6">
      <div>
        <label className="label-lux" htmlFor="shipping_name">Nama Penerima</label>
        <input id="shipping_name" name="shipping_name" defaultValue={defaultName} required className="input-lux" />
      </div>
      <div>
        <label className="label-lux" htmlFor="shipping_phone">Nomor Telepon</label>
        <input id="shipping_phone" name="shipping_phone" inputMode="tel" placeholder="08xxxxxxxxxx" required className="input-lux" />
      </div>
      <div>
        <label className="label-lux" htmlFor="shipping_address">Alamat Lengkap</label>
        <textarea
          id="shipping_address"
          name="shipping_address"
          rows={3}
          placeholder="Jalan, nomor, kelurahan, kecamatan, kota, kode pos"
          required
          className="input-lux resize-none"
        />
      </div>
      <fieldset>
        <legend className="label-lux">Metode Pembayaran</legend>
        <div className="grid gap-3">
          {PAYMENT_METHODS.map((m, i) => (
            <label
              key={m}
              className="flex cursor-pointer items-center gap-3 border border-gold-600/30 px-4 py-3 text-sm transition has-[:checked]:border-gold-400 has-[:checked]:bg-gold-500/10"
            >
              <input type="radio" name="payment_method" value={m} defaultChecked={i === 0} className="accent-[#c9a45c]" />
              {m}
            </label>
          ))}
        </div>
      </fieldset>
      {error && (
        <p role="alert" className="border border-rose-300/40 bg-rose-300/5 px-4 py-3 text-sm text-rose-300">
          {error}
        </p>
      )}
      <SubmitButton className="w-full" pendingText="Membuat pesanan…">
        Buat Pesanan
      </SubmitButton>
    </form>
  );
}
