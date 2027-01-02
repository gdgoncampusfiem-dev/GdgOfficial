import React, { useEffect, useState } from 'react';
import { Loader2, Sparkles, X } from 'lucide-react';
import { AdminEvent, EventInput, EventPublishStatus } from '../types';
import { useAdmin } from '../AdminContext';

interface EventModalProps {
  isOpen: boolean;
  eventToEdit: AdminEvent | null;
  onClose: () => void;
}

export function EventModal({ isOpen, eventToEdit, onClose }: EventModalProps) {
  const { createEvent, updateEvent, scrapeEventUrl, triggerToast } = useAdmin();

  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [date, setDate] = useState('');
  const [status, setStatus] = useState<EventPublishStatus>('published');
  const [scraping, setScraping] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    if (eventToEdit) {
      setUrl(eventToEdit.url || '');
      setTitle(eventToEdit.title || '');
      setDescription(eventToEdit.description || '');
      setImage(eventToEdit.image || '');
      setDate(eventToEdit.date || '');
      setStatus(eventToEdit.status || 'draft');
    } else {
      setUrl('');
      setTitle('');
      setDescription('');
      setImage('');
      setDate('');
      setStatus('published');
    }
  }, [eventToEdit, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleInspectUrl = async () => {
    if (!url.trim()) {
      setErrorMsg('Enter the event URL first so we can fetch its metadata.');
      return;
    }
    setErrorMsg('');
    setScraping(true);
    try {
      const meta = await scrapeEventUrl(url.trim());
      if (meta.title && meta.title !== 'Untitled Event') setTitle(meta.title);
      if (meta.description) setDescription(meta.description);
      if (meta.image) setImage(meta.image);
      if (meta.date) setDate(meta.date);
      triggerToast('Fetched event details from URL');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to fetch event URL.',
      );
    } finally {
      setScraping(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setErrorMsg('');

    const trimmedUrl = url.trim();
    if (!trimmedUrl) {
      setErrorMsg('Event registration or GDG page URL is required.');
      return;
    }
    if (status === 'published' && !date.trim()) {
      setErrorMsg('Happening date is required when publishing an event.');
      return;
    }

    const payload: EventInput = {
      url: trimmedUrl,
      title: title.trim() || undefined,
      description: description.trim() || undefined,
      image: image.trim() || undefined,
      date: date.trim(),
      status,
    };

    setSaving(true);
    try {
      if (eventToEdit) {
        await updateEvent(eventToEdit._id, payload);
      } else {
        await createEvent(payload);
      }
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save event.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#050505]/60 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-event-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-[#FAF9F5] border-[1.5px] border-[#050505] rounded-2xl p-6 text-[#050505] shadow-[6px_6px_0px_#050505] my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-[#050505]/15">
          <h3
            id="admin-event-modal-title"
            className="font-bold text-lg tracking-tight font-sans text-[#050505]"
          >
            {eventToEdit ? 'Edit Event' : 'Add Event'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close event modal"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full border border-[#050505]/20 hover:bg-black/5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#575550] mb-1.5">
              Event URL *
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://gdg.community.dev/events/details/..."
                className="flex-1 bg-white border-[1.5px] border-[#050505] rounded-xl px-3.5 py-2 text-xs text-[#050505] focus:outline-none font-mono"
              />
              <button
                type="button"
                disabled={scraping}
                onClick={handleInspectUrl}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-[1.5px] border-[#050505] bg-[#FFF7E0] text-[#050505] text-xs font-mono font-bold uppercase tracking-wider shadow-[2px_2px_0px_#050505] hover:bg-[#F9AB00] transition-colors disabled:opacity-50 cursor-pointer shrink-0"
              >
                {scraping ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>Auto-Fill</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#575550] mb-1.5">
                Happening Date {status === 'published' ? '*' : ''}
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-white border-[1.5px] border-[#050505] rounded-xl px-3.5 py-2 text-xs text-[#050505] focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#575550] mb-1.5">
                Publish Status
              </label>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as EventPublishStatus)
                }
                className="w-full bg-white border-[1.5px] border-[#050505] rounded-xl px-3.5 py-2 text-xs font-bold text-[#050505] focus:outline-none"
              >
                <option value="published">Published (Live on / & /events)</option>
                <option value="draft">Draft (Hidden)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#575550] mb-1.5">
              Event Title (optional if Auto-Filled)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. CloudCraft FIEM"
              className="w-full bg-white border-[1.5px] border-[#050505] rounded-xl px-3.5 py-2 text-xs text-[#050505] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#575550] mb-1.5">
              Cover Image URL (optional)
            </label>
            <input
              type="text"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="https://... or /images/gallery/..."
              className="w-full bg-white border-[1.5px] border-[#050505] rounded-xl px-3.5 py-2 text-xs text-[#050505] focus:outline-none font-mono"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#575550] mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short event summary..."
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
              className="px-5 py-2 rounded-full border-[1.5px] border-[#050505] bg-[#4285F4] text-white text-xs font-mono font-bold uppercase tracking-wider shadow-[3px_3px_0px_#050505] hover:brightness-95 disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Saving…' : eventToEdit ? 'Update Event' : 'Save Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
