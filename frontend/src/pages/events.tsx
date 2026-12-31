import { FormEvent, memo, useCallback, useEffect, useMemo, useState } from "react";
import { SeoHead } from "@/components/seo/SeoHead";
import {
  absoluteUrl,
  buildBreadcrumbSchema,
  ORGANIZATION_ID,
  SITE_NAME,
  WEBSITE_ID,
} from "@/lib/seo";
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  FileEdit,
  LayoutDashboard,
  Lock,
  LogOut,
  Plus,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { Navbar } from "@/components/navigation/Navbar";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "https://gdgocfiem.onrender.com"
).replace(/\/$/, "");

const TOKEN_STORAGE_KEY = "gdg_fiem_core_token";
const FALLBACK_IMG = "/placeholder-event.svg";

// Deterministic date formatter — avoids SSR/client hydration mismatches
const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const formatDate = (dateStr: string) => {
  if (!dateStr) return "Date TBA";
  const [year, month, day] = dateStr.split("-");
  if (!year || !month || !day) return dateStr;
  const monthIdx = parseInt(month, 10) - 1;
  const dayNum = parseInt(day, 10);
  if (
    Number.isNaN(monthIdx) ||
    Number.isNaN(dayNum) ||
    !MONTH_NAMES[monthIdx]
  ) {
    return dateStr;
  }
  return `${dayNum} ${MONTH_NAMES[monthIdx]} ${year}`;
};

type EventItem = {
  _id: string;
  url: string;
  title: string;
  description: string;
  image: string;
  date: string;
  status: "draft" | "published";
  addedBy?: string;
  createdAt?: string;
  updatedAt?: string;
};

type DashboardStats = {
  total: number;
  drafts: number;
  published: number;
};

type ToastMessage = {
  type: "success" | "error";
  text: string;
};

const isRsvpOpen = (eventDate: string, today: string): boolean => {
  if (!eventDate || !today) return true;
  return eventDate >= today;
};

const safeHttpHref = (raw?: string): string => {
  if (!raw || typeof raw !== "string") return "#";
  try {
    const u = new URL(raw);
    return u.protocol === "http:" || u.protocol === "https:" ? raw : "#";
  } catch {
    return "#";
  }
};

