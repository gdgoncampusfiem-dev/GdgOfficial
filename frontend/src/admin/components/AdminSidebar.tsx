import React, { useEffect } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  Calendar,
  Image as ImageIcon,
  Users,
  Layers,
  Mail,
  BarChart3,
  ArrowUpRight,
  LogOut,
  X,
} from 'lucide-react';
import { useAdmin } from '../AdminContext';
import { AdminTab } from '../types';
import { ChapterLogo } from '@/components/ui/ChapterLogo';
import { cn } from '@/utils/cn';

interface NavGroup {
  title: string;
  items: {
    id: AdminTab;
    label: string;
    icon: React.ElementType;
    badge?: string | number;
  }[];
}

interface AdminSidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function SidebarContent({ onSelectTab }: { onSelectTab?: () => void }) {
  const {
    activeTab,
    setActiveTab,
    events,
    photos,
    teamMembers,
    inquiries,
    coreEmail,
    logout,
  } = useAdmin();

  const newInquiriesCount = inquiries.filter((i) => i.status === 'NEW').length;

  const groups: NavGroup[] = [
    {
      title: 'Overview',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'events', label: 'Events', icon: Calendar, badge: events.length },
        {
          id: 'inquiries',
          label: 'Sponsor Inquiries',
          icon: Mail,
          badge: newInquiriesCount > 0 ? `${newInquiriesCount} new` : inquiries.length,
        },
      ],
    },
    {
      title: 'Chapter Pages',
      items: [
        { id: 'gallery', label: 'Gallery', icon: ImageIcon, badge: photos.length },
        { id: 'team', label: 'Team Roster', icon: Users, badge: teamMembers.length },
        { id: 'domains', label: 'Domains', icon: Layers },
        { id: 'stats', label: 'Homepage Metrics', icon: BarChart3 },
      ],
    },
  ];

  const handleSelect = (tab: AdminTab) => {
    setActiveTab(tab);
    onSelectTab?.();
  };

  return (
    <div className="flex flex-col justify-between h-full">
      <div>
        <div className="px-4 py-4 border-b-[1.5px] border-[#050505] flex flex-col gap-1.5 bg-[#F3F0E8]">
          <ChapterLogo variant="light" className="h-8 w-auto" />
          <span className="inline-block self-start px-2.5 py-0.5 rounded-full border border-[#050505] bg-white text-[10px] font-mono font-bold uppercase tracking-widest text-[#050505]">
            Core Control Panel
          </span>
        </div>

        <nav aria-label="Admin sections" className="p-3.5 space-y-5">
          {groups.map((group) => (
            <div key={group.title} className="space-y-1.5">
              <span className="px-3 text-[10px] font-mono font-bold uppercase tracking-[0.16em] text-[#575550]">
                {group.title}
              </span>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item.id)}
                      className={cn(
                        'w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-left cursor-pointer border-[1.5px]',
                        isActive
                          ? 'bg-[#050505] text-[#F3F0E8] border-[#050505] shadow-[3px_3px_0px_#4285F4]'
                          : 'bg-transparent text-[#050505] border-transparent hover:bg-white hover:border-[#050505]/25',
                      )}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={cn(
                            'w-4 h-4 shrink-0',
                            isActive ? 'text-[#57CAFF]' : 'text-[#575550]',
                          )}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge !== undefined && (
                        <span
                          className={cn(
                            'px-2 py-0.5 rounded-full text-[10px] font-mono font-bold shrink-0',
                            isActive
                              ? 'bg-white/15 text-white'
                              : 'bg-[#F3F0E8] text-[#050505] border border-[#050505]/20',
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      <div className="p-3.5 border-t-[1.5px] border-[#050505] bg-[#F3F0E8]/60 space-y-2">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-between px-3.5 py-2 rounded-full border-[1.5px] border-[#050505] bg-white text-xs font-bold text-[#050505] shadow-[2px_2px_0px_#050505] hover:bg-[#050505] hover:text-[#F3F0E8] transition-colors"
        >
          <span>View Public Site</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>

        <div className="flex items-center justify-between gap-2 pt-2 px-1">
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-[#050505] truncate">
              {coreEmail || 'Core Team'}
            </p>
            <p className="text-[10px] font-mono uppercase tracking-wider text-[#575550]">
              Authenticated
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            title="Sign Out"
            aria-label="Sign out of Core Team admin"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full border-[1.5px] border-[#050505] bg-[#F8D8D8] text-[#050505] hover:bg-[#EA4335] hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminSidebar({ mobileOpen, onCloseMobile }: AdminSidebarProps) {
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen, onCloseMobile]);

  return (
    <>
      {/* Desktop Sticky Rail */}
      <aside className="hidden lg:flex w-64 flex-shrink-0 bg-[#FAF9F5] border-r-[1.5px] border-[#050505] flex-col h-screen sticky top-0 z-30 select-none">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation"
          className="fixed inset-0 z-[90] lg:hidden flex"
        >
          <div
            className="fixed inset-0 bg-[#050505]/60 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-[#FAF9F5] border-r-[1.5px] border-[#050505] h-full overflow-y-auto shadow-[6px_0px_0px_#050505]">
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="absolute top-3 right-3 z-20 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full border-[1.5px] border-[#050505] bg-white text-[#050505]"
            >
              <X className="w-4 h-4" />
            </button>
            <SidebarContent onSelectTab={onCloseMobile} />
          </aside>
        </div>
      )}
    </>
  );
}
