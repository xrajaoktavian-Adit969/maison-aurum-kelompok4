import { Bottle } from '@/app/ui/bottle';

// Tampilkan foto produk kalau admin mengisi image_url, kalau tidak pakai botol SVG.
export function ProductVisual({
  accent,
  imageUrl,
  size,
  name,
  className = '',
}: {
  accent: string;
  imageUrl: string | null;
  size: number;
  name: string;
  className?: string;
}) {
  if (imageUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={imageUrl} alt={name} className={`h-full w-full object-cover ${className}`} />;
  }
  return <Bottle accent={accent} size={size} className={`h-full w-full ${className}`} />;
}
