'use client';

import { useFormStatus } from 'react-dom';
import clsx from 'clsx';

export function SubmitButton({
  children,
  pendingText = 'Memproses…',
  className,
}: {
  children: React.ReactNode;
  pendingText?: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-disabled={pending} className={clsx('btn-gold', className)}>
      {pending ? pendingText : children}
    </button>
  );
}
