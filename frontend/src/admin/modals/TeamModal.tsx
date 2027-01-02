import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { GoogleColor, TeamMember } from '@/data/team';
import { useAdmin } from '../AdminContext';

interface TeamModalProps {
  isOpen: boolean;
  memberToEdit: TeamMember | null;
  onClose: () => void;
}

const ROLE_OPTIONS = [
  'Organizer',
  'Tech',
  'Graphics',
  'PR & Outreach',
  'Event Management',
  'Faculty Coordinator',
] as const;

export function TeamModal({ isOpen, memberToEdit, onClose }: TeamModalProps) {
  const { createTeamMember, updateTeamMember } = useAdmin();

  const [name, setName] = useState('');
  const [role, setRole] = useState<string>('Tech');
  const [imageUrl, setImageUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [intro, setIntro] = useState('');
  const [accentColor, setAccentColor] = useState<GoogleColor>('blue');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    if (memberToEdit) {
      setName(memberToEdit.name || '');
      setRole(memberToEdit.role || 'Tech');
      setImageUrl(memberToEdit.imageUrl || '');
      setLinkedinUrl(memberToEdit.linkedinUrl || '');
      setGithubUrl(memberToEdit.githubUrl || '');
      setInstagramUrl(memberToEdit.instagramUrl || '');
      setIntro(memberToEdit.intro || '');
      setAccentColor(memberToEdit.accentColor || 'blue');
    } else {
      setName('');
      setRole('Tech');
      setImageUrl('');
      setLinkedinUrl('');
      setGithubUrl('');
      setInstagramUrl('');
      setIntro('');
      setAccentColor('blue');
    }
  }, [memberToEdit, isOpen]);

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
      const payload: Omit<TeamMember, 'id'> = {
        name: name.trim(),
        role,
        imageUrl: imageUrl.trim(),
        linkedinUrl: linkedinUrl.trim() || undefined,
        githubUrl: githubUrl.trim() || undefined,
        instagramUrl: instagramUrl.trim() || undefined,
        intro: intro.trim() || undefined,
        accentColor,
      };
      if (memberToEdit) {
        await updateTeamMember(memberToEdit.id, payload);
      } else {
        await createTeamMember(payload);
      }
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to save member.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#050505]/60 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-team-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-[#FAF9F5] border-[1.5px] border-[#050505] rounded-2xl p-6 text-[#050505] shadow-[6px_6px_0px_#050505] my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-[#050505]/15">
          <h3
            id="admin-team-modal-title"
            className="font-bold text-lg tracking-tight font-sans text-[#050505]"
          >
            {memberToEdit ? 'Edit Team Member' : 'Add Team Member'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close member modal"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full border border-[#050505]/20 hover:bg-black/5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#575550] mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ananya Sen"
                className="w-full bg-white border-[1.5px] border-[#050505] rounded-xl px-3.5 py-2 text-xs text-[#050505] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#575550] mb-1.5">
                Team / Role Section *
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-white border-[1.5px] border-[#050505] rounded-xl px-3 py-2 text-xs font-bold text-[#050505] focus:outline-none"
              >
                {ROLE_OPTIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#575550] mb-1.5">
                Portrait URL or /images Path *
              </label>
              <input
                type="text"
                required
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://... or /images/core-team/..."
                className="w-full bg-white border-[1.5px] border-[#050505] rounded-xl px-3.5 py-2 text-xs text-[#050505] focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#575550] mb-1.5">
                Accent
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-[#575550] mb-1">
                LinkedIn
              </label>
              <input
                type="url"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://linkedin.com/in/..."
                className="w-full bg-white border-[1.5px] border-[#050505] rounded-xl px-2.5 py-1.5 text-xs text-[#050505] focus:outline-none font-mono"
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-[#575550] mb-1">
                GitHub
              </label>
              <input
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="w-full bg-white border-[1.5px] border-[#050505] rounded-xl px-2.5 py-1.5 text-xs text-[#050505] focus:outline-none font-mono"
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-[#575550] mb-1">
                Instagram
              </label>
              <input
                type="url"
                value={instagramUrl}
                onChange={(e) => setInstagramUrl(e.target.value)}
                placeholder="https://instagram.com/..."
                className="w-full bg-white border-[1.5px] border-[#050505] rounded-xl px-2.5 py-1.5 text-xs text-[#050505] focus:outline-none font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#575550] mb-1.5">
              Bio / Intro (Card Back)
            </label>
            <textarea
              rows={2}
              value={intro}
              onChange={(e) => setIntro(e.target.value)}
              placeholder="Short focus or community bio..."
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
              className="px-5 py-2 rounded-full border-[1.5px] border-[#050505] bg-[#050505] text-[#F3F0E8] text-xs font-mono font-bold uppercase tracking-wider shadow-[3px_3px_0px_#4285F4] disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Saving…' : memberToEdit ? 'Save Member' : 'Add Member'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
