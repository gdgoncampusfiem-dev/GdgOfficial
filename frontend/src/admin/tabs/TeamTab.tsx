import React, { useState } from 'react';
import { Edit3, Trash2 } from 'lucide-react';
import { useAdmin } from '../AdminContext';
import { AdminTeamMember } from '../types';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal';
import {
  GithubIcon,
  InstagramIcon,
  LinkedinIcon,
} from '@/components/team/TeamSocialIcons';

interface TeamTabProps {
  onEditMember: (member: AdminTeamMember) => void;
  onNewMember: () => void;
}

const ROLE_FILTERS = [
  { id: 'all', label: 'All Roster' },
  { id: 'Faculty Coordinator', label: 'Faculty' },
  { id: 'Organizer', label: 'Organizers' },
  { id: 'Tech', label: 'Tech' },
  { id: 'Graphics', label: 'Graphics' },
  { id: 'PR & Outreach', label: 'PR & Outreach' },
  { id: 'Event Management', label: 'Events' },
] as const;

export function TeamTab({ onEditMember, onNewMember }: TeamTabProps) {
  const { teamMembers, deleteTeamMember, searchQuery } = useAdmin();

  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [memberToDelete, setMemberToDelete] = useState<AdminTeamMember | null>(
    null,
  );

  const q = searchQuery.trim().toLowerCase();
  const filtered = teamMembers.filter((m) => {
    const matchesQ =
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.role.toLowerCase().includes(q) ||
      (m.intro && m.intro.toLowerCase().includes(q));
    const matchesRole = roleFilter === 'all' || m.role === roleFilter;
    return matchesQ && matchesRole;
  });

  return (
    <div className="space-y-5 font-sans">
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-white border-[1.5px] border-[#050505] rounded-2xl shadow-[3px_3px_0px_#050505]">
        <div className="flex flex-wrap items-center gap-1.5">
          {ROLE_FILTERS.map((tier) => (
            <button
              key={tier.id}
              type="button"
              onClick={() => setRoleFilter(tier.id)}
              className={`px-3 py-1.5 rounded-full border-[1.5px] text-[11px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
                roleFilter === tier.id
                  ? 'bg-[#050505] text-[#F3F0E8] border-[#050505]'
                  : 'bg-[#FAF9F5] text-[#050505] border-[#050505]/25 hover:border-[#050505]'
              }`}
            >
              {tier.label}
            </button>
          ))}
        </div>

        <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#575550]">
          {filtered.length} members
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border-[1.5px] border-[#050505] bg-white p-12 text-center shadow-[4px_4px_0px_#050505]">
          <p className="text-sm font-bold text-[#050505] mb-3">
            No matching team members found.
          </p>
          <button
            type="button"
            onClick={onNewMember}
            className="px-5 py-2 rounded-full border-[1.5px] border-[#050505] bg-[#050505] text-[#F3F0E8] text-xs font-mono font-bold uppercase tracking-wider shadow-[3px_3px_0px_#4285F4] cursor-pointer"
          >
            + Add Member
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((member) => (
            <div
              key={member.id}
              className="rounded-2xl border-[1.5px] border-[#050505] bg-white p-4 shadow-[4px_4px_0px_#050505] flex flex-col justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <img
                  src={member.imageUrl}
                  alt={member.name}
                  loading="lazy"
                  decoding="async"
                  className="w-12 h-12 rounded-full object-cover border-[1.5px] border-[#050505] bg-[#F3F0E8] shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-[#050505] truncate">
                      {member.name}
                    </h4>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase border border-[#050505] shrink-0 ${
                        member.isBuiltIn
                          ? 'bg-[#FAF9F5] text-[#575550]'
                          : 'bg-[#CCF6C5] text-[#050505]'
                      }`}
                    >
                      {member.isBuiltIn ? 'Roster' : 'Live DB'}
                    </span>
                  </div>
                  <p className="text-xs font-mono text-[#575550] mt-0.5">
                    {member.role}
                  </p>
                </div>
              </div>

              {member.intro && (
                <p className="text-xs text-[#575550] line-clamp-2 leading-relaxed">
                  &ldquo;{member.intro}&rdquo;
                </p>
              )}

              <div className="flex items-center justify-between pt-2.5 border-t border-[#050505]/10">
                <div className="flex items-center gap-1.5">
                  {member.linkedinUrl && (
                    <a
                      href={member.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${member.name} LinkedIn`}
                      className="p-1.5 rounded-full border border-[#050505] bg-[#FAF9F5] text-[#050505] hover:bg-[#050505] hover:text-white transition-colors"
                    >
                      <LinkedinIcon className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {member.githubUrl && (
                    <a
                      href={member.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${member.name} GitHub`}
                      className="p-1.5 rounded-full border border-[#050505] bg-[#FAF9F5] text-[#050505] hover:bg-[#050505] hover:text-white transition-colors"
                    >
                      <GithubIcon className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {member.instagramUrl && (
                    <a
                      href={member.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${member.name} Instagram`}
                      className="p-1.5 rounded-full border border-[#050505] bg-[#FAF9F5] text-[#050505] hover:bg-[#050505] hover:text-white transition-colors"
                    >
                      <InstagramIcon className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                {!member.isBuiltIn && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEditMember(member)}
                      aria-label={`Edit ${member.name}`}
                      className="p-1.5 rounded-full border border-[#050505] bg-white hover:bg-[#EAF1FE] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setMemberToDelete(member)}
                      aria-label={`Delete ${member.name}`}
                      className="p-1.5 rounded-full border border-[#050505] bg-[#F8D8D8] hover:bg-[#EA4335] hover:text-white cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <DeleteConfirmModal
        isOpen={Boolean(memberToDelete)}
        title="Delete Team Member"
        itemName={memberToDelete?.name || ''}
        onCancel={() => setMemberToDelete(null)}
        onConfirm={() => {
          if (memberToDelete) {
            void deleteTeamMember(memberToDelete.id);
          }
          setMemberToDelete(null);
        }}
      />
    </div>
  );
}
