import { Document, Model } from 'mongoose';

export interface ISiteStatItem {
  key: string;
  label: string;
  value: number;
  suffix: string;
  prefix: string;
  verificationNote: string;
}

export interface ISiteDomainItem {
  id: string;
  description: string;
  technologies: string[];
}

export interface ISiteConfig {
  key: string;
  stats: ISiteStatItem[];
  domains: ISiteDomainItem[];
  updatedBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export type SiteConfigDocument = Document & ISiteConfig;

declare const SiteConfigModel: Model<ISiteConfig>;
export default SiteConfigModel;
