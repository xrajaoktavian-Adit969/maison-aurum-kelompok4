'use client';

import { useActionState, useEffect, useState } from 'react';
import Link from 'next/link';
import type { ProductFormState } from '@/app/lib/admin-actions';
import type { Product } from '@/app/lib/definitions';
import { CATEGORIES } from '@/app/lib/site';
import { SubmitButton } from '@/app/ui/submit-button';

type Action = (
  prev: ProductFormState,
  formData: FormData
) => Promise<ProductFormState>;

export function ProductForm({
  action,
  product,
  submitLabel,
}: {
  action: Action;
  product?: Product;
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(
    action,
    {} as ProductFormState
  );

  const [description, setDescription] = useState(product?.description ?? '');
  const [imageUrl, setImageUrl] = useState(product?.image_url ?? '');
  const [preview, setPreview] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const url = imageUrl.trim();

    const timer = setTimeout(() => {
      setFailed(false);
      setPreview(url);
    }, 500);

    return () => clearTimeout(timer);
  }, [imageUrl]);

  const valid = /^https?:\/\//.test(preview) || preview.startsWith('/');

  return (
    <form action={formAction} className="card-lux space-y-6 p-8">
      <div className="grid gap-6 md:grid-cols-2">

        <div className="md:col-span-2">
          <label className="label-lux" htmlFor="name">
            Nama Parfum
          </label>
          <input
            id="name"
            name="name"
            defaultValue={product?.name}
            required
            className="input-lux"
          />
        </div>

        <div>
          <label className="label-lux" htmlFor="category">
            Kategori
          </label>
          <select
            id="category"
            name="category"
            defaultValue={product?.category ?? 'pria'}
            className="input-lux"
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label-lux" htmlFor="size_ml">
            Ukuran (ml)
          </label>
          <input
            id="size_ml"
            name="size_ml"
            type="number"
            min={1}
            defaultValue={product?.size_ml ?? 50}
            required
            className="input-lux"
          />
        </div>

        <div>
          <label className="label-lux" htmlFor="price">
            Harga (Rp)
          </label>
          <input
            id="price"
            name="price"
            type="number"
            min={0}
            step={1000}
            defaultValue={product?.price ?? ''}
            required
            className="input-lux"
          />
        </div>

        <div>
          <label className="label-lux" htmlFor="stock">
            Stok
          </label>
          <input
            id="stock"
            name="stock"
            type="number"
            min={0}
            defaultValue={product?.stock ?? 0}
            required
            className="input-lux"
          />
        </div>

        <div>
          <label className="label-lux" htmlFor="accent">
            Warna Cairan Botol
          </label>
          <input
            id="accent"
            name="accent"
            type="color"
            defaultValue={product?.accent ?? '#c9a45c'}
            className="h-12 w-full cursor-pointer border border-gold-600/40 bg-ink-800 p-1"
          />
        </div>

        <div className="flex items-end">
          <label className="flex cursor-pointer items-center gap-3 border border-gold-600/30 px-4 py-3 text-sm has-[:checked]:border-gold-400">
            <input
              type="checkbox"
              name="featured"
              defaultChecked={product?.featured}
              className="h-4 w-4 accent-[#c9a45c]"
            />
            Tampilkan di Koleksi Unggulan
          </label>
        </div>

        <div className="md:col-span-2">
          <label className="label-lux" htmlFor="description">
            Deskripsi
          </label>

          <textarea
            id="description"
            name="description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={1000}
            aria-describedby="description-count"
            className="input-lux resize-none"
          />

          <p
            id="description-count"
            className="mt-1 text-right text-xs text-cream/60"
          >
            {description.length} / 1000 karakter
          </p>
        </div>

        <div>
          <label className="label-lux" htmlFor="top_notes">
            Nada Atas
          </label>
          <input
            id="top_notes"
            name="top_notes"
            defaultValue={product?.top_notes}
            placeholder="Bergamot, Saffron"
            className="input-lux"
          />
        </div>

        <div>
          <label className="label-lux" htmlFor="heart_notes">
            Nada Tengah
          </label>
          <input
            id="heart_notes"
            name="heart_notes"
            defaultValue={product?.heart_notes}
            placeholder="Mawar, Oud"
            className="input-lux"
          />
        </div>

        <div className="md:col-span-2">
          <label className="label-lux" htmlFor="base_notes">
            Nada Dasar
          </label>
          <input
            id="base_notes"
            name="base_notes"
            defaultValue={product?.base_notes}
            placeholder="Amber, Musk"
            className="input-lux"
          />
        </div>

        <div className="md:col-span-2">
          <label className="label-lux" htmlFor="image_url">
            Link Foto Produk (opsional)
          </label>

          <input
            id="image_url"
            name="image_url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://… atau /produk/nama.jpg. Kosongkan untuk memakai botol bawaan"
            className="input-lux"
          />

          {preview && preview === imageUrl.trim() && (
            <div className="mt-3" aria-live="polite">
              {!valid || failed ? (
                <p className="text-sm text-rose-300">
                  Foto tidak bisa ditampilkan. Periksa link gambar.
                </p>
              ) : (
                <figure className="rounded-lg border border-gold-600/30 p-4">
                  <figcaption className="mb-2 text-sm text-gold-400">
                    Pratinjau foto produk
                  </figcaption>

                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    key={preview}
                    src={preview}
                    alt="Pratinjau foto parfum"
                    onError={() => setFailed(true)}
                    className="h-48 w-full object-contain"
                  />
                </figure>
              )}
            </div>
          )}
        </div>
      </div>

      {state.error && (
        <p
          role="alert"
          className="border border-rose-300/40 bg-rose-300/5 px-4 py-3 text-sm text-rose-300"
        >
          {state.error}
        </p>
      )}

      <div className="flex gap-4">
        <SubmitButton pendingText="Menyimpan…">
          {submitLabel}
        </SubmitButton>

        <Link href="/admin/produk" className="btn-outline">
          Batal
        </Link>
      </div>
    </form>
  );
}
