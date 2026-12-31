import { TeamMember } from '@/data/team';
import { SocialPlatform, TeamCard } from './TeamCard';

interface FacultySpotlightProps {
  member: TeamMember;
  cardKey: string;
  isFlipped: boolean;
  onPinOpen: (key: string) => void;
  onFlipBack: (key: string) => void;
  onHoverStart?: (key: string) => void;
  onHoverEnd?: (key: string) => void;
  onMissingLink?: (memberName: string, platform: SocialPlatform) => void;
}

export function FacultySpotlight({
  member,
  cardKey,
  isFlipped,
  onPinOpen,
  onFlipBack,
  onHoverStart,
  onHoverEnd,
  onMissingLink,
}: FacultySpotlightProps) {
  return (
    <article className="relative w-full max-w-[265px] sm:max-w-[280px] mx-auto">
      <TeamCard
        member={member}
        cardKey={cardKey}
        isFlipped={isFlipped}
        onPinOpen={onPinOpen}
        onFlipBack={onFlipBack}
        onHoverStart={onHoverStart}
        onHoverEnd={onHoverEnd}
        onMissingLink={onMissingLink}
        priority
        sizes="(max-width: 640px) 265px, 280px"
        aspectClass="aspect-[4/5]"
        hintPeek
        showFrontSocialHotspots={false}
      />
    </article>
  );
}
