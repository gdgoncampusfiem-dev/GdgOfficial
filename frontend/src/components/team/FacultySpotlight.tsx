import Image from 'next/image';
import { TeamMember } from '@/data/team';

interface FacultySpotlightProps {
  member: TeamMember;
}

export function FacultySpotlight({ member }: FacultySpotlightProps) {
  return (
    <article className="relative w-full max-w-[265px] sm:max-w-[280px] mx-auto aspect-[4/5] rounded-xl bg-white border border-black/10 shadow-[0_8px_28px_rgba(0,0,0,0.08)] overflow-hidden transition-transform duration-200 hover:-translate-y-1">
      <Image
        src={member.imageUrl}
        alt={`${member.name} — ${member.role}`}
        fill
        priority
        quality={90}
        sizes="(max-width: 640px) 265px, 280px"
        className="object-cover object-top"
      />

      {/* Slanted dark name banner matching member poster style */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[24%] bg-[#161616]"
        style={{ clipPath: 'polygon(0 28%, 100% 0, 100% 100%, 0 100%)' }}
      />
      <div className="absolute inset-x-0 bottom-0 px-4 pb-3.5 pt-6 flex items-end justify-center">
        <h3 className="font-sans text-lg sm:text-xl font-black text-white uppercase tracking-wide leading-none text-center drop-shadow-xs">
          {member.name}
        </h3>
      </div>
    </article>
  );
}
