import { Document, Model } from 'mongoose';

export interface IGalleryPhoto {
  title: string;
  subtitle: string;
  date: string;
  category: 'devfest' | 'workshops' | 'hackathons' | 'community';
  imageUrl: string;
  aspect: 'aspect-[3/4]' | 'aspect-[4/3]' | 'aspect-[16/9]' | 'aspect-square';
  accentColor: 'blue' | 'red' | 'yellow' | 'green';
  eventName: string;
  addedBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export type GalleryPhotoDocument = Document & IGalleryPhoto;

declare const GalleryPhotoModel: Model<IGalleryPhoto>;
export default GalleryPhotoModel;
