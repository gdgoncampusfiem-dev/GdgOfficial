import { memo } from 'react';
import { cn } from '@/utils/cn';

interface ChapterLogoProps {
  /** 'light' = sitting on a light background; 'dark' = sitting on a dark background */
  variant?: 'light' | 'dark';
  priority?: boolean;
  className?: string;
}

export const ChapterLogo = memo(function ChapterLogo({
  variant = 'light',
  className,
}: ChapterLogoProps) {
  const isDark = variant === 'dark';
  const outlineColor = isDark ? '#F3F0E8' : '#111111';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 sm:gap-2.5 select-none shrink-0',
        className
      )}
      style={{
        fontFamily: "'Product Sans', 'Google Sans', system-ui, -apple-system, sans-serif",
      }}
    >
      {/* Pure Vector Official GDG < > Mark */}
      <svg
        viewBox="0 0 340 180"
        fill="none"
        aria-hidden="true"
        className="h-[24px] sm:h-[28px] md:h-[30px] w-auto shrink-0"
      >
        <g strokeLinecap="round">
          {/* Red upper-left */}
          <line x1="122.5" y1="43.5" x2="42.5" y2="90" stroke={outlineColor} strokeWidth="64" />
          <line x1="122.5" y1="43.5" x2="42.5" y2="90" stroke="#EA4335" strokeWidth="54" />
          {/* Blue lower-left */}
          <line x1="42.5" y1="90" x2="122.5" y2="136.5" stroke={outlineColor} strokeWidth="64" />
          <line x1="42.5" y1="90" x2="122.5" y2="136.5" stroke="#4285F4" strokeWidth="54" />

          {/* Yellow lower-right */}
          <line x1="217.5" y1="136.5" x2="297.5" y2="90" stroke={outlineColor} strokeWidth="64" />
          <line x1="217.5" y1="136.5" x2="297.5" y2="90" stroke="#FBBC04" strokeWidth="54" />
          {/* Green upper-right */}
          <line x1="217.5" y1="43.5" x2="297.5" y2="90" stroke={outlineColor} strokeWidth="64" />
          <line x1="217.5" y1="43.5" x2="297.5" y2="90" stroke="#34A853" strokeWidth="54" />
        </g>
      </svg>

      {/* Crisp Native Typography Lockup */}
      <span className="flex flex-col leading-none min-w-0">
        <span
          className={cn(
            'text-[14px] sm:text-[17px] md:text-[18.5px] font-normal tracking-[-0.02em] leading-[1.08] whitespace-nowrap',
            isDark ? 'text-white' : 'text-[#202124]'
          )}
        >
          Google Developer Group
        </span>
        <span
          className={cn(
            'text-[7.5px] sm:text-[9px] md:text-[9.5px] leading-[1.2] tracking-[-0.01em] whitespace-nowrap truncate',
            isDark ? 'text-[#8AB4F8]' : 'text-[#1A73E8]'
          )}
        >
          <strong className="font-bold">On Campus</strong>{' '}
          <span className="font-normal">
            Future Institute Of Engineering &amp; Management
          </span>
        </span>
      </span>
    </span>
  );
});
