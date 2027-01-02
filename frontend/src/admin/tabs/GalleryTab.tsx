import React, { useState } from 'react';
import { Edit3, ExternalLink, Trash2 } from 'lucide-react';
import { useAdmin } from '../AdminContext';
import { AdminGalleryPhoto } from '../types';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal';

interface GalleryTabProps {
  onEditPhoto: (photo: AdminGalleryPhoto) => void;
  onNewPhoto: () => void;
}

export function GalleryTab({ onEditPhoto, onNewPhoto }: GalleryTabProps) {
  const { photos, deletePhoto, searchQuery } = useAdmin();

  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [photoToDelete, setPhotoToDelete] = useState<AdminGalleryPhoto | null>(
    null,
  );

  const q = searchQuery.trim().toLowerCase();
  const filtered = photos.filter((p) => {
    const matchesQ =
      !q ||
      p.title.toLowerCase().includes(q) ||
      (p.eventName && p.eventName.toLowerCase().includes(q)) ||
      (p.subtitle && p.subtitle.toLowerCase().includes(q));
    const matchesCat =
      categoryFilter === 'all' || p.category === categoryFilter;
    return matchesQ && matchesCat;
  });

  return (
    <div className="space-y-5 font-sans">
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-white border-[1.5px] border-[#050505] rounded-2xl shadow-[3px_3px_0px_#050505]">
        <div className="flex flex-wrap items-center gap-1.5">
          {['all', 'devfest', 'workshops', 'hackathons', 'community'].map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3.5 py-1.5 rounded-full border-[1.5px] text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-[#050505] text-[#F3F0E8] border-[#050505]'
                    : 'bg-[#FAF9F5] text-[#050505] border-[#050505]/25 hover:border-[#050505]'
                }`}
              >
                {cat}
              </button>
            ),
          )}
        </div>

        <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#575550]">
          {filtered.length} photos
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border-[1.5px] border-[#050505] bg-white p-12 text-center shadow-[4px_4px_0px_#050505]">
          <p className="text-sm font-bold text-[#050505] mb-3">
            No matching gallery photos.
          </p>
          <button
            type="button"
            onClick={onNewPhoto}
            className="px-5 py-2 rounded-full border-[1.5px] border-[#050505] bg-[#050505] text-[#F3F0E8] text-xs font-mono font-bold uppercase tracking-wider shadow-[3px_3px_0px_#4285F4] cursor-pointer"
          >
            + Add Photo
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((photo) => (
            <div
              key={photo.id}
              className="rounded-2xl border-[1.5px] border-[#050505] bg-white overflow-hidden shadow-[4px_4px_0px_#050505] flex flex-col justify-between"
            >
              <div className="relative aspect-[16/10] bg-[#F3F0E8] border-b-[1.5px] border-[#050505]">
                <img
                  src={photo.imageUrl}
                  alt={photo.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-[#050505]/85 text-white">
                    {photo.category}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border border-[#050505] ${
                      photo.isBuiltIn
                        ? 'bg-[#FAF9F5] text-[#575550]'
                        : 'bg-[#CCF6C5] text-[#050505]'
                    }`}
                  >
                    {photo.isBuiltIn ? 'Archive' : 'Live DB'}
                  </span>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-[#050505] truncate">
                    {photo.title}
                  </h4>
                  <p className="text-[11px] font-mono text-[#575550] truncate mt-0.5">
                    {photo.eventName || 'GDG FIEM'} · {photo.date || 'Chapter'}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-[#050505]/10">
                  <a
                    href={photo.imageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-mono font-bold uppercase text-[#050505] hover:text-[#4285F4]"
                  >
                    <span>Open</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>

                  {!photo.isBuiltIn && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEditPhoto(photo)}
                        aria-label={`Edit ${photo.title}`}
                        className="p-1.5 rounded-full border border-[#050505] bg-white hover:bg-[#EAF1FE] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPhotoToDelete(photo)}
                        aria-label={`Delete ${photo.title}`}
                        className="p-1.5 rounded-full border border-[#050505] bg-[#F8D8D8] hover:bg-[#EA4335] hover:text-white cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <DeleteConfirmModal
        isOpen={Boolean(photoToDelete)}
        title="Delete Photo"
        itemName={photoToDelete?.title || ''}
        onCancel={() => setPhotoToDelete(null)}
        onConfirm={() => {
          if (photoToDelete) {
            void deletePhoto(photoToDelete.id);
          }
          setPhotoToDelete(null);
        }}
      />
    </div>
  );
}
