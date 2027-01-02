import React, { useState } from 'react';
import { Check, Edit2, X } from 'lucide-react';
import { useAdmin } from '../AdminContext';
import { AdminDomain } from '../types';

export function DomainsTab() {
  const { domains, saveDomains } = useAdmin();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDesc, setEditDesc] = useState('');
  const [newTagInput, setNewTagInput] = useState('');
  const [saving, setSaving] = useState(false);

  const startEditing = (d: AdminDomain) => {
    setEditingId(d.id);
    setEditDesc(d.description);
    setNewTagInput('');
  };

  const handleSaveDesc = async (domainId: string) => {
    if (saving) return;
    setSaving(true);
    try {
      const next = domains.map((d) =>
        d.id === domainId ? { ...d, description: editDesc.trim() || d.description } : d,
      );
      await saveDomains(next);
      setEditingId(null);
    } finally {
      setSaving(false);
    }
  };

  const handleAddTag = async (domain: AdminDomain) => {
    const tag = newTagInput.trim();
    if (!tag || domain.technologies.includes(tag) || saving) return;
    setSaving(true);
    try {
      const next = domains.map((d) =>
        d.id === domain.id
          ? { ...d, technologies: [...d.technologies, tag] }
          : d,
      );
      await saveDomains(next);
      setNewTagInput('');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveTag = async (domain: AdminDomain, tagToRemove: string) => {
    if (saving) return;
    setSaving(true);
    try {
      const next = domains.map((d) =>
        d.id === domain.id
          ? {
              ...d,
              technologies: d.technologies.filter((t) => t !== tagToRemove),
            }
          : d,
      );
      await saveDomains(next);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 font-sans">
      {domains.map((domain) => {
        const isEditing = editingId === domain.id;
        return (
          <div
            key={domain.id}
            style={{ backgroundColor: domain.bgColor }}
            className="rounded-2xl border-[1.5px] border-[#050505] p-5 shadow-[4px_4px_0px_#050505] flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-[#575550]">
                    {domain.index} · {domain.watermark}
                  </span>
                  <h3 className="text-xl font-black uppercase tracking-tight text-[#050505]">
                    {domain.name}
                  </h3>
                </div>
              </div>

              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#575550] block mb-1">
                  Description (Live on /domains)
                </span>
                {isEditing ? (
                  <textarea
                    rows={3}
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    className="w-full bg-white border-[1.5px] border-[#050505] rounded-xl p-3 text-xs text-[#050505] focus:outline-none"
                  />
                ) : (
                  <p className="text-xs text-[#050505]/85 leading-relaxed">
                    {domain.description}
                  </p>
                )}
              </div>

              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#575550] block mb-1.5">
                  Interactive Sub-Domain Pills
                </span>
                <div className="flex flex-wrap gap-1.5 mb-2.5">
                  {domain.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono font-bold uppercase border border-[#050505] bg-white text-[#050505]"
                    >
                      <span>{tech}</span>
                      <button
                        type="button"
                        onClick={() => void handleRemoveTag(domain, tech)}
                        aria-label={`Remove ${tech}`}
                        className="hover:text-[#EA4335] cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Add focus area…"
                    value={editingId === domain.id ? newTagInput : ''}
                    onFocus={() => setEditingId(domain.id)}
                    onChange={(e) => setNewTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        void handleAddTag(domain);
                      }
                    }}
                    className="flex-1 bg-white border-[1.5px] border-[#050505] rounded-full px-3.5 py-1.5 text-xs text-[#050505] focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleAddTag(domain)}
                    className="px-3.5 py-1.5 rounded-full border-[1.5px] border-[#050505] bg-[#050505] text-white text-[11px] font-mono font-bold uppercase cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#050505]/15 flex items-center justify-end gap-2">
              {isEditing ? (
                <>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="px-3 py-1.5 rounded-full border border-[#050505] bg-white text-xs font-mono font-bold uppercase text-[#050505] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleSaveDesc(domain.id)}
                    className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full border-[1.5px] border-[#050505] bg-[#34A853] text-white text-xs font-mono font-bold uppercase shadow-[2px_2px_0px_#050505] cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Save Copy</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => startEditing(domain)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border-[1.5px] border-[#050505] bg-white text-xs font-mono font-bold uppercase text-[#050505] shadow-[2px_2px_0px_#050505] hover:bg-[#050505] hover:text-white transition-colors cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit Description</span>
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
