import { Document, Model } from 'mongoose';

export type InquiryStatus = 'NEW' | 'UNDER_REVIEW' | 'CONTACTED' | 'CONFIRMED' | 'DECLINED';

export interface IInquiry {
  organization: string;
  organizationType: string;
  email: string;
  phone: string;
  website: string;
  referenceId: string;
  status: InquiryStatus;
  internalNote: string;
  createdAt: Date;
  updatedAt: Date;
}

export type InquiryDocument = Document & IInquiry;

declare const InquiryModel: Model<IInquiry>;
export default InquiryModel;
