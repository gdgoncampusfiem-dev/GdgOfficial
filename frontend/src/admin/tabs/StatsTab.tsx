import React, { useState } from 'react';
import { Check, Edit2 } from 'lucide-react';
import { useAdmin } from '../AdminContext';
import { AdminStat } from '../types';

const STAT_BG = ['bg-[#EAF1FE]', 'bg-[#E9F9EE]', 'bg-[#FFF7E0]', 'bg-[#FCECEB]'];

export function StatsTab() {
  const { stats, saveStats } = useAdmin();

  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [valueInput, setValueInput] = useState('');
  const [prefixInput, setPrefixInput] = useState('');
  const [suffixInput, setSuffixInput] = useState('');
  const [labelInput, setLabelInput] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [saving, setSaving] = useState(false);

  const startEdit = (stat: AdminStat) => {
    setEditingKey(stat.key);
    setValueInput(String(stat.value));
    setPrefixInput(stat.prefix || '');
    setSuffixInput(stat.suffix || '');
    setLabelInput(stat.label);
    setNoteInput(stat.verificationNote || '');
  };

  const handleSave = async (key: string) => {
    if (saving) return;
    setSaving(true);
    try {
      const next = stats.map((s) =>
        s.key === key
          ? {
              ...s,
              label: labelInput.trim() || s.label,
              value: Math.max(0, Math.floor(Number(valueInput) || 0)),
              prefix: prefixInput,
              suffix: suffixInput,
              verificationNote: noteInput.trim(),
            }
          : s,
      );
      await saveStats(next);
      setEditingKey(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4 font-sans">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {stats.map((stat, idx) => {
          const isEditing = editingKey === stat.key;
          const cardBg = STAT_BG[idx % STAT_BG.length];
          return (
            <div
              key={stat.key}
              className={`rounded-2xl border-[1.5px] border-[#050505] ${cardBg} p-6 shadow-[4px_4px_0px_#050505] flex flex-col justify-between gap-4`}
            >
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#575550] block mb-2">
                  Homepage Counter · {stat.key}
                </span>

                {isEditing ? (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[10px] font-mono uppercase text-[#575550] mb-1">
                          Prefix
                        </label>
                        <input
                          type="text"
                          value={prefixInput}
                          onChange={(e) => setPrefixInput(e.target.value)}
                          placeholder="e.g. 0"
                          className="w-full bg-white border-[1.5px] border-[#050505] rounded-xl px-2.5 py-1.5 text-xs font-mono text-[#050505]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono uppercase text-[#575550] mb-1">
                          Number *
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={valueInput}
                          onChange={(e) => setValueInput(e.target.value)}
                          className="w-full bg-white border-[1.5px] border-[#050505] rounded-xl px-2.5 py-1.5 text-xs font-mono font-bold text-[#050505]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono uppercase text-[#575550] mb-1">
                          Suffix
                        </label>
                        <input
                          type="text"
                          value={suffixInput}
                          onChange={(e) => setSuffixInput(e.target.value)}
                          placeholder="e.g. +"
                          className="w-full bg-white border-[1.5px] border-[#050505] rounded-xl px-2.5 py-1.5 text-xs font-mono text-[#050505]"
                        />
                      </div>
                    </div>

                    <input
                      type="text"
                      value={labelInput}
                      onChange={(e) => setLabelInput(e.target.value)}
                      placeholder="Metric Label"
                      className="w-full bg-white border-[1.5px] border-[#050505] rounded-xl px-3 py-1.5 text-xs font-bold text-[#050505]"
                    />

                    <textarea
                      rows={2}
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      placeholder="Source verification note..."
                      className="w-full bg-white border-[1.5px] border-[#050505] rounded-xl p-2.5 text-xs text-[#050505]"
                    />
                  </div>
                ) : (
                  <div>
                    <div className="text-4xl font-light tracking-tighter text-[#050505] tabular-nums leading-none">
                      {stat.prefix}
                      {stat.value}
                      {stat.suffix}
                    </div>
                    <div className="text-xs font-bold tracking-widest uppercase text-[#050505] mt-2">
                      {stat.label}
                    </div>
                    {stat.verificationNote && (
                      <p className="text-xs text-[#575550] mt-2 leading-relaxed">
                        {stat.verificationNote}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#050505]/15 flex items-center justify-end gap-2">
                {isEditing ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setEditingKey(null)}
                      className="px-3.5 py-1.5 rounded-full border border-[#050505] bg-white text-xs font-mono font-bold uppercase text-[#050505] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleSave(stat.key)}
                      className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full border-[1.5px] border-[#050505] bg-[#34A853] text-white text-xs font-mono font-bold uppercase shadow-[2px_2px_0px_#050505] cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Save Live</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => startEdit(stat)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border-[1.5px] border-[#050505] bg-white text-xs font-mono font-bold uppercase text-[#050505] shadow-[2px_2px_0px_#050505] hover:bg-[#050505] hover:text-white transition-colors cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
