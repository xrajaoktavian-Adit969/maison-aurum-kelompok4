'use client';

import { TrashIcon } from '@heroicons/react/24/outline';

export function DeleteButton({ action, message }: { action: () => Promise<void>; message: string }) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(message)) e.preventDefault();
      }}
    >
      <button
        type="submit"
        title="Hapus"
        aria-label="Hapus"
        className="flex h-9 w-9 items-center justify-center border border-rose-300/30 text-rose-300/80 transition hover:bg-rose-300/10 hover:text-rose-300"
      >
        <TrashIcon className="h-4 w-4" />
      </button>
    </form>
  );
}
