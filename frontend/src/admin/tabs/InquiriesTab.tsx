import React, { useState } from 'react';
import { Building2, ExternalLink, Send, Trash2 } from 'lucide-react';
import { useAdmin } from '../AdminContext';
import { AdminInquiry, InquiryStatus } from '../types';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal';

const STATUS_BADGE: Record<InquiryStatus, string> = {
  NEW: 'bg-[#FFF7E0] text-[#050505]',
  UNDER_REVIEW: 'bg-[#EAF1FE] text-[#050505]',
  CONTACTED: 'bg-[#E9F9EE] text-[#050505]',
  CONFIRMED: 'bg-[#34A853] text-white',
  DECLINED: 'bg-[#F8D8D8] text-[#050505]',
};

const safeHref = (raw?: string): string | null => {
  if (!raw) return null;
  try {
    const u = new URL(raw);
    return u.protocol === 'http:' || u.protocol === 'https:' ? raw : null;
  } catch {
    return null;
  }
};

export function InquiriesTab() {
  const { inquiries, updateInquiry, deleteInquiry, searchQuery } = useAdmin();

  const [statusFilter, setStatusFilter] = useState<'all' | InquiryStatus>('all');
  const [inquiryToDelete, setInquiryToDelete] = useState<AdminInquiry | null>(
    null,
  );
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [tempNote, setTempNote] = useState('');

  const q = searchQuery.trim().toLowerCase();
  const filtered = inquiries.filter((inq) => {
    const matchesQ =
      !q ||
      inq.organization.toLowerCase().includes(q) ||
      inq.organizationType.toLowerCase().includes(q) ||
      inq.email.toLowerCase().includes(q) ||
      inq.referenceId.toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'all' || inq.status === statusFilter;
    return matchesQ && matchesStatus;
  });

  return (
    <div className="space-y-5 font-sans">
      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-white border-[1.5px] border-[#050505] rounded-2xl shadow-[3px_3px_0px_#050505]">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              'all',
              'NEW',
              'UNDER_REVIEW',
              'CONTACTED',
              'CONFIRMED',
              'DECLINED',
            ] as const
          ).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-full border-[1.5px] text-[11px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#050505] text-[#F3F0E8] border-[#050505]'
                  : 'bg-[#FAF9F5] text-[#050505] border-[#050505]/25 hover:border-[#050505]'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>

        <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#575550]">
          {filtered.length} inquiries
        </span>
      </div>

      {/* Inquiries List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border-[1.5px] border-[#050505] bg-white p-12 text-center shadow-[4px_4px_0px_#050505]">
          <p className="text-sm font-bold text-[#050505]">
            No sponsor inquiries found.
          </p>
          <p className="text-xs text-[#575550] mt-1">
            Form submissions from /sponsors are stored here alongside Google Sheets.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filtered.map((inq) => {
            const safeSite = safeHref(inq.website);
            return (
              <div
                key={inq._id}
                className="rounded-2xl border-[1.5px] border-[#050505] bg-white p-5 shadow-[4px_4px_0px_#050505] space-y-3.5"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full border-[1.5px] border-[#050505] bg-[#EAF1FE] flex items-center justify-center shrink-0">
                      <Building2 className="w-4 h-4 text-[#050505]" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-[#050505] truncate">
                          {inq.organization}
                        </h3>
                        <span className="px-2 py-0.5 rounded-full border border-[#050505] bg-[#F3F0E8] text-[10px] font-mono font-bold uppercase text-[#050505]">
                          {inq.referenceId}
                        </span>
                      </div>
                      <p className="text-xs text-[#575550] mt-0.5 break-all">
                        {inq.organizationType} · {inq.email} · {inq.phone}
                      </p>
                      {safeSite && (
                        <a
                          href={safeSite}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-mono text-[#4285F4] hover:underline mt-1"
                        >
                          <span>{safeSite}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      aria-label={`Status for ${inq.organization}`}
                      value={inq.status}
                      onChange={(e) =>
                        void updateInquiry(inq._id, {
                          status: e.target.value as InquiryStatus,
                        })
                      }
                      className={`border-[1.5px] border-[#050505] text-xs font-mono font-bold uppercase rounded-full px-3 py-1.5 focus:outline-none cursor-pointer ${STATUS_BADGE[inq.status]}`}
                    >
                      <option value="NEW">New</option>
                      <option value="UNDER_REVIEW">Under Review</option>
                      <option value="CONTACTED">Contacted</option>
                      <option value="CONFIRMED">Confirmed</option>
                      <option value="DECLINED">Declined</option>
                    </select>

                    <a
                      href={`mailto:${inq.email}?subject=GDG on Campus FIEM Partnership (${inq.referenceId})`}
                      title="Reply via email"
                      aria-label={`Email ${inq.organization}`}
                      className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-full border-[1.5px] border-[#050505] bg-[#FAF9F5] text-[#050505] hover:bg-[#050505] hover:text-white transition-colors"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </a>

                    <button
                      type="button"
                      onClick={() => setInquiryToDelete(inq)}
                      title="Delete inquiry"
                      aria-label={`Delete inquiry from ${inq.organization}`}
                      className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-full border-[1.5px] border-[#050505] bg-[#F8D8D8] text-[#050505] hover:bg-[#EA4335] hover:text-white transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Internal Note */}
                <div className="pt-3 border-t border-[#050505]/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                  {editingNoteId === inq._id ? (
                    <div className="flex flex-wrap items-center gap-2 w-full">
                      <input
                        type="text"
                        value={tempNote}
                        onChange={(e) => setTempNote(e.target.value)}
                        placeholder="Add follow-up note..."
                        className="flex-1 min-w-[180px] bg-[#FAF9F5] border-[1.5px] border-[#050505] rounded-full px-3.5 py-1.5 text-xs text-[#050505]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          void updateInquiry(inq._id, { internalNote: tempNote });
                          setEditingNoteId(null);
                        }}
                        className="px-3.5 py-1.5 rounded-full border-[1.5px] border-[#050505] bg-[#050505] text-white text-[11px] font-mono font-bold uppercase cursor-pointer"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingNoteId(null)}
                        className="px-3 py-1.5 rounded-full border border-[#050505]/25 text-[11px] font-mono text-[#575550] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNoteId(inq._id);
                        setTempNote(inq.internalNote || '');
                      }}
                      className="text-left text-xs text-[#575550] hover:text-[#050505] font-mono cursor-pointer"
                    >
                      Note: {inq.internalNote || 'Click to add internal follow-up note'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <DeleteConfirmModal
        isOpen={Boolean(inquiryToDelete)}
        title="Delete Inquiry"
        itemName={inquiryToDelete?.organization || ''}
        onCancel={() => setInquiryToDelete(null)}
        onConfirm={() => {
          if (inquiryToDelete) {
            void deleteInquiry(inquiryToDelete._id);
          }
          setInquiryToDelete(null);
        }}
      />
    </div>
  );
}
