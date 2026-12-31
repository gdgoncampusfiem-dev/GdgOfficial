import Image from 'next/image';
import { cn } from '@/utils/cn';

interface ChapterLogoProps {
  /** 'light' = sitting on a light background; 'dark' = sitting on a dark background */
  variant?: 'light' | 'dark';
  priority?: boolean;
  className?: string;
}

export function ChapterLogo({
  variant = 'light',
  priority = false,
  className,
}: ChapterLogoProps) {
  const src =
    variant === 'dark'
      ? '/gdgoc-fiem-logo-dark-clear.png'
      : '/gdgoc-fiem-logo-light.png';

  return (
    <Image
      src={src}
      alt="Google Developer Group on Campus — Future Institute of Engineering & Management"
      width={1921}
      height={401}
      priority={priority}
      className={cn('h-8 sm:h-9 w-auto object-contain select-none', className)}
    />
  );
}
