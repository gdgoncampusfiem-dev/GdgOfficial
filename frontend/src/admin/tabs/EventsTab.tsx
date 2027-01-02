import React, { useState } from 'react';
import {
  Calendar,
  Edit3,
  ExternalLink,
  Eye,
  FileEdit,
  Trash2,
} from 'lucide-react';
import { useAdmin } from '../AdminContext';
import { AdminEvent } from '../types';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal';

interface EventsTabProps {
  onEditEvent: (event: AdminEvent) => void;
  onNewEvent: () => void;
}

const safeHref = (raw?: string): string => {
  if (!raw) return '#';
  try {
    const u = new URL(raw);
    return u.protocol === 'http:' || u.protocol === 'https:' ? raw : '#';
  } catch {
    return '#';
  }
};

export function EventsTab({ onEditEvent, onNewEvent }: EventsTabProps) {
  const { events, toggleEventStatus, deleteEvent, searchQuery } = useAdmin();

  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [eventToDelete, setEventToDelete] = useState<AdminEvent | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const q = searchQuery.trim().toLowerCase();
  const filtered = events.filter((ev) => {
    const matchesQ =
      !q ||
      ev.title.toLowerCase().includes(q) ||
      ev.description.toLowerCase().includes(q) ||
      ev.url.toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'all' || ev.status === statusFilter;
    return matchesQ && matchesStatus;
  });

  const handleToggle = async (ev: AdminEvent) => {
    if (ev.status === 'draft' && !ev.date) {
      onEditEvent(ev);
      return;
    }
    setBusyId(ev._id);
    try {
      await toggleEventStatus(ev);
    } catch {
      // Toast shown by AdminContext
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5 font-sans">
      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-white border-[1.5px] border-[#050505] rounded-2xl shadow-[3px_3px_0px_#050505]">
        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'published', 'draft'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3.5 py-1.5 rounded-full border-[1.5px] text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
                statusFilter === tab
                  ? 'bg-[#050505] text-[#F3F0E8] border-[#050505]'
                  : 'bg-[#FAF9F5] text-[#050505] border-[#050505]/25 hover:border-[#050505]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#575550]">
          {filtered.length} events
        </span>
      </div>

      {/* Events List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border-[1.5px] border-[#050505] bg-white p-12 text-center shadow-[4px_4px_0px_#050505]">
          <p className="text-sm font-bold text-[#050505] mb-3">
            No matching events found.
          </p>
          <button
            type="button"
            onClick={onNewEvent}
            className="px-5 py-2 rounded-full border-[1.5px] border-[#050505] bg-[#050505] text-[#F3F0E8] text-xs font-mono font-bold uppercase tracking-wider shadow-[3px_3px_0px_#4285F4] cursor-pointer"
          >
            + Add Event
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filtered.map((ev) => {
            const isBusy = busyId === ev._id;
            return (
              <div
                key={ev._id}
                className="rounded-2xl border-[1.5px] border-[#050505] bg-white p-4 sm:p-5 shadow-[4px_4px_0px_#050505] flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4 min-w-0">
                  {ev.image && (
                    <img
                      src={ev.image}
                      alt=""
                      loading="lazy"
                      className="w-20 h-14 rounded-xl object-cover border-[1.5px] border-[#050505] shrink-0 hidden sm:block bg-[#F3F0E8]"
                    />
                  )}
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border border-[#050505] ${
                          ev.status === 'published'
                            ? 'bg-[#CCF6C5] text-[#050505]'
                            : 'bg-[#FFE7A5] text-[#050505]'
                        }`}
                      >
                        {ev.status}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#575550]">
                        <Calendar className="w-3 h-3 text-[#4285F4]" />
                        {ev.date || 'No date set'}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-[#050505] truncate">
                      {ev.title}
                    </h3>

                    {ev.description && (
                      <p className="text-xs text-[#575550] line-clamp-1 font-light">
                        {ev.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleToggle(ev)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border-[1.5px] border-[#050505] text-[11px] font-mono font-bold uppercase tracking-wider shadow-[2px_2px_0px_#050505] cursor-pointer disabled:opacity-50 ${
                      ev.status === 'published'
                        ? 'bg-[#FFE7A5] text-[#050505]'
                        : 'bg-[#34A853] text-white'
                    }`}
                  >
                    {ev.status === 'published' ? (
                      <>
                        <FileEdit className="w-3.5 h-3.5" />
                        <span>Unpublish</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Publish</span>
                      </>
                    )}
                  </button>

                  <a
                    href={safeHref(ev.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${ev.title} page`}
                    className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-full border-[1.5px] border-[#050505] bg-[#FAF9F5] text-[#050505] hover:bg-[#050505] hover:text-white transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  <button
                    type="button"
                    onClick={() => onEditEvent(ev)}
                    aria-label={`Edit ${ev.title}`}
                    className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-full border-[1.5px] border-[#050505] bg-white text-[#050505] hover:bg-[#EAF1FE] transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => setEventToDelete(ev)}
                    aria-label={`Delete ${ev.title}`}
                    className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-full border-[1.5px] border-[#050505] bg-[#F8D8D8] text-[#050505] hover:bg-[#EA4335] hover:text-white transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <DeleteConfirmModal
        isOpen={Boolean(eventToDelete)}
        title="Delete Event"
        itemName={eventToDelete?.title || ''}
        onCancel={() => setEventToDelete(null)}
        onConfirm={() => {
          if (eventToDelete) {
            void deleteEvent(eventToDelete._id);
          }
          setEventToDelete(null);
        }}
      />
    </div>
  );
}
