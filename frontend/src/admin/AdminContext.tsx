import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  AdminDomain,
  AdminEvent,
  AdminGalleryPhoto,
  AdminInquiry,
  AdminStat,
  AdminTab,
  AdminTeamMember,
  EventInput,
  EventPublishStatus,
  InquiryStatus,
  ToastState,
} from './types';
import { GALLERY_ITEMS, GalleryItem } from '@/data/gallery';
import {
  eventManagementTeam,
  graphicsTeam,
  organizers,
  prOutreachTeam,
  teacherMentor,
  techTeam,
  TeamMember,
} from '@/data/team';

export const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || 'https://gdgocfiem.onrender.com'
).replace(/\/$/, '');

const CORE_TOKEN_KEY = 'gdg_core_token';

const DEFAULT_STATS: AdminStat[] = [
  {
    key: 'members',
    label: 'Community Members',
    value: 2000,
    suffix: '+',
    prefix: '',
    verificationNote: 'GDG on Campus FIEM chapter roster & registration records.',
  },
  {
    key: 'events',
    label: 'Successful Events',
    value: 150,
    suffix: '+',
    prefix: '',
    verificationNote: 'Workshops, Study Jams, hackathons, and campus sessions.',
  },
  {
    key: 'contributors',
    label: 'Active Contributors',
    value: 40,
    suffix: '+',
    prefix: '',
    verificationNote: 'Core team leads, domain volunteers, and student mentors.',
  },
  {
    key: 'city',
    label: 'City',
    value: 1,
    suffix: '',
    prefix: '0',
    verificationNote: 'Future Institute of Engineering & Management, Kolkata.',
  },
];

const DEFAULT_DOMAINS: AdminDomain[] = [
  {
    id: 'tech',
    index: '01',
    name: 'Tech Domain',
    watermark: 'TECH',
    description:
      'Building the digital backbone of our community. From cutting-edge web applications to machine learning models, we turn complex problems into elegant code.',
    technologies: ['Web Dev', 'App Dev', 'AI/ML', 'Cloud Computing'],
    accentColor: '#4285F4',
    bgColor: '#EAF1FE',
  },
  {
    id: 'creatives',
    index: '02',
    name: 'Creative Design',
    watermark: 'DESIGN',
    description:
      'Crafting the visual identity and user experience. We bridge the gap between human psychology and digital interaction through stunning design and storytelling.',
    technologies: ['UI/UX', 'Graphic Design', 'Video Editing', 'Content Creation'],
    accentColor: '#EA4335',
    bgColor: '#FCECEB',
  },
  {
    id: 'outreach',
    index: '03',
    name: 'PR & Outreach',
    watermark: 'OUTREACH',
    description:
      'Connecting our community with the world. We build strategic partnerships, manage communications, and ensure our message reaches the right audience at the right time.',
    technologies: ['Networking', 'Social Media', 'Sponsorships', 'Marketing'],
    accentColor: '#34A853',
    bgColor: '#EBF6EE',
  },
  {
    id: 'events',
    index: '04',
    name: 'Event Management',
    watermark: 'EVENTS',
    description:
      'Orchestrating seamless experiences. From massive hackathons to intimate speaker sessions, we handle the logistics, planning, and execution that bring our events to life.',
    technologies: ['Logistics', 'Operations', 'Planning', 'Execution'],
    accentColor: '#FBBC04',
    bgColor: '#FFF7E6',
  },
  {
    id: 'photography',
    index: '05',
    name: 'Photography & Media',
    watermark: 'PHOTO',
    description:
      'Capturing moments and telling visual stories. We document the community’s journey, events, and milestones through high-quality photography and videography.',
    technologies: ['Photography', 'Videography', 'Lightroom', 'Editing'],
    accentColor: '#4285F4',
    bgColor: '#EAF1FE',
  },
];

const BUILTIN_GALLERY: AdminGalleryPhoto[] = GALLERY_ITEMS.map((item) => ({
  ...item,
  isBuiltIn: true,
}));

