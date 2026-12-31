import { FaGithub, FaInstagram, FaLinkedinIn } from 'react-icons/fa6';

interface SocialIconProps {
  className?: string;
}

// Isolated in a single module so icon set (e.g. react-icons vs inline SVGs) can be swapped in one place.
export const InstagramIcon = ({ className }: SocialIconProps) => (
  <FaInstagram className={className} aria-hidden="true" />
);

export const LinkedinIcon = ({ className }: SocialIconProps) => (
  <FaLinkedinIn className={className} aria-hidden="true" />
);

export const GithubIcon = ({ className }: SocialIconProps) => (
  <FaGithub className={className} aria-hidden="true" />
);