/* ── Latest event — big hero-style card ──────────────── */
const LatestEventCard = memo(({
  event,
  today,
}: {
  event: EventItem;
  today: string;
}) => {
  const rsvpOpen = isRsvpOpen(event.date, today);

  return (
    <a
      href={safeHttpHref(event.url)}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative block w-full rounded-2xl overflow-hidden border-[1.5px] border-[#050505] shadow-[4px_4px_0px_#4285F4] hover:shadow-[6px_6px_0px_#4285F4] hover:-translate-x-[1px] hover:-translate-y-[1px] transition-all duration-300"
    >
      <div className="relative w-full h-[380px] md:h-[440px] bg-[#F0F0F0]">
        <img
          src={event.image || FALLBACK_IMG}
          alt={event.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_IMG;
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1E1E1E]/90 via-[#1E1E1E]/35 to-transparent" />
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="inline-block px-3.5 py-1 rounded-full text-xs font-black tracking-[0.15em] uppercase border-[1.5px] border-white bg-[#EA4335] text-white shadow-[2px_2px_0px_rgba(0,0,0,0.3)]">
            Latest Event
          </span>
          <span className="inline-block px-3.5 py-1 rounded-full text-xs font-bold tracking-wider uppercase bg-white/15 text-white backdrop-blur-sm border border-white/25">
            {formatDate(event.date)}
          </span>
          {rsvpOpen ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-black tracking-wider uppercase rounded-full bg-[#34A853] text-white border border-white/40">
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              RSVP On
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold tracking-wider uppercase rounded-full bg-black/60 text-white/75 border border-white/25">
              <span className="w-1.5 h-1.5 rounded-full bg-white/50" />
              RSVP Off
            </span>
          )}
        </div>
        <h3 className="text-2xl md:text-4xl font-bold text-white mb-2 leading-tight tracking-tight">
          {event.title}
        </h3>
        {event.description && (
          <p className="text-white/80 text-sm md:text-base line-clamp-2 max-w-2xl font-light">
            {event.description}
          </p>
        )}
        <span
          className={`inline-flex items-center gap-1.5 mt-4 text-sm font-black uppercase tracking-wider group-hover:underline ${
            rsvpOpen ? "text-[#57CAFF]" : "text-white/70"
          }`}
        >
          {rsvpOpen ? "View RSVP" : "View Event"}{" "}
          <ExternalLink className="w-4 h-4" />
        </span>
      </div>
    </a>
  );
});

/* ── Past event — smaller card ───────────────────────── */
const PastEventCard = memo(({
  event,
  idx,
  today,
}: {
  event: EventItem;
  idx: number;
  today: string;
}) => {
  const accentColors = ["#4285F4", "#EA4335", "#34A853", "#F9AB00"];
  const accent = accentColors[idx % accentColors.length];
  const rsvpOpen = isRsvpOpen(event.date, today);

  return (
    <a
      href={safeHttpHref(event.url)}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col rounded-2xl overflow-hidden bg-white border-[1.5px] border-[#050505] transition-all duration-300"
      style={{ boxShadow: `4px 4px 0px ${accent}` }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = `6px 6px 0px ${accent}`;
        e.currentTarget.style.transform = "translate(-1px, -1px)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = `4px 4px 0px ${accent}`;
        e.currentTarget.style.transform = "translate(0, 0)";
      }}
    >
      <div className="relative w-full h-48 overflow-hidden bg-[#F0F0F0]">
        <img
          src={event.image || FALLBACK_IMG}
          alt={event.title}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_IMG;
          }}
        />
      </div>
      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <p className="text-xs text-[#575550] font-bold uppercase tracking-wider">
            {formatDate(event.date)}
          </p>
          {rsvpOpen ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#34A853]/15 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#0D652D]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#34A853] animate-pulse" />
              RSVP On
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-black/5 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#575550]">
              <span className="w-1.5 h-1.5 rounded-full bg-black/30" />
              RSVP Off
            </span>
          )}
        </div>
        <h3 className="text-lg font-bold text-[#050505] mb-2 line-clamp-2 tracking-tight">
          {event.title}
        </h3>
        <p className="text-sm text-[#575550] line-clamp-3 flex-1 font-light">
          {event.description ||
            "Explore this GDG on Campus FIEM event on the official community page."}
        </p>
        <span
          className="inline-flex items-center gap-1 mt-4 text-sm font-black uppercase tracking-wider group-hover:underline"
          style={{ color: accent }}
        >
          {rsvpOpen ? "View RSVP" : "View Event"}{" "}
          <ExternalLink className="w-3.5 h-3.5" />
        </span>
      </div>
    </a>
  );
});

