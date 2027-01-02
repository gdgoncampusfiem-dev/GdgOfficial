import { Document, Model } from 'mongoose';

export type TeamRole =
  | 'Faculty Coordinator'
  | 'Organizer'
  | 'Tech'
  | 'Graphics'
  | 'PR & Outreach'
  | 'Event Management';

export interface ITeamMember {
  name: string;
  role: TeamRole;
  imageUrl: string;
  instagramUrl: string;
  linkedinUrl: string;
  githubUrl: string;
  intro: string;
  accentColor: 'blue' | 'red' | 'yellow' | 'green';
  addedBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export type TeamMemberDocument = Document & ITeamMember;

declare const TeamMemberModel: Model<ITeamMember>;
export default TeamMemberModel;
