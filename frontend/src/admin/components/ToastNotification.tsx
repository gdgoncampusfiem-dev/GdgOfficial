import React from 'react';
import { useAdmin } from '../AdminContext';

export function ToastNotification() {
  const { toast } = useAdmin();

  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-[110] flex items-center gap-2.5 px-4 py-2.5 rounded-full border-[1.5px] border-[#050505] bg-[#FAF9F5] text-[#050505] text-xs font-mono font-bold uppercase tracking-wider shadow-[3px_3px_0px_#050505]`}
    >
      <span
        className={`w-2 h-2 rounded-full ${
          toast.tone === 'error' ? 'bg-[#EA4335]' : 'bg-[#34A853]'
        }`}
      />
      <span>{toast.message}</span>
    </div>
  );
}