/* ── Core Team Login Modal ───────────────────────────── */
const CoreLoginModal = ({
  isOpen,
  onClose,
  onSuccess,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (token: string, email: string) => void;
}) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
        signal: AbortSignal.timeout(15000),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Login failed. Check your credentials.");
      }

      onSuccess(data.token, data.email);
      setEmail("");
      setPassword("");
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unable to reach server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="core-login-title"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#050505]/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl border-[3px] border-[#050505] bg-white p-7 shadow-[8px_8px_0px_#4285F4]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close login modal"
          className="absolute top-4 right-4 p-1.5 rounded-lg border-[2px] border-[#050505] hover:bg-[#F3F0E8] transition"
        >
          <X className="w-4 h-4 text-[#050505]" />
        </button>

        <div className="flex items-center gap-2.5 mb-2">
          <div className="w-9 h-9 rounded-xl border-[2px] border-[#050505] bg-[#C3ECF6] flex items-center justify-center">
            <Lock className="w-4 h-4 text-[#050505]" />
          </div>
          <span className="text-xs font-black uppercase tracking-[0.18em] text-[#4285F4]">
            Authorized Only
          </span>
        </div>

        <h2
          id="core-login-title"
          className="text-2xl font-black text-[#050505] tracking-tight mb-1"
        >
          GDG FIEM Core Team Login
        </h2>
        <p className="text-sm text-[#575550] font-light mb-6">
          No public registration. Only authorized team emails can log in.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="core-email"
              className="block text-xs font-black uppercase tracking-wider text-[#050505] mb-1.5"
            >
              Core member email
            </label>
            <input
              id="core-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@teamfuture.in"
              className="w-full rounded-xl border-[2px] border-[#050505] bg-[#F3F0E8] px-4 py-3 text-sm text-[#050505] placeholder:text-[#575550]/60 focus:outline-none focus:ring-2 focus:ring-[#4285F4]"
            />
          </div>

          <div>
            <label
              htmlFor="core-password"
              className="block text-xs font-black uppercase tracking-wider text-[#050505] mb-1.5"
            >
              Team password
            </label>
            <input
              id="core-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter shared team password"
              className="w-full rounded-xl border-[2px] border-[#050505] bg-[#F3F0E8] px-4 py-3 text-sm text-[#050505] placeholder:text-[#575550]/60 focus:outline-none focus:ring-2 focus:ring-[#4285F4]"
            />
          </div>

          {error && (
            <p className="rounded-lg border-[2px] border-[#EA4335] bg-[#F8D8D8] px-3 py-2 text-xs font-bold text-[#050505]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl border-[2px] border-[#050505] bg-[#4285F4] text-sm font-black uppercase tracking-wider text-white shadow-[3px_3px_0px_#050505] hover:shadow-[4px_4px_0px_#050505] hover:-translate-x-[1px] hover:-translate-y-[1px] transition-all disabled:opacity-50"
          >
            {loading ? "Signing in…" : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
};

/* ── Main Events Page ────────────────────────────────── */
export default function EventsPage() {
  const [token, setToken] = useState<string | null>(null);
  const [coreEmail, setCoreEmail] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [today, setToday] = useState("");

  useEffect(() => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    setToday(`${yyyy}-${mm}-${dd}`);
  }, []);

  const [loginOpen, setLoginOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"dashboard" | "public">("dashboard");

  const [publishedEvents, setPublishedEvents] = useState<EventItem[]>([]);
  const [managedEvents, setManagedEvents] = useState<EventItem[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    total: 0,
    drafts: 0,
    published: 0,
  });

  const [loadingEvents, setLoadingEvents] = useState(true);
  const [eventsError, setEventsError] = useState(false);
  const [activeTab, setActiveTab] = useState<"draft" | "published" | "all">(
    "draft",
  );

  // Add event form
  const [newUrl, setNewUrl] = useState("");
  const [newEventDate, setNewEventDate] = useState("");
  const [dateError, setDateError] = useState("");
  const [draftDates, setDraftDates] = useState<Record<string, string>>({});
  const [submittingAction, setSubmittingAction] = useState<
    "draft" | "published" | null
  >(null);
  const [busyEventId, setBusyEventId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((type: "success" | "error", text: string) => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((current) => (current?.text === text ? null : current));
    }, 3500);
  }, []);

  const fetchPublishedEvents = useCallback(async () => {
    setEventsError(false);
    try {
      const res = await fetch(`${API_BASE}/api/events`, {
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) throw new Error("Failed to load published events.");
      const data = await res.json();
      setPublishedEvents(Array.isArray(data.events) ? data.events : []);
    } catch {
      setPublishedEvents([]);
      setEventsError(true);
    } finally {
      setLoadingEvents(false);
    }
  }, []);

  const fetchManagedEvents = useCallback(
    async (authToken: string) => {
      try {
        const res = await fetch(`${API_BASE}/api/events/manage`, {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        if (res.status === 401) {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          setToken(null);
          setCoreEmail(null);
          return;
        }
        if (!res.ok) throw new Error("Failed to load events dashboard.");
        const data = await res.json();
        setManagedEvents(Array.isArray(data.events) ? data.events : []);
        setStats(
          data.stats || {
            total: 0,
            drafts: 0,
            published: 0,
          },
        );
      } catch (err) {
        showToast(
          "error",
          err instanceof Error
            ? err.message
            : "Could not fetch managed events.",
        );
      }
    },
    [showToast],
  );

  // Restore saved core team session on client mount
  useEffect(() => {
    const savedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!savedToken) {
      setAuthChecked(true);
      fetchPublishedEvents();
      return;
    }

    (async () => {
      try {
        const res = await fetch(`${API_BASE}/api/auth/me`, {
          headers: { Authorization: `Bearer ${savedToken}` },
        });
        if (!res.ok) {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          setAuthChecked(true);
          fetchPublishedEvents();
          return;
        }
        const data = await res.json();
        setToken(savedToken);
        setCoreEmail(data.email);
        await Promise.all([
          fetchPublishedEvents(),
          fetchManagedEvents(savedToken),
        ]);
      } catch {
        fetchPublishedEvents();
      } finally {
        setAuthChecked(true);
      }
    })();
  }, [fetchManagedEvents, fetchPublishedEvents]);

  const handleLoginSuccess = async (newToken: string, email: string) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
    setToken(newToken);
    setCoreEmail(email);
    setViewMode("dashboard");
    showToast("success", `Welcome back, ${email}`);
    await Promise.all([fetchManagedEvents(newToken), fetchPublishedEvents()]);
  };

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setCoreEmail(null);
    setManagedEvents([]);
    setStats({ total: 0, drafts: 0, published: 0 });
    setViewMode("public");
    showToast("success", "Logged out of Core Team dashboard.");
  };

  const handleAddEvent = async (action: "draft" | "published") => {
    if (!token) return;
    const trimmed = newUrl.trim();
    if (!trimmed) return;

    if (action === "published" && !newEventDate) {
      setDateError("Event happening date is required to publish.");
      showToast(
        "error",
        "Please select the event happening date before publishing.",
      );
      return;
    }

    setDateError("");
    setSubmittingAction(action);
    try {
      const res = await fetch(`${API_BASE}/api/events`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          url: trimmed,
          status: action,
          date: newEventDate || undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Could not save event.");
      }

      setNewUrl("");
      setNewEventDate("");
      showToast(
        "success",
        action === "draft" ? "Event saved as Draft." : "Event published live!",
      );
      await Promise.all([fetchManagedEvents(token), fetchPublishedEvents()]);
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Failed to save event.",
      );
    } finally {
      setSubmittingAction(null);
    }
  };

  const handleToggleStatus = async (
    eventItem: EventItem,
    targetStatus: "draft" | "published",
  ) => {
    if (!token) return;
    const effectiveDate = eventItem.date || draftDates[eventItem._id] || "";
    if (targetStatus === "published" && !effectiveDate) {
      showToast(
        "error",
        "Please pick the event happening date before publishing.",
      );
      return;
    }

    setBusyEventId(eventItem._id);
    try {
      const res = await fetch(
        `${API_BASE}/api/events/${eventItem._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status: targetStatus,
            date: effectiveDate || undefined,
          }),
        },
      );

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Could not update event status.");
      }

      showToast(
        "success",
        targetStatus === "published"
          ? "Event published live!"
          : "Event moved back to Drafts.",
      );
      await Promise.all([fetchManagedEvents(token), fetchPublishedEvents()]);
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Failed to update event.",
      );
    } finally {
      setBusyEventId(null);
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (!token) return;
    setBusyEventId(eventId);
    try {
      const res = await fetch(`${API_BASE}/api/events/${eventId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Could not delete event.");
      }

      setConfirmDeleteId(null);
      showToast("success", "Event deleted.");
      await Promise.all([fetchManagedEvents(token), fetchPublishedEvents()]);
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Failed to delete event.",
      );
    } finally {
      setBusyEventId(null);
    }
  };

  const isCoreLoggedIn = Boolean(token && coreEmail);
  const showDashboard = isCoreLoggedIn && viewMode === "dashboard";

  const latest = publishedEvents[0];
  const older = publishedEvents.slice(1);

  const filteredManagedEvents =
    activeTab === "all"
      ? managedEvents
      : managedEvents.filter((ev) => ev.status === activeTab);

  const eventsStructuredData = useMemo(
    () => [
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: "Events | GDG on Campus FIEM",
        description:
          "Upcoming and past workshops, hackathons, study jams, and technical sessions by GDG on Campus FIEM.",
        url: absoluteUrl("/events"),
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": ORGANIZATION_ID },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: publishedEvents.slice(0, 10).map((ev, index) => ({
            "@type": "ListItem",
            position: index + 1,
            item: {
              "@type": "Event",
              name: ev.title,
              ...(ev.date ? { startDate: ev.date } : {}),
              ...(ev.description ? { description: ev.description } : {}),
              ...(ev.image ? { image: ev.image } : {}),
              url: ev.url,
              eventAttendanceMode:
                "https://schema.org/OfflineEventAttendanceMode",
              location: {
                "@type": "Place",
                name: "Future Institute of Engineering and Management (FIEM)",
                address: {
                  "@type": "PostalAddress",
                  addressLocality: "Kolkata",
                  addressRegion: "West Bengal",
                  addressCountry: "IN",
                },
              },
              organizer: {
                "@type": "Organization",
                name: SITE_NAME,
                url: absoluteUrl("/"),
              },
            },
          })),
        },
      },
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Events", path: "/events" },
      ]),
    ],
    [publishedEvents],
  );

  return (
    <>
      <SeoHead
        title="Events | GDG on Campus FIEM"
        description="Explore upcoming workshops, hackathons, study jams, and developer meetups hosted by GDG on Campus FIEM at Future Institute of Engineering & Management."
        canonicalPath="/events"
        structuredData={eventsStructuredData}
      />

      <main className="min-h-screen bg-[#F3F0E8] font-sans selection:bg-[#050505] selection:text-[#F3F0E8]">
        <Navbar theme="light" />

        {/* Spacer for fixed navbar */}
        <div className="pt-24" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          {/* ── Top Bar ── */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
            <div>
              <span className="inline-block py-1 px-3.5 rounded-full border-[1.5px] border-[#050505] bg-white text-[#050505] text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] shadow-[2.5px_2.5px_0px_#050505] mb-3">
                {showDashboard ? "Core Team" : "GDG on Campus FIEM"}
              </span>
              <h1 className="text-4xl md:text-5xl font-black text-[#050505] uppercase tracking-tighter leading-none">
                {showDashboard ? "Events Dashboard" : "Events"}
              </h1>
            </div>

            {authChecked && (
              <div className="flex flex-wrap items-center gap-3">
                {isCoreLoggedIn ? (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setViewMode((m) =>
                          m === "dashboard" ? "public" : "dashboard",
                        )
                      }
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border-[1.5px] border-[#050505] bg-white text-xs font-black uppercase tracking-wider text-[#050505] shadow-[3px_3px_0px_#050505] hover:bg-[#050505] hover:text-[#F3F0E8] hover:shadow-[4px_4px_0px_#4285F4] hover:-translate-x-[1px] hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#050505] transition-all cursor-pointer"
                    >
                      {showDashboard ? (
                        <>
                          <Eye className="w-4 h-4" /> Public View
                        </>
                      ) : (
                        <>
                          <LayoutDashboard className="w-4 h-4" /> Dashboard
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border-[1.5px] border-[#050505] bg-[#F8D8D8] text-xs font-black uppercase tracking-wider text-[#050505] shadow-[3px_3px_0px_#050505] hover:bg-[#EA4335] hover:text-white hover:shadow-[4px_4px_0px_#050505] hover:-translate-x-[1px] hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#050505] transition-all cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" /> Logout
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setLoginOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border-[1.5px] border-[#050505] bg-white text-xs font-black uppercase tracking-wider text-[#050505] shadow-[3px_3px_0px_#050505] hover:bg-[#050505] hover:text-[#F3F0E8] hover:shadow-[4px_4px_0px_#4285F4] hover:-translate-x-[1px] hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#050505] transition-all cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5 text-[#4285F4]" />
                    Core Team Login
                  </button>
                )}
              </div>
            )}
          </div>

          {/* ── Toast Notification ── */}
          {toast && (
            <div
              className={`mb-6 flex items-center justify-between gap-3 rounded-xl border-[2px] border-[#050505] px-4 py-3 text-sm font-bold text-[#050505] shadow-[3px_3px_0px_#050505] ${
                toast.type === "success" ? "bg-[#CCF6C5]" : "bg-[#F8D8D8]"
              }`}
            >
              <span>{toast.text}</span>
              <button
                type="button"
                onClick={() => setToast(null)}
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* ══════════════════════════════════════════════════
              CORE TEAM DASHBOARD VIEW
             ══════════════════════════════════════════════════ */}
          {showDashboard && (
            <div className="space-y-10 mb-16">
              {/* Logged in info */}
              <p className="text-sm text-[#575550] -mt-6">
                Signed in as{" "}
                <strong className="text-[#050505]">{coreEmail}</strong>
              </p>

              {/* Stats Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="rounded-2xl border-[2px] border-[#050505] bg-white p-6 shadow-[4px_4px_0px_#4285F4]">
                  <p className="text-xs font-black uppercase tracking-[0.18em] text-[#575550] mb-1">
                    Total
                  </p>
                  <p className="text-5xl font-black text-[#050505]">
                    {stats.total}
                  </p>
                </div>
                <div className="rounded-2xl border-[2px] border-[#050505] bg-[#FFE7A5] p-6 shadow-[4px_4px_0px_#F9AB00]">
                  <p className="text-xs font-black uppercase tracking-[0.18em] text-[#575550] mb-1">
                    Drafts
                  </p>
                  <p className="text-5xl font-black text-[#050505]">
                    {stats.drafts}
                  </p>
                </div>
                <div className="rounded-2xl border-[2px] border-[#050505] bg-[#CCF6C5] p-6 shadow-[4px_4px_0px_#34A853]">
                  <p className="text-xs font-black uppercase tracking-[0.18em] text-[#575550] mb-1">
                    Published
                  </p>
                  <p className="text-5xl font-black text-[#050505]">
                    {stats.published}
                  </p>
                </div>
              </div>

              {/* Add New Event Panel */}
              <section className="rounded-2xl border-[2px] border-[#050505] bg-white p-6 md:p-7 shadow-[5px_5px_0px_#4285F4]">
                <div className="flex items-center gap-2 mb-2">
                  <Plus className="w-5 h-5 text-[#4285F4]" />
                  <h2 className="text-xl font-bold text-[#050505] tracking-tight">
                    Add New Event
                  </h2>
                </div>
                <p className="text-sm text-[#575550] font-light mb-4">
                  Paste the official GDG event URL. Metadata and poster image
                  are fetched automatically.
                </p>

                <input
                  type="url"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="https://gdg.community.dev/events/details/..."
                  className="w-full rounded-xl border-[2px] border-[#050505] bg-[#F3F0E8] px-4 py-3 text-sm text-[#050505] placeholder:text-[#575550]/60 focus:outline-none focus:ring-2 focus:ring-[#4285F4]"
                />

                <div className="mt-4 max-w-xs">
                  <label
                    htmlFor="event-date"
                    className="block text-xs font-black uppercase tracking-wider text-[#050505] mb-1.5"
                  >
                    Event Happening Date{" "}
                    <span className="text-[#EA4335]">*</span>{" "}
                    <span className="font-medium normal-case text-[#575550]">
                      (mandatory to publish)
                    </span>
                  </label>
                  <input
                    id="event-date"
                    type="date"
                    value={newEventDate}
                    onChange={(e) => {
                      setNewEventDate(e.target.value);
                      if (e.target.value) setDateError("");
                    }}
                    className={`w-full rounded-xl border-[2px] bg-[#F3F0E8] px-4 py-2.5 text-sm text-[#050505] focus:outline-none focus:ring-2 focus:ring-[#4285F4] ${
                      dateError ? "border-[#EA4335]" : "border-[#050505]"
                    }`}
                  />
                  {dateError && (
                    <p className="mt-1.5 text-xs font-bold text-[#EA4335]">
                      {dateError}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 mt-4">
                  <button
                    type="button"
                    onClick={() => handleAddEvent("draft")}
                    disabled={!newUrl.trim() || submittingAction !== null}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border-[2px] border-[#050505] bg-[#FFE7A5] text-sm font-black uppercase tracking-wider text-[#050505] shadow-[2px_2px_0px_#050505] hover:-translate-x-[1px] hover:-translate-y-[1px] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <FileEdit className="w-4 h-4" />
                    {submittingAction === "draft" ? "Saving…" : "Save as Draft"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddEvent("published")}
                    disabled={!newUrl.trim() || submittingAction !== null}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border-[2px] border-[#050505] bg-[#4285F4] text-sm font-black uppercase tracking-wider text-white shadow-[2px_2px_0px_#050505] hover:-translate-x-[1px] hover:-translate-y-[1px] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Send className="w-4 h-4" />
                    {submittingAction === "published"
                      ? "Publishing…"
                      : "Publish"}
                  </button>
                </div>
              </section>

              {/* Manage Events */}
              <section className="rounded-2xl border-[2px] border-[#050505] bg-white p-6 md:p-7 shadow-[5px_5px_0px_#050505]">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                  <h2 className="text-xl font-bold text-[#050505] tracking-tight">
                    Manage Events
                  </h2>

                  <div className="flex flex-wrap items-center gap-2">
                    {(
                      [
                        {
                          key: "draft",
                          label: "Draft Events",
                          count: stats.drafts,
                        },
                        {
                          key: "published",
                          label: "Published Events",
                          count: stats.published,
                        },
                        { key: "all", label: "All", count: stats.total },
                      ] as const
                    ).map((tab) => {
                      const active = activeTab === tab.key;
                      return (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => setActiveTab(tab.key)}
                          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border-[2px] border-[#050505] text-xs font-black uppercase tracking-wider transition-all ${
                            active
                              ? "bg-[#050505] text-white"
                              : "bg-[#F3F0E8] text-[#050505] hover:bg-white"
                          }`}
                        >
                          <span>{tab.label}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] ${
                              active
                                ? "bg-white text-[#050505]"
                                : "bg-white border border-[#050505]"
                            }`}
                          >
                            {tab.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {filteredManagedEvents.length === 0 ? (
                  <div className="text-center py-12 border-[2px] border-dashed border-[#050505]/25 rounded-xl">
                    <p className="text-sm text-[#575550]">
                      No {activeTab === "all" ? "" : activeTab} events yet.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredManagedEvents.map((ev) => {
                      const isBusy = busyEventId === ev._id;
                      const isConfirming = confirmDeleteId === ev._id;
                      return (
                        <div
                          key={ev._id}
                          className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between rounded-xl border-[2px] border-[#050505] bg-[#F3F0E8] p-4"
                        >
                          <div className="flex items-start gap-4 min-w-0 flex-1">
                            <img
                              src={ev.image || FALLBACK_IMG}
                              alt={ev.title}
                              onError={(e) => {
                                e.currentTarget.src = FALLBACK_IMG;
                              }}
                              className="w-24 h-16 rounded-lg object-cover border-[2px] border-[#050505] bg-white shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2 mb-1">
                                <span
                                  className={`px-2 py-0.5 text-[10px] font-black uppercase tracking-wider border border-[#050505] rounded ${
                                    ev.status === "published"
                                      ? "bg-[#CCF6C5] text-[#050505]"
                                      : "bg-[#FFE7A5] text-[#050505]"
                                  }`}
                                >
                                  {ev.status}
                                </span>
                                <span className="text-xs text-[#575550] font-bold">
                                  {formatDate(ev.date)}
                                </span>
                              </div>
                              <h3 className="text-sm md:text-base font-bold text-[#050505] truncate">
                                {ev.title}
                              </h3>
                              <a
                                href={safeHttpHref(ev.url)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs text-[#4285F4] hover:underline truncate max-w-full"
                              >
                                <span className="truncate">{ev.url}</span>
                                <ExternalLink className="w-3 h-3 shrink-0" />
                              </a>
                            </div>
                          </div>

                          {/* Row Actions */}
                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {ev.status === "draft" && !ev.date && (
                              <input
                                type="date"
                                aria-label="Event happening date"
                                value={draftDates[ev._id] || ""}
                                onChange={(e) =>
                                  setDraftDates((prev) => ({
                                    ...prev,
                                    [ev._id]: e.target.value,
                                  }))
                                }
                                className="px-2.5 py-1.5 rounded-lg border-[2px] border-[#050505] bg-white text-xs font-bold text-[#050505]"
                              />
                            )}
                            {ev.status === "draft" ? (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  handleToggleStatus(ev, "published")
                                }
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border-[2px] border-[#050505] bg-[#34A853] text-xs font-black uppercase tracking-wider text-white hover:opacity-90 transition disabled:opacity-40"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Publish
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleToggleStatus(ev, "draft")}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border-[2px] border-[#050505] bg-[#FFE7A5] text-xs font-black uppercase tracking-wider text-[#050505] hover:opacity-90 transition disabled:opacity-40"
                              >
                                <FileEdit className="w-3.5 h-3.5" />
                                Unpublish
                              </button>
                            )}

                            {isConfirming ? (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleDeleteEvent(ev._id)}
                                  className="px-3 py-2 rounded-lg border-[2px] border-[#050505] bg-[#EA4335] text-xs font-black uppercase tracking-wider text-white disabled:opacity-40"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-3 py-2 rounded-lg border-[2px] border-[#050505] bg-white text-xs font-bold text-[#050505]"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setConfirmDeleteId(ev._id)}
                                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border-[2px] border-[#050505] bg-white text-xs font-black uppercase tracking-wider text-[#EA4335] hover:bg-[#F8D8D8] transition disabled:opacity-40"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Delete
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* ══════════════════════════════════════════════════
              PUBLIC PUBLISHED EVENTS LISTING
             ══════════════════════════════════════════════════ */}
          {loadingEvents ? (
            <div className="text-center py-20 text-[#575550] text-sm font-bold uppercase tracking-widest">
              Loading events…
            </div>
          ) : eventsError && publishedEvents.length === 0 ? (
            <div
              role="status"
              aria-live="polite"
              className="rounded-2xl border-[1.5px] border-[#050505]/30 bg-white/80 text-center py-16 px-6"
            >
              <p className="text-lg font-bold text-[#050505]">
                Unable to load events right now
              </p>
              <p className="text-sm mt-1 text-[#575550]">
                The events server may be waking up or unreachable. Try again in a moment.
              </p>
              <button
                type="button"
                onClick={() => {
                  setLoadingEvents(true);
                  fetchPublishedEvents();
                }}
                className="mt-4 inline-flex items-center px-5 py-2.5 rounded-full border-[1.5px] border-[#050505] bg-white text-xs font-black uppercase tracking-wider text-[#050505] shadow-[3px_3px_0px_#050505] hover:bg-[#050505] hover:text-[#F3F0E8] transition-all cursor-pointer"
              >
                Retry Loading Events
              </button>
            </div>
          ) : publishedEvents.length === 0 ? (
            <div className="rounded-2xl border-[2px] border-dashed border-[#050505]/30 bg-white/60 text-center py-20 px-6">
              <p className="text-lg font-bold text-[#050505]">
                No published events yet
              </p>
              <p className="text-sm mt-1 text-[#575550]">
                {isCoreLoggedIn
                  ? "Add an event URL above and publish it to display it here."
                  : "Check back soon for upcoming GDG on Campus FIEM events!"}
              </p>
            </div>
          ) : (
            <>
              {/* Latest Event */}
              {latest && (
                <section className="mb-16">
                  <h2 className="text-3xl md:text-4xl font-black text-[#050505] mb-6 uppercase tracking-tighter">
                    <span className="subheading-words font-light">Latest </span>
                    <span className="subheading-last font-bold">Event</span>
                  </h2>
                  <LatestEventCard event={latest} today={today} />
                </section>
              )}

              {/* Past Events */}
              {older.length > 0 && (
                <section>
                  <h2 className="text-3xl md:text-4xl font-black text-[#050505] mb-6 uppercase tracking-tighter">
                    <span className="subheading-words font-light">Past </span>
                    <span className="subheading-last font-bold">Events</span>
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {older.map((ev, idx) => (
                      <PastEventCard key={ev._id} event={ev} idx={idx} today={today} />
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>

        {/* Core Team Login Modal */}
        <CoreLoginModal
          isOpen={loginOpen}
          onClose={() => setLoginOpen(false)}
          onSuccess={handleLoginSuccess}
        />
      </main>
    </>
  );
}
