import { Document, Model } from 'mongoose';

export interface IEvent {
  url: string;
  title: string;
  description: string;
  image: string;
  date: string;
  status: 'draft' | 'published';
  addedBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export type EventDocument = Document & IEvent;

declare const EventModel: Model<IEvent>;
export default EventModel;
