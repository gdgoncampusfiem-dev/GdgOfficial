import React from 'react';
import { Menu, Plus, RefreshCw, Search, X } from 'lucide-react';
import { useAdmin } from '../AdminContext';

interface AdminHeaderProps {
  onOpenMobileMenu: () => void;
  onOpenCreateModal?: () => void;
}

export function AdminHeader({
  onOpenMobileMenu,
  onOpenCreateModal,
}: AdminHeaderProps) {
  const { activeTab, searchQuery, setSearchQuery, loadingData, reloadAll } =
    useAdmin();

  const meta = (() => {
    switch (activeTab) {
      case 'dashboard':
        return { title: 'Dashboard', sub: 'Overview', buttonLabel: null };
      case 'events':
        return { title: 'Events', sub: 'MongoDB Events', buttonLabel: 'Add Event' };
      case 'inquiries':
        return { title: 'Sponsor Inquiries', sub: '/sponsors Submissions', buttonLabel: null };
      case 'gallery':
        return { title: 'Gallery', sub: '/gallery Photos', buttonLabel: 'Add Photo' };
      case 'team':
        return { title: 'Team Roster', sub: '/teams Members', buttonLabel: 'Add Member' };
      case 'domains':
        return { title: 'Domains', sub: '/domains Copy & Stack', buttonLabel: null };
      case 'stats':
        return { title: 'Homepage Metrics', sub: 'About Stats', buttonLabel: null };
    }
  })();

  const showSearch = ['events', 'inquiries', 'gallery', 'team'].includes(
    activeTab,
  );

  return (
    <header className="sticky top-0 z-20 bg-[#FAF9F5]/95 backdrop-blur-md border-b-[1.5px] border-[#050505] px-4 sm:px-6 md:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open admin navigation"
          className="lg:hidden min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full border-[1.5px] border-[#050505] bg-white text-[#050505] shadow-[2px_2px_0px_#050505] cursor-pointer"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#575550]">
          <span className="font-bold text-[#050505]">{meta.title}</span>
          <span aria-hidden="true">/</span>
          <span className="hidden sm:inline">{meta.sub}</span>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        {showSearch && (
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#575550]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search…"
              aria-label={`Search ${meta.title}`}
              className="w-36 sm:w-56 bg-white border-[1.5px] border-[#050505] rounded-full pl-8 pr-7 py-1.5 text-xs text-[#050505] placeholder:text-[#575550]/60 focus:outline-none shadow-[2px_2px_0px_#050505]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#575550] hover:text-[#050505] cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={() => void reloadAll()}
          disabled={loadingData}
          aria-label="Refresh admin data"
          title="Refresh data"
          className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full border-[1.5px] border-[#050505] bg-white text-[#050505] shadow-[2px_2px_0px_#050505] hover:bg-[#050505] hover:text-white transition-colors disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`}
          />
        </button>

        {meta.buttonLabel && onOpenCreateModal && (
          <button
            type="button"
            onClick={onOpenCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border-[1.5px] border-[#050505] bg-[#050505] text-[#F3F0E8] text-xs font-mono font-bold uppercase tracking-wider shadow-[3px_3px_0px_#4285F4] hover:-translate-x-[1px] hover:-translate-y-[1px] transition-transform cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{meta.buttonLabel}</span>
          </button>
        )}
      </div>
    </header>
  );
}
