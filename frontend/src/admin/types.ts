import { GalleryItem } from '@/data/gallery';
import { GoogleColor, TeamMember } from '@/data/team';

export type AdminTab =
  | 'dashboard'
  | 'events'
  | 'inquiries'
  | 'gallery'
  | 'team'
  | 'domains'
  | 'stats';

export type EventPublishStatus = 'draft' | 'published';

export interface AdminEvent {
  _id: string;
  url: string;
  title: string;
  description: string;
  image: string;
  date: string;
  status: EventPublishStatus;
  addedBy?: string;
  createdAt?: string;
}

export interface EventInput {
  url: string;
  title?: string;
  description?: string;
  image?: string;
  date: string;
  status: EventPublishStatus;
}

export type InquiryStatus =
  | 'NEW'
  | 'UNDER_REVIEW'
  | 'CONTACTED'
  | 'CONFIRMED'
  | 'DECLINED';

export interface AdminInquiry {
  _id: string;
  organization: string;
  organizationType: string;
  email: string;
  phone: string;
  website?: string;
  referenceId: string;
  status: InquiryStatus;
  internalNote: string;
  createdAt?: string;
}

export interface AdminGalleryPhoto extends GalleryItem {
  isBuiltIn?: boolean;
  createdAt?: string;
}

export interface AdminTeamMember extends TeamMember {
  accentColor: GoogleColor;
  isBuiltIn?: boolean;
  createdAt?: string;
}

export interface AdminStat {
  key: string;
  label: string;
  value: number;
  suffix: string;
  prefix: string;
  verificationNote: string;
}

export interface AdminDomain {
  id: string;
  index: string;
  name: string;
  watermark: string;
  description: string;
  technologies: string[];
  accentColor: string;
  bgColor: string;
}

export interface ToastState {
  message: string;
  tone: 'success' | 'error';
}
