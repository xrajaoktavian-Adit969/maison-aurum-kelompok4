'use client';

import { useActionState } from 'react';
import { addReview } from '@/app/lib/actions';
import { RatingInput } from '@/app/ui/stars';
import { SubmitButton } from '@/app/ui/submit-button';

export function ReviewForm({
  productId,
  slug,
  existing,
}: {
  productId: string;
  slug: string;
  existing?: { rating: number; comment: string };
}) {
  const [error, formAction] = useActionState(addReview.bind(null, productId, slug), undefined);

  return (
    <form action={formAction} className="card-lux space-y-5 p-6">
      <p className="eyebrow">{existing ? 'Ubah Ulasan Anda' : 'Tulis Ulasan'}</p>
      <RatingInput defaultValue={existing?.rating ?? 0} />
      <textarea
        name="comment"
        rows={3}
        maxLength={500}
        defaultValue={existing?.comment ?? ''}
        placeholder="Ceritakan aroma, ketahanan, dan kesan Anda…"
        className="input-lux resize-none"
      />
      {error && <p className="text-sm text-rose-300">{error}</p>}
      <SubmitButton>{existing ? 'Perbarui Ulasan' : 'Kirim Ulasan'}</SubmitButton>
    </form>
  );
}
