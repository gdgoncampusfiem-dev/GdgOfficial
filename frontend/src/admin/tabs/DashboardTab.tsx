import React from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  BarChart3,
  Calendar,
  Image as ImageIcon,
  Layers,
  Mail,
  Plus,
  Users,
} from 'lucide-react';
import { useAdmin } from '../AdminContext';

interface DashboardTabProps {
  onOpenEventModal: () => void;
  onOpenPhotoModal: () => void;
  onOpenTeamModal: () => void;
}

export function DashboardTab({
  onOpenEventModal,
  onOpenPhotoModal,
  onOpenTeamModal,
}: DashboardTabProps) {
  const {
    events,
    photos,
    teamMembers,
    inquiries,
    domains,
    stats,
    setActiveTab,
    loadError,
    reloadAll,
  } = useAdmin();

  const publishedCount = events.filter((e) => e.status === 'published').length;
  const draftCount = events.filter((e) => e.status === 'draft').length;
  const newInquiriesCount = inquiries.filter((i) => i.status === 'NEW').length;

  return (
    <div className="space-y-8 pb-12 font-sans">
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-[1.5px] border-[#050505]/15 pb-6">
        <div>
          <span className="inline-block py-1 px-3 rounded-full border-[1.5px] border-[#050505] bg-white text-[#050505] text-[10px] font-mono font-bold uppercase tracking-[0.18em] shadow-[2px_2px_0px_#050505] mb-3">
            GDG on Campus FIEM
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#050505] leading-none">
            <span className="subheading-words font-light">Chapter </span>
            <span className="subheading-last font-bold">Dashboard</span>
          </h1>
          <p className="text-sm text-[#575550] mt-2 max-w-2xl font-light">
            Manage live events, sponsorship inquiries, gallery additions, team roster, domains, and homepage metrics.
          </p>
        </div>

        <Link
          href="/events"
          target="_blank"
          rel="noopener noreferrer"
          className="self-start sm:self-end inline-flex items-center gap-1.5 px-4 py-2 rounded-full border-[1.5px] border-[#050505] bg-white text-xs font-mono font-bold uppercase tracking-wider text-[#050505] shadow-[3px_3px_0px_#050505] hover:bg-[#050505] hover:text-[#F3F0E8] hover:shadow-[4px_4px_0px_#4285F4] transition-all"
        >
          <span>Public Events Page</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {loadError && (
        <div
          role="alert"
          className="rounded-2xl border-[1.5px] border-[#050505] bg-[#F8D8D8] p-5 shadow-[4px_4px_0px_#050505] flex flex-wrap items-center justify-between gap-4"
        >
          <div>
            <p className="text-sm font-bold text-[#050505]">
              Backend Database Unavailable
            </p>
            <p className="text-xs text-[#575550] mt-0.5">{loadError}</p>
          </div>
          <button
            type="button"
            onClick={() => void reloadAll()}
            className="px-4 py-2 rounded-full border-[1.5px] border-[#050505] bg-white text-xs font-mono font-bold uppercase tracking-wider text-[#050505] shadow-[2px_2px_0px_#050505] cursor-pointer"
          >
            Retry Connection
          </button>
        </div>
      )}

      {/* Live Inventory Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => setActiveTab('events')}
          className="text-left rounded-2xl border-[1.5px] border-[#050505] bg-[#EAF1FE] p-5 shadow-[4px_4px_0px_#050505] hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[5px_5px_0px_#4285F4] transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#575550]">
              Events (DB)
            </span>
            <Calendar className="w-4 h-4 text-[#4285F4]" />
          </div>
          <div className="text-3xl font-bold text-[#050505] tabular-nums">
            {events.length}
          </div>
          <p className="text-xs text-[#575550] mt-1 font-mono">
            {publishedCount} published · {draftCount} drafts
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('inquiries')}
          className="text-left rounded-2xl border-[1.5px] border-[#050505] bg-[#E9F9EE] p-5 shadow-[4px_4px_0px_#050505] hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[5px_5px_0px_#34A853] transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#575550]">
              Sponsor Inquiries
            </span>
            <Mail className="w-4 h-4 text-[#34A853]" />
          </div>
          <div className="text-3xl font-bold text-[#050505] tabular-nums">
            {inquiries.length}
          </div>
          <p className="text-xs text-[#575550] mt-1 font-mono">
            {newInquiriesCount} awaiting review
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('gallery')}
          className="text-left rounded-2xl border-[1.5px] border-[#050505] bg-[#FFF7E0] p-5 shadow-[4px_4px_0px_#050505] hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[5px_5px_0px_#F9AB00] transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#575550]">
              Gallery Photos
            </span>
            <ImageIcon className="w-4 h-4 text-[#D98200]" />
          </div>
          <div className="text-3xl font-bold text-[#050505] tabular-nums">
            {photos.length}
          </div>
          <p className="text-xs text-[#575550] mt-1 font-mono">
            {photos.filter((p) => !p.isBuiltIn).length} added live ·{' '}
            {photos.filter((p) => p.isBuiltIn).length} archive
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('team')}
          className="text-left rounded-2xl border-[1.5px] border-[#050505] bg-[#FCECEB] p-5 shadow-[4px_4px_0px_#050505] hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[5px_5px_0px_#EA4335] transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#575550]">
              Team Roster
            </span>
            <Users className="w-4 h-4 text-[#EA4335]" />
          </div>
          <div className="text-3xl font-bold text-[#050505] tabular-nums">
            {teamMembers.length}
          </div>
          <p className="text-xs text-[#575550] mt-1 font-mono">
            {domains.length} tracks · {stats.length} home metrics
          </p>
        </button>
      </div>

      {/* Quick Actions */}
      <div className="rounded-2xl border-[1.5px] border-[#050505] bg-white p-5 shadow-[4px_4px_0px_#050505]">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-[#050505]">
            Quick Actions
          </h2>
          <span className="text-[11px] font-mono text-[#575550]">
            Direct database sync
          </span>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onOpenEventModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border-[1.5px] border-[#050505] bg-[#050505] text-[#F3F0E8] text-xs font-mono font-bold uppercase tracking-wider shadow-[3px_3px_0px_#4285F4] hover:-translate-x-[1px] hover:-translate-y-[1px] transition-transform cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Event</span>
          </button>

          <button
            type="button"
            onClick={onOpenPhotoModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border-[1.5px] border-[#050505] bg-white text-[#050505] text-xs font-mono font-bold uppercase tracking-wider shadow-[3px_3px_0px_#050505] hover:bg-[#050505] hover:text-[#F3F0E8] transition-colors cursor-pointer"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Add Gallery Photo</span>
          </button>

          <button
            type="button"
            onClick={onOpenTeamModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border-[1.5px] border-[#050505] bg-white text-[#050505] text-xs font-mono font-bold uppercase tracking-wider shadow-[3px_3px_0px_#050505] hover:bg-[#050505] hover:text-[#F3F0E8] transition-colors cursor-pointer"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Add Team Member</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('domains')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border-[1.5px] border-[#050505] bg-white text-[#050505] text-xs font-mono font-bold uppercase tracking-wider shadow-[3px_3px_0px_#050505] hover:bg-[#050505] hover:text-[#F3F0E8] transition-colors cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Edit Domains</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('stats')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border-[1.5px] border-[#050505] bg-white text-[#050505] text-xs font-mono font-bold uppercase tracking-wider shadow-[3px_3px_0px_#050505] hover:bg-[#050505] hover:text-[#F3F0E8] transition-colors cursor-pointer"
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Edit Metrics</span>
          </button>
        </div>
      </div>

      {/* Live Previews: Recent DB Events + Recent Inquiries */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border-[1.5px] border-[#050505] bg-white p-5 shadow-[4px_4px_0px_#050505] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#050505]/10">
              <h2 className="text-sm font-bold text-[#050505]">
                Latest MongoDB Events
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab('events')}
                className="text-xs font-mono font-bold uppercase tracking-wider text-[#4285F4] hover:underline cursor-pointer"
              >
                Manage All →
              </button>
            </div>

            {events.length === 0 ? (
              <p className="text-xs text-[#575550] py-6 text-center">
                No events stored in MongoDB yet. Click &ldquo;Add Event&rdquo; to publish one.
              </p>
            ) : (
              <div className="space-y-3">
                {events.slice(0, 4).map((ev) => (
                  <div
                    key={ev._id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[#050505]/15 bg-[#FAF9F5]"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#050505] truncate">
                        {ev.title}
                      </p>
                      <p className="text-[11px] font-mono text-[#575550] mt-0.5">
                        {ev.date || 'Date TBA'}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border border-[#050505] shrink-0 ${
                        ev.status === 'published'
                          ? 'bg-[#CCF6C5] text-[#050505]'
                          : 'bg-[#FFE7A5] text-[#050505]'
                      }`}
                    >
                      {ev.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border-[1.5px] border-[#050505] bg-white p-5 shadow-[4px_4px_0px_#050505] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#050505]/10">
              <h2 className="text-sm font-bold text-[#050505]">
                Latest Sponsor Inquiries
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab('inquiries')}
                className="text-xs font-mono font-bold uppercase tracking-wider text-[#34A853] hover:underline cursor-pointer"
              >
                View All →
              </button>
            </div>

            {inquiries.length === 0 ? (
              <p className="text-xs text-[#575550] py-6 text-center">
                No inquiries recorded yet. Submissions from /sponsors appear here automatically.
              </p>
            ) : (
              <div className="space-y-3">
                {inquiries.slice(0, 4).map((inq) => (
                  <div
                    key={inq._id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[#050505]/15 bg-[#FAF9F5]"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#050505] truncate">
                        {inq.organization}
                      </p>
                      <p className="text-[11px] font-mono text-[#575550] truncate mt-0.5">
                        {inq.organizationType} · {inq.email}
                      </p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border border-[#050505] bg-white text-[#050505] shrink-0">
                      {inq.status.replace('_', ' ')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
