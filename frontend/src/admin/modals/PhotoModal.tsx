import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { GalleryCategory, GalleryItem } from '@/data/gallery';
import { GoogleColor } from '@/data/team';
import { useAdmin } from '../AdminContext';

interface PhotoModalProps {
  isOpen: boolean;
  photoToEdit: GalleryItem | null;
  onClose: () => void;
}

export function PhotoModal({ isOpen, photoToEdit, onClose }: PhotoModalProps) {
  const { createPhoto, updatePhoto } = useAdmin();

  const [imageUrl, setImageUrl] = useState('');
  const [title, setTitle] = useState('');
  const [eventName, setEventName] = useState('');
  const [date, setDate] = useState('');
  const [category, setCategory] =
    useState<Exclude<GalleryCategory, 'all'>>('community');
  const [aspect, setAspect] = useState<GalleryItem['aspect']>('aspect-[4/3]');
  const [accentColor, setAccentColor] = useState<GoogleColor>('blue');
  const [subtitle, setSubtitle] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    if (photoToEdit) {
      setImageUrl(photoToEdit.imageUrl || '');
      setTitle(photoToEdit.title || '');
      setEventName(photoToEdit.eventName || '');
      setDate(photoToEdit.date || '');
      setCategory(photoToEdit.category || 'community');
      setAspect(photoToEdit.aspect || 'aspect-[4/3]');
      setAccentColor(photoToEdit.accentColor || 'blue');
      setSubtitle(photoToEdit.subtitle || '');
    } else {
      setImageUrl('');
      setTitle('');
      setEventName('');
      setDate('');
      setCategory('community');
      setAspect('aspect-[4/3]');
      setAccentColor('blue');
      setSubtitle('');
    }
  }, [photoToEdit, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setErrorMsg('');
    setSaving(true);
    try {
      const payload: Omit<GalleryItem, 'id'> = {
        imageUrl: imageUrl.trim(),
        title: title.trim(),
        eventName: eventName.trim(),
        date: date.trim(),
        category,
        aspect,
        accentColor,
        subtitle: subtitle.trim(),
      };
      if (photoToEdit) {
        await updatePhoto(photoToEdit.id, payload);
      } else {
        await createPhoto(payload);
      }
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save photo.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#050505]/60 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-photo-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-[#FAF9F5] border-[1.5px] border-[#050505] rounded-2xl p-6 text-[#050505] shadow-[6px_6px_0px_#050505] my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-[#050505]/15">
          <h3
            id="admin-photo-modal-title"
            className="font-bold text-lg tracking-tight font-sans text-[#050505]"
          >
            {photoToEdit ? 'Edit Gallery Photo' : 'Add Gallery Photo'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close photo modal"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full border border-[#050505]/20 hover:bg-black/5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {imageUrl.trim() && (
            <div className="w-full h-36 rounded-xl overflow-hidden bg-white border-[1.5px] border-[#050505]">
              <img
                src={imageUrl.trim()}
                alt="Preview"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div>
            <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#575550] mb-1.5">
              Image URL or /images Path *
            </label>
            <input
              type="text"
              required
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://... or /images/gallery/..."
              className="w-full bg-white border-[1.5px] border-[#050505] rounded-xl px-3.5 py-2 text-xs text-[#050505] focus:outline-none font-mono"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#575550] mb-1.5">
                Photo Caption / Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Demo Day Pitch"
                className="w-full bg-white border-[1.5px] border-[#050505] rounded-xl px-3.5 py-2 text-xs text-[#050505] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#575550] mb-1.5">
                Event Name (Card Back)
              </label>
              <input
                type="text"
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
                placeholder="e.g. AMD × GDG Slingshot"
                className="w-full bg-white border-[1.5px] border-[#050505] rounded-xl px-3.5 py-2 text-xs text-[#050505] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#575550] mb-1.5">
                Date Label
              </label>
              <input
                type="text"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder="e.g. APR 2026"
                className="w-full bg-white border-[1.5px] border-[#050505] rounded-xl px-3.5 py-2 text-xs text-[#050505] focus:outline-none font-mono uppercase"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#575550] mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as Exclude<GalleryCategory, 'all'>)
                }
                className="w-full bg-white border-[1.5px] border-[#050505] rounded-xl px-3 py-2 text-xs font-bold text-[#050505] focus:outline-none"
              >
                <option value="devfest">DevFest</option>
                <option value="workshops">Workshops</option>
                <option value="hackathons">Hackathons</option>
                <option value="community">Community</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#575550] mb-1.5">
                Accent Color
              </label>
              <select
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value as GoogleColor)}
                className="w-full bg-white border-[1.5px] border-[#050505] rounded-xl px-3 py-2 text-xs font-bold text-[#050505] focus:outline-none"
              >
                <option value="blue">Blue</option>
                <option value="red">Red</option>
                <option value="yellow">Yellow</option>
                <option value="green">Green</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#575550] mb-1.5">
              Aspect Ratio
            </label>
            <select
              value={aspect}
              onChange={(e) =>
                setAspect(e.target.value as GalleryItem['aspect'])
              }
              className="w-full bg-white border-[1.5px] border-[#050505] rounded-xl px-3.5 py-2 text-xs font-mono text-[#050505] focus:outline-none"
            >
              <option value="aspect-[4/3]">Landscape (4:3)</option>
              <option value="aspect-[16/9]">Widescreen (16:9)</option>
              <option value="aspect-[3/4]">Portrait (3:4)</option>
              <option value="aspect-square">Square (1:1)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#575550] mb-1.5">
              Lightbox Description (optional)
            </label>
            <textarea
              rows={2}
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Moment details shown in lightbox..."
              className="w-full bg-white border-[1.5px] border-[#050505] rounded-xl p-3 text-xs text-[#050505] focus:outline-none"
            />
          </div>

          {errorMsg && (
            <p role="alert" className="text-xs font-bold text-[#EA4335]">
              {errorMsg}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#050505]/15">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full border-[1.5px] border-[#050505] bg-white text-xs font-mono font-bold uppercase tracking-wider text-[#050505] hover:bg-black/5 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-full border-[1.5px] border-[#050505] bg-[#34A853] text-white text-xs font-mono font-bold uppercase tracking-wider shadow-[3px_3px_0px_#050505] hover:brightness-95 disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Saving…' : photoToEdit ? 'Save Photo' : 'Publish Photo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
