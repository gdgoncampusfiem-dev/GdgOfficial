import React, { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { ArrowLeft, Lock } from 'lucide-react';
import { AdminProvider, useAdmin } from './AdminContext';
import { AdminSidebar } from './components/AdminSidebar';
import { AdminHeader } from './components/AdminHeader';
import { ToastNotification } from './components/ToastNotification';
import { ChapterLogo } from '@/components/ui/ChapterLogo';

// Tabs (only features actually kept in the site)
import { DashboardTab } from './tabs/DashboardTab';
import { EventsTab } from './tabs/EventsTab';
import { InquiriesTab } from './tabs/InquiriesTab';
import { GalleryTab } from './tabs/GalleryTab';
import { TeamTab } from './tabs/TeamTab';
import { DomainsTab } from './tabs/DomainsTab';
import { StatsTab } from './tabs/StatsTab';

// Modals
import { EventModal } from './modals/EventModal';
import { PhotoModal } from './modals/PhotoModal';
import { TeamModal } from './modals/TeamModal';

import { AdminEvent, AdminGalleryPhoto, AdminTeamMember } from './types';

function AdminLoginGate() {
  const { login } = useAdmin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg('');
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to sign in right now.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F0E8] text-[#050505] font-sans flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md bg-[#FAF9F5] border-[1.5px] border-[#050505] rounded-2xl p-6 sm:p-8 shadow-[6px_6px_0px_#050505]">
        <div className="mb-6">
          <ChapterLogo variant="light" className="h-9 w-auto mb-4" />
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#050505] bg-white text-[10px] font-mono font-bold uppercase tracking-widest text-[#050505] shadow-[2px_2px_0px_#050505] mb-3">
            <Lock className="w-3 h-3 text-[#4285F4]" />
            Core Team Access
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-[#050505]">
            <span className="subheading-words font-light">Admin </span>
            <span className="subheading-last font-bold">Sign In</span>
          </h1>
          <p className="text-xs text-[#575550] mt-1.5">
            Sign in with your authorized GDG on Campus FIEM core team credentials to manage live content.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-login-email"
              className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#575550] mb-1.5"
            >
              Core Team Email
            </label>
            <input
              id="admin-login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="gdgoncampus.fiem@teamfuture.in"
              className="w-full bg-white border-[1.5px] border-[#050505] rounded-xl px-4 py-2.5 text-sm text-[#050505] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-login-password"
              className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#575550] mb-1.5"
            >
              Password
            </label>
            <input
              id="admin-login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter core team password"
              className="w-full bg-white border-[1.5px] border-[#050505] rounded-xl px-4 py-2.5 text-sm text-[#050505] focus:outline-none"
            />
          </div>

          {errorMsg && (
            <p role="alert" className="text-xs font-bold text-[#EA4335]">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-full border-[1.5px] border-[#050505] bg-[#050505] text-[#F3F0E8] text-xs font-mono font-bold uppercase tracking-wider shadow-[3px_3px_0px_#4285F4] hover:-translate-x-[1px] hover:-translate-y-[1px] transition-transform disabled:opacity-50 cursor-pointer"
          >
            {submitting ? 'Signing In…' : 'Open Admin Panel →'}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-[#050505]/15 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-[#575550] hover:text-[#050505]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Website</span>
          </Link>
          <Link
            href="/events"
            className="text-xs font-mono font-bold uppercase text-[#4285F4] hover:underline"
          >
            Public Events
          </Link>
        </div>
      </div>
    </div>
  );
}

function AdminMainContent() {
  const { activeTab, token, authChecked } = useAdmin();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<AdminEvent | null>(null);

  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
  const [editingPhoto, setEditingPhoto] = useState<AdminGalleryPhoto | null>(
    null,
  );

  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<AdminTeamMember | null>(
    null,
  );

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#F3F0E8] flex items-center justify-center">
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#575550]">
          Verifying Core Team session…
        </p>
      </div>
    );
  }

  if (!token) {
    return <AdminLoginGate />;
  }

  const handleOpenNewEvent = () => {
    setEditingEvent(null);
    setIsEventModalOpen(true);
  };

  const handleEditEvent = (event: AdminEvent) => {
    setEditingEvent(event);
    setIsEventModalOpen(true);
  };

  const handleOpenNewPhoto = () => {
    setEditingPhoto(null);
    setIsPhotoModalOpen(true);
  };

  const handleEditPhoto = (photo: AdminGalleryPhoto) => {
    setEditingPhoto(photo);
    setIsPhotoModalOpen(true);
  };

  const handleOpenNewMember = () => {
    setEditingMember(null);
    setIsTeamModalOpen(true);
  };

  const handleEditMember = (member: AdminTeamMember) => {
    setEditingMember(member);
    setIsTeamModalOpen(true);
  };

  const getHeaderAction = () => {
    if (activeTab === 'events') return handleOpenNewEvent;
    if (activeTab === 'gallery') return handleOpenNewPhoto;
    if (activeTab === 'team') return handleOpenNewMember;
    return undefined;
  };

  return (
    <div className="min-h-screen bg-[#F3F0E8] text-[#050505] font-sans flex antialiased">
      <AdminSidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 bg-[#F3F0E8]">
        <AdminHeader
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenCreateModal={getHeaderAction()}
        />

        <main className="p-4 sm:p-6 md:p-8 flex-1 overflow-y-auto max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardTab
              onOpenEventModal={handleOpenNewEvent}
              onOpenPhotoModal={handleOpenNewPhoto}
              onOpenTeamModal={handleOpenNewMember}
            />
          )}

          {activeTab === 'events' && (
            <EventsTab
              onEditEvent={handleEditEvent}
              onNewEvent={handleOpenNewEvent}
            />
          )}

          {activeTab === 'inquiries' && <InquiriesTab />}

          {activeTab === 'gallery' && (
            <GalleryTab
              onEditPhoto={handleEditPhoto}
              onNewPhoto={handleOpenNewPhoto}
            />
          )}

          {activeTab === 'team' && (
            <TeamTab
              onEditMember={handleEditMember}
              onNewMember={handleOpenNewMember}
            />
          )}

          {activeTab === 'domains' && <DomainsTab />}

          {activeTab === 'stats' && <StatsTab />}
        </main>
      </div>

      <EventModal
        isOpen={isEventModalOpen}
        eventToEdit={editingEvent}
        onClose={() => setIsEventModalOpen(false)}
      />

      <PhotoModal
        isOpen={isPhotoModalOpen}
        photoToEdit={editingPhoto}
        onClose={() => setIsPhotoModalOpen(false)}
      />

      <TeamModal
        isOpen={isTeamModalOpen}
        memberToEdit={editingMember}
        onClose={() => setIsTeamModalOpen(false)}
      />

      <ToastNotification />
    </div>
  );
}

export function AdminApp() {
  return (
    <AdminProvider>
      <Head>
        <title>Core Admin Panel | GDG on Campus FIEM</title>
        <meta name="robots" content="noindex,nofollow" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <AdminMainContent />
    </AdminProvider>
  );
}