const BUILTIN_TEAM: AdminTeamMember[] = [
  ...teacherMentor,
  ...organizers,
  ...techTeam,
  ...graphicsTeam,
  ...prOutreachTeam,
  ...eventManagementTeam,
].map((m) => ({ ...m, isBuiltIn: true }));

interface AdminContextType {
  // Navigation & UI
  activeTab: AdminTab;
  setActiveTab: (tab: AdminTab) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  toast: ToastState | null;
  triggerToast: (message: string, tone?: 'success' | 'error') => void;

  // Auth
  token: string | null;
  coreEmail: string | null;
  authChecked: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;

  // Global loading/error
  loadingData: boolean;
  loadError: string | null;
  reloadAll: () => Promise<void>;

  // Events (MongoDB CRUD)
  events: AdminEvent[];
  scrapeEventUrl: (url: string) => Promise<{
    title: string;
    description: string;
    image: string;
    date: string;
  }>;
  createEvent: (input: EventInput) => Promise<void>;
  updateEvent: (id: string, input: Partial<EventInput>) => Promise<void>;
  toggleEventStatus: (event: AdminEvent, overrideDate?: string) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;

  // Sponsor Inquiries (MongoDB CRUD)
  inquiries: AdminInquiry[];
  updateInquiry: (
    id: string,
    updates: { status?: InquiryStatus; internalNote?: string },
  ) => Promise<void>;
  deleteInquiry: (id: string) => Promise<void>;

  // Gallery Photos (MongoDB + built-in archive)
  photos: AdminGalleryPhoto[];
  createPhoto: (input: Omit<GalleryItem, 'id'>) => Promise<void>;
  updatePhoto: (id: string, updates: Partial<Omit<GalleryItem, 'id'>>) => Promise<void>;
  deletePhoto: (id: string) => Promise<void>;

  // Team Roster (MongoDB + built-in roster)
  teamMembers: AdminTeamMember[];
  createTeamMember: (input: Omit<TeamMember, 'id'>) => Promise<void>;
  updateTeamMember: (id: string, updates: Partial<Omit<TeamMember, 'id'>>) => Promise<void>;
  deleteTeamMember: (id: string) => Promise<void>;

  // Site Config: Homepage Metrics & Domain copy/tags
  stats: AdminStat[];
  domains: AdminDomain[];
  saveStats: (nextStats: AdminStat[]) => Promise<void>;
  saveDomains: (nextDomains: AdminDomain[]) => Promise<void>;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [token, setToken] = useState<string | null>(null);
  const [coreEmail, setCoreEmail] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [loadingData, setLoadingData] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [inquiries, setInquiries] = useState<AdminInquiry[]>([]);
  const [livePhotos, setLivePhotos] = useState<AdminGalleryPhoto[]>([]);
  const [liveTeam, setLiveTeam] = useState<AdminTeamMember[]>([]);
  const [stats, setStats] = useState<AdminStat[]>(DEFAULT_STATS);
  const [domains, setDomains] = useState<AdminDomain[]>(DEFAULT_DOMAINS);

