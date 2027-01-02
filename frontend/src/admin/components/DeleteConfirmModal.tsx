import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface DeleteConfirmModalProps {
  isOpen: boolean;
  title: string;
  itemName: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function DeleteConfirmModal({
  isOpen,
  title,
  itemName,
  onConfirm,
  onCancel,
}: DeleteConfirmModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#050505]/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-delete-title"
      onClick={onCancel}
    >
      <div
        className="relative w-full max-w-sm bg-[#FAF9F5] border-[1.5px] border-[#050505] rounded-2xl p-6 text-[#050505] shadow-[6px_6px_0px_#050505] space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3
            id="admin-delete-title"
            className="font-bold text-base tracking-tight uppercase font-sans text-[#050505]"
          >
            {title}
          </h3>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close delete confirmation"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full border border-[#050505]/20 hover:bg-black/5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-[#575550] leading-relaxed font-sans">
          Permanently delete{' '}
          <span className="text-[#050505] font-semibold">&ldquo;{itemName}&rdquo;</span>
          ? This cannot be undone.
        </p>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#050505]/15">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider text-[#050505] rounded-full border-[1.5px] border-[#050505] bg-white shadow-[2px_2px_0px_#050505] hover:bg-black/5 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider text-white bg-[#EA4335] rounded-full border-[1.5px] border-[#050505] shadow-[2px_2px_0px_#050505] hover:brightness-95 cursor-pointer"
          >
            Confirm Delete
          </button>
        </div>
      </div>
    </div>
  );
}
