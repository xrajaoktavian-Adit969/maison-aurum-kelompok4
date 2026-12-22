import { HeartIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolid } from '@heroicons/react/24/solid';
import clsx from 'clsx';
import { toggleWishlist } from '@/app/lib/actions';

export function WishlistButton({
  productId,
  liked,
  label = false,
  className,
}: {
  productId: string;
  liked: boolean;
  label?: boolean;
  className?: string;
}) {
  return (
    <form action={toggleWishlist.bind(null, productId)} className={className}>
      <button
        type="submit"
        aria-label={liked ? 'Hapus dari wishlist' : 'Tambah ke wishlist'}
        title={liked ? 'Hapus dari wishlist' : 'Tambah ke wishlist'}
        className={clsx(
          'group flex items-center gap-2 transition',
          label
            ? 'btn-outline w-full'
            : 'h-10 w-10 justify-center rounded-full border border-gold-600/40 bg-ink/70 backdrop-blur hover:border-gold-300',
        )}
      >
        {liked ? (
          <HeartSolid className="h-5 w-5 text-gold-400" />
        ) : (
          <HeartIcon className="h-5 w-5 text-gold-300 transition group-hover:scale-110" />
        )}
        {label && <span>{liked ? 'Ada di Wishlist' : 'Tambah ke Wishlist'}</span>}
      </button>
    </form>
  );
}