  const triggerToast = useCallback(
    (message: string, tone: 'success' | 'error' = 'success') => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      setToast({ message, tone });
      toastTimerRef.current = setTimeout(() => {
        setToast(null);
      }, 3600);
    },
    [],
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const logout = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(CORE_TOKEN_KEY);
    }
    setToken(null);
    setCoreEmail(null);
    setEvents([]);
    setInquiries([]);
    setLivePhotos([]);
    setLiveTeam([]);
  }, []);

  const authFetch = useCallback(
    async (
      path: string,
      init: RequestInit = {},
      tokenOverride?: string,
    ): Promise<Response> => {
      const activeToken = tokenOverride ?? token;
      const headers = new Headers(init.headers);
      if (activeToken) {
        headers.set('Authorization', `Bearer ${activeToken}`);
      }
      if (init.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      const res = await fetch(`${API_BASE}${path}`, {
        ...init,
        headers,
        signal: init.signal ?? AbortSignal.timeout(15000),
      });
      if (res.status === 401 && activeToken) {
        logout();
        throw new Error('Session expired. Please sign in again.');
      }
      return res;
    },
    [token, logout],
  );

  const fetchAllWithToken = useCallback(
    async (activeToken: string) => {
      setLoadingData(true);
      setLoadError(null);
      try {
        const [evRes, inqRes, galRes, teamRes, cfgRes] = await Promise.all([
          authFetch('/api/events/manage', {}, activeToken),
          authFetch('/api/inquiries', {}, activeToken),
          authFetch('/api/gallery', {}, activeToken),
          authFetch('/api/team', {}, activeToken),
          authFetch('/api/site-config', {}, activeToken),
        ]);

        const anyDbUnavailable = [evRes, inqRes, galRes, teamRes, cfgRes].find(
          (r) => r.status === 503,
        );
        if (anyDbUnavailable) {
          const errBody = await anyDbUnavailable.json().catch(() => ({}));
          throw new Error(
            errBody.error ||
              'Backend database is currently unreachable (check MongoDB Atlas access).',
          );
        }

        if (evRes.ok) {
          const evData = await evRes.json();
          setEvents(Array.isArray(evData.events) ? evData.events : []);
        }

        if (inqRes.ok) {
          const inqData = await inqRes.json();
          setInquiries(
            Array.isArray(inqData.inquiries) ? inqData.inquiries : [],
          );
        }

        if (galRes.ok) {
          const galData = await galRes.json();
          const mappedPhotos: AdminGalleryPhoto[] = Array.isArray(galData.photos)
            ? galData.photos.map((p: Record<string, unknown>, idx: number) => ({
                id: String(p._id || `db-photo-${idx}`),
                title: String(p.title || ''),
                subtitle: String(p.subtitle || ''),
                date: String(p.date || ''),
                category: (p.category as GalleryItem['category']) || 'community',
                imageUrl: String(p.imageUrl || ''),
                aspect:
                  (p.aspect as GalleryItem['aspect']) || 'aspect-[4/3]',
                accentColor:
                  (p.accentColor as GalleryItem['accentColor']) || 'blue',
                eventName: String(p.eventName || ''),
                createdAt: p.createdAt ? String(p.createdAt) : undefined,
                isBuiltIn: false,
              }))
            : [];
          setLivePhotos(mappedPhotos);
        }

        if (teamRes.ok) {
          const teamData = await teamRes.json();
          const mappedMembers: AdminTeamMember[] = Array.isArray(
            teamData.members,
          )
            ? teamData.members.map(
                (m: Record<string, unknown>, idx: number) => ({
                  id: String(m._id || `db-member-${idx}`),
                  name: String(m.name || ''),
                  role: String(m.role || 'Tech'),
                  imageUrl: String(m.imageUrl || ''),
                  instagramUrl: m.instagramUrl
                    ? String(m.instagramUrl)
                    : undefined,
                  linkedinUrl: m.linkedinUrl
                    ? String(m.linkedinUrl)
                    : undefined,
                  githubUrl: m.githubUrl ? String(m.githubUrl) : undefined,
                  intro: m.intro ? String(m.intro) : undefined,
                  accentColor:
                    (m.accentColor as AdminTeamMember['accentColor']) || 'blue',
                  createdAt: m.createdAt ? String(m.createdAt) : undefined,
                  isBuiltIn: false,
                }),
              )
            : [];
          setLiveTeam(mappedMembers);
        }

        if (cfgRes.ok) {
          const cfgData = await cfgRes.json();
          if (Array.isArray(cfgData.stats) && cfgData.stats.length > 0) {
            setStats(cfgData.stats);
          }
          if (Array.isArray(cfgData.domains) && cfgData.domains.length > 0) {
            const overMap = new Map<
              string,
              { description?: string; technologies?: string[] }
            >();
            for (const d of cfgData.domains) {
              if (d && typeof d.id === 'string') {
                overMap.set(d.id, d);
              }
            }
            setDomains(
              DEFAULT_DOMAINS.map((base) => {
                const over = overMap.get(base.id);
                if (!over) return base;
                return {
                  ...base,
                  description: over.description || base.description,
                  technologies:
                    Array.isArray(over.technologies) &&
                    over.technologies.length > 0
                      ? over.technologies
                      : base.technologies,
                };
              }),
            );
          }
        }
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Unable to load admin data from backend.';
        setLoadError(msg);
      } finally {
        setLoadingData(false);
      }
    },
    [authFetch],
  );

  // Restore existing Core Team session on mount
  useEffect(() => {
    let cancelled = false;
    const saved =
      typeof window !== 'undefined'
        ? window.localStorage.getItem(CORE_TOKEN_KEY)
        : null;

    if (!saved) {
      setAuthChecked(true);
      return;
    }

    fetch(`${API_BASE}/api/auth/me`, {
      headers: { Authorization: `Bearer ${saved}` },
      signal: AbortSignal.timeout(10000),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        if (data?.email) {
          setToken(saved);
          setCoreEmail(data.email);
          void fetchAllWithToken(saved);
        } else {
          window.localStorage.removeItem(CORE_TOKEN_KEY);
        }
      })
      .catch(() => {
        if (!cancelled) window.localStorage.removeItem(CORE_TOKEN_KEY);
      })
      .finally(() => {
        if (!cancelled) setAuthChecked(true);
      });

    return () => {
      cancelled = true;
    };
  }, [fetchAllWithToken]);

  const reloadAll = useCallback(async () => {
    if (!token) return;
    await fetchAllWithToken(token);
  }, [token, fetchAllWithToken]);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
        signal: AbortSignal.timeout(15000),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.token) {
        throw new Error(data.error || 'Invalid credentials.');
      }
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(CORE_TOKEN_KEY, data.token);
      }
      setToken(data.token);
      setCoreEmail(data.email);
      triggerToast(`Signed in as ${data.email}`);
      await fetchAllWithToken(data.token);
    },
    [fetchAllWithToken, triggerToast],
  );

  // ── Events CRUD ───────────────────────────────────────────────────────────

  const scrapeEventUrl = useCallback(
    async (url: string) => {
      const res = await authFetch('/api/scrape-event', {
        method: 'POST',
        body: JSON.stringify({ url }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to inspect event URL.');
      }
      return {
        title: String(data.title || ''),
        description: String(data.description || ''),
        image: String(data.image || ''),
        date: String(data.date || ''),
      };
    },
    [authFetch],
  );

  const createEvent = useCallback(
    async (input: EventInput) => {
      const res = await authFetch('/api/events', {
        method: 'POST',
        body: JSON.stringify(input),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save event.');
      }
      if (data.event) {
        setEvents((prev) => [data.event, ...prev]);
      }
      triggerToast(
        input.status === 'published'
          ? 'Event published to website'
          : 'Event saved as draft',
      );
    },
    [authFetch, triggerToast],
  );

  const updateEvent = useCallback(
    async (id: string, input: Partial<EventInput>) => {
      const res = await authFetch(`/api/events/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(input),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update event.');
      }
      if (data.event) {
        setEvents((prev) => prev.map((e) => (e._id === id ? data.event : e)));
      }
      triggerToast('Event updated');
    },
    [authFetch, triggerToast],
  );

  const toggleEventStatus = useCallback(
    async (ev: AdminEvent, overrideDate?: string) => {
      const nextStatus: EventPublishStatus =
        ev.status === 'published' ? 'draft' : 'published';
      const res = await authFetch(`/api/events/${ev._id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: nextStatus,
          ...(overrideDate ? { date: overrideDate } : {}),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        triggerToast(data.error || 'Could not change status', 'error');
        throw new Error(data.error || 'Could not change status');
      }
      if (data.event) {
        setEvents((prev) =>
          prev.map((item) => (item._id === ev._id ? data.event : item)),
        );
      }
      triggerToast(
        nextStatus === 'published' ? 'Event published' : 'Moved to drafts',
      );
    },
    [authFetch, triggerToast],
  );

  const deleteEvent = useCallback(
    async (id: string) => {
      const res = await authFetch(`/api/events/${id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        triggerToast(data.error || 'Failed to delete event', 'error');
        return;
      }
      setEvents((prev) => prev.filter((e) => e._id !== id));
      triggerToast('Event deleted');
    },
    [authFetch, triggerToast],
  );

  // ── Sponsor Inquiries CRUD ────────────────────────────────────────────────

  const updateInquiry = useCallback(
    async (
      id: string,
      updates: { status?: InquiryStatus; internalNote?: string },
    ) => {
      const res = await authFetch(`/api/inquiries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        triggerToast(data.error || 'Failed to update inquiry', 'error');
        return;
      }
      if (data.inquiry) {
        setInquiries((prev) =>
          prev.map((item) => (item._id === id ? data.inquiry : item)),
        );
      }
      triggerToast('Inquiry updated');
    },
    [authFetch, triggerToast],
  );

  const deleteInquiry = useCallback(
    async (id: string) => {
      const res = await authFetch(`/api/inquiries/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        triggerToast(data.error || 'Failed to delete inquiry', 'error');
        return;
      }
      setInquiries((prev) => prev.filter((i) => i._id !== id));
      triggerToast('Inquiry deleted');
    },
    [authFetch, triggerToast],
  );

  // ── Gallery CRUD ──────────────────────────────────────────────────────────

  const createPhoto = useCallback(
    async (input: Omit<GalleryItem, 'id'>) => {
      const res = await authFetch('/api/gallery', {
        method: 'POST',
        body: JSON.stringify(input),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to add photo.');
      }
      if (data.photo) {
        const mapped: AdminGalleryPhoto = {
          id: String(data.photo._id),
          title: String(data.photo.title || ''),
          subtitle: String(data.photo.subtitle || ''),
          date: String(data.photo.date || ''),
          category: data.photo.category || 'community',
          imageUrl: String(data.photo.imageUrl || ''),
          aspect: data.photo.aspect || 'aspect-[4/3]',
          accentColor: data.photo.accentColor || 'blue',
          eventName: String(data.photo.eventName || ''),
          createdAt: data.photo.createdAt,
          isBuiltIn: false,
        };
        setLivePhotos((prev) => [mapped, ...prev]);
      }
      triggerToast('Photo published to /gallery');
    },
    [authFetch, triggerToast],
  );

  const updatePhoto = useCallback(
    async (id: string, updates: Partial<Omit<GalleryItem, 'id'>>) => {
      const res = await authFetch(`/api/gallery/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update photo.');
      }
      if (data.photo) {
        setLivePhotos((prev) =>
          prev.map((p) =>
            p.id === id
              ? {
                  ...p,
                  title: String(data.photo.title || ''),
                  subtitle: String(data.photo.subtitle || ''),
                  date: String(data.photo.date || ''),
                  category: data.photo.category || p.category,
                  imageUrl: String(data.photo.imageUrl || ''),
                  aspect: data.photo.aspect || p.aspect,
                  accentColor: data.photo.accentColor || p.accentColor,
                  eventName: String(data.photo.eventName || ''),
                }
              : p,
          ),
        );
      }
      triggerToast('Photo updated');
    },
    [authFetch, triggerToast],
  );

  const deletePhoto = useCallback(
    async (id: string) => {
      const res = await authFetch(`/api/gallery/${id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        triggerToast(data.error || 'Failed to delete photo', 'error');
        return;
      }
      setLivePhotos((prev) => prev.filter((p) => p.id !== id));
      triggerToast('Photo removed from /gallery');
    },
    [authFetch, triggerToast],
  );

  // ── Team CRUD ─────────────────────────────────────────────────────────────

  const createTeamMember = useCallback(
    async (input: Omit<TeamMember, 'id'>) => {
      const res = await authFetch('/api/team', {
        method: 'POST',
        body: JSON.stringify(input),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to add member.');
      }
      if (data.member) {
        const mapped: AdminTeamMember = {
          id: String(data.member._id),
          name: String(data.member.name || ''),
          role: String(data.member.role || 'Tech'),
          imageUrl: String(data.member.imageUrl || ''),
          instagramUrl: data.member.instagramUrl || undefined,
          linkedinUrl: data.member.linkedinUrl || undefined,
          githubUrl: data.member.githubUrl || undefined,
          intro: data.member.intro || undefined,
          accentColor: data.member.accentColor || 'blue',
          createdAt: data.member.createdAt,
          isBuiltIn: false,
        };
        setLiveTeam((prev) => [mapped, ...prev]);
      }
      triggerToast('Member added to /teams');
    },
    [authFetch, triggerToast],
  );

  const updateTeamMember = useCallback(
    async (id: string, updates: Partial<Omit<TeamMember, 'id'>>) => {
      const res = await authFetch(`/api/team/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update member.');
      }
      if (data.member) {
        setLiveTeam((prev) =>
          prev.map((m) =>
            m.id === id
              ? {
                  ...m,
                  name: String(data.member.name || ''),
                  role: String(data.member.role || m.role),
                  imageUrl: String(data.member.imageUrl || ''),
                  instagramUrl: data.member.instagramUrl || undefined,
                  linkedinUrl: data.member.linkedinUrl || undefined,
                  githubUrl: data.member.githubUrl || undefined,
                  intro: data.member.intro || undefined,
                  accentColor: data.member.accentColor || m.accentColor,
                }
              : m,
          ),
        );
      }
      triggerToast('Member updated');
    },
    [authFetch, triggerToast],
  );

  const deleteTeamMember = useCallback(
    async (id: string) => {
      const res = await authFetch(`/api/team/${id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        triggerToast(data.error || 'Failed to delete member', 'error');
        return;
      }
      setLiveTeam((prev) => prev.filter((m) => m.id !== id));
      triggerToast('Member removed from /teams');
    },
    [authFetch, triggerToast],
  );

  // ── Site Config (Metrics + Domains) ───────────────────────────────────────

  const saveStats = useCallback(
    async (nextStats: AdminStat[]) => {
      const res = await authFetch('/api/site-config', {
        method: 'PUT',
        body: JSON.stringify({ stats: nextStats }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        triggerToast(data.error || 'Failed to save homepage metrics', 'error');
        return;
      }
      if (Array.isArray(data.stats) && data.stats.length > 0) {
        setStats(data.stats);
      } else {
        setStats(nextStats);
      }
      triggerToast('Homepage metrics updated live');
    },
    [authFetch, triggerToast],
  );

  const saveDomains = useCallback(
    async (nextDomains: AdminDomain[]) => {
      const res = await authFetch('/api/site-config', {
        method: 'PUT',
        body: JSON.stringify({
          domains: nextDomains.map((d) => ({
            id: d.id,
            description: d.description,
            technologies: d.technologies,
          })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        triggerToast(data.error || 'Failed to save domains', 'error');
        return;
      }
      setDomains(nextDomains);
      triggerToast('Domain track updated on /domains');
    },
    [authFetch, triggerToast],
  );

  const photos = useMemo(() => [...livePhotos, ...BUILTIN_GALLERY], [livePhotos]);
  const teamMembers = useMemo(() => [...liveTeam, ...BUILTIN_TEAM], [liveTeam]);

  return (
    <AdminContext.Provider
      value={{
        activeTab,
        setActiveTab,
        searchQuery,
        setSearchQuery,
        toast,
        triggerToast,
        token,
        coreEmail,
        authChecked,
        login,
        logout,
        loadingData,
        loadError,
        reloadAll,
        events,
        scrapeEventUrl,
        createEvent,
        updateEvent,
        toggleEventStatus,
        deleteEvent,
        inquiries,
        updateInquiry,
        deleteInquiry,
        photos,
        createPhoto,
        updatePhoto,
        deletePhoto,
        teamMembers,
        createTeamMember,
        updateTeamMember,
        deleteTeamMember,
        stats,
        domains,
        saveStats,
        saveDomains,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used within AdminProvider');
  return ctx;
}
