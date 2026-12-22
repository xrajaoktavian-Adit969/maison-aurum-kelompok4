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
        <div className="relative aspect-[4/5] overflow-hidden bg-[radial-gradient(ellipse_at_50%_35%,#2a251c_0%,#0d0c0b_75%)]">
          <div className="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100 bg-[radial-gradient(circle_at_50%_55%,rgba(201,164,92,0.22),transparent_60%)]" />
          <div className="relative mx-auto h-full w-3/5 py-8 transition-transform duration-700 group-hover:scale-105">
            <ProductVisual accent={product.accent} imageUrl={product.image_url} size={product.size_ml} name={product.name} />
          </div>
          {soldOut && (
            <span className="absolute left-3 top-3 border border-rose-300/50 bg-ink/80 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-rose-300">
              Stok Habis
            </span>
          )}
        </div>
        <div className="space-y-2 p-5 text-center">
          <p className="eyebrow !text-[10px]">
            {product.category} · {product.size_ml} ml
          </p>
          <h3 className="font-display text-2xl leading-tight text-cream">{product.name}</h3>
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
