import type { CSSProperties } from 'react';
import Link from 'next/link';
import type { Product } from '@/app/lib/definitions';
import { formatRupiah } from '@/app/lib/utils';
import { ProductVisual } from '@/app/ui/product-visual';
import { WishlistButton } from '@/app/ui/wishlist-button';
import { Stars } from '@/app/ui/stars';

export function ProductCard({ product }: { product: Product }) {
  const soldOut = product.stock < 1;
  return (
    <article className="group card-lux relative overflow-hidden transition duration-500 hover:-translate-y-1.5 hover:border-gold-400/60 hover:shadow-[0_20px_60px_-20px_rgba(201,164,92,0.35)]">
      <Link href={`/produk/${product.slug}`} className="block">
        <div
          className="scent-card relative aspect-[4/5] overflow-hidden"
          style={{ '--acc': product.accent } as CSSProperties}
        >
          <span aria-hidden="true" className="puff" />
          <span aria-hidden="true" className="puff puff-2" />
          <div className="relative mx-auto h-full w-3/5 py-8 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-2 group-hover:-rotate-3">
            <ProductVisual accent={product.accent} imageUrl={product.image_url} size={product.size_ml} name={product.name} />
          </div>
          {soldOut && (
            <span className="absolute left-3 top-3 border border-rose-300/50 bg-ink/80 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-rose-300">
              Stok Habis
            </span>
          )}
        </div>
        <div className="space-y-2 px-2 py-4 text-center sm:p-5">
          <p className="eyebrow !text-[10px] max-sm:!tracking-[0.12em]">
            {product.category} · {product.size_ml} ml
          </p>
          <h3 className="font-display text-xl leading-tight text-cream sm:text-2xl">{product.name}</h3>
          <div className="flex items-center justify-center gap-2 text-xs text-cream/50">
            <Stars rating={product.avg_rating} className="h-3.5 w-3.5" />
            <span>({product.review_count})</span>
          </div>
          <p className="pt-1 font-display text-xl text-gold-300">{formatRupiah(product.price)}</p>
        </div>
      </Link>
      <WishlistButton productId={product.id} liked={product.liked} className="absolute right-3 top-3" />
    </article>
  );
}
