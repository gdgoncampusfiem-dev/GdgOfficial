import mongoose, { Document, Model, Schema } from "mongoose";

export interface EventDocument extends Document {
  url: string;
  title: string;
  description: string;
  image: string;
  date: string;
  status: "draft" | "published";
  addedBy: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const eventSchema = new Schema<EventDocument>(
  {
    url: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    title: {
      type: String,
      default: "Untitled Event",
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    image: {
      type: String,
      default: "",
      trim: true,
    },
    date: {
      type: String,
      default: "",
      trim: true,
    },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
    },
    addedBy: {
      type: String,
      default: "",
      trim: true,
      lowercase: true,
    },
  },
  { timestamps: true },
);

eventSchema.index({ status: 1, createdAt: -1 });
eventSchema.index({ createdAt: -1 });

export const EventModel: Model<EventDocument> =
  (mongoose.models.Event as Model<EventDocument>) ||
  mongoose.model<EventDocument>("Event", eventSchema);

// ── Sponsor Inquiry Schema ──────────────────────────────────────────────────

export type InquiryStatus =
  | "NEW"
  | "UNDER_REVIEW"
  | "CONTACTED"
  | "CONFIRMED"
  | "DECLINED";

export interface InquiryDocument extends Document {
  organization: string;
  organizationType: string;
  email: string;
  phone: string;
  website: string;
  referenceId: string;
  status: InquiryStatus;
  internalNote: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const inquirySchema = new Schema<InquiryDocument>(
  {
    organization: { type: String, required: true, trim: true },
    organizationType: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    website: { type: String, default: "", trim: true },
    referenceId: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["NEW", "UNDER_REVIEW", "CONTACTED", "CONFIRMED", "DECLINED"],
      default: "NEW",
    },
    internalNote: { type: String, default: "", trim: true },
  },
  { timestamps: true },
);
inquirySchema.index({ status: 1, createdAt: -1 });
inquirySchema.index({ createdAt: -1 });

export const InquiryModel: Model<InquiryDocument> =
  (mongoose.models.Inquiry as Model<InquiryDocument>) ||
  mongoose.model<InquiryDocument>("Inquiry", inquirySchema);

// ── Gallery Photo Schema ────────────────────────────────────────────────────

export interface GalleryPhotoDocument extends Document {
  title: string;
  subtitle: string;
  date: string;
  category: "devfest" | "workshops" | "hackathons" | "community";
  imageUrl: string;
  aspect: "aspect-[3/4]" | "aspect-[4/3]" | "aspect-[16/9]" | "aspect-square";
  accentColor: "blue" | "red" | "yellow" | "green";
  eventName: string;
  addedBy: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const galleryPhotoSchema = new Schema<GalleryPhotoDocument>(
  {
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: "", trim: true },
    date: { type: String, default: "", trim: true },
    category: {
      type: String,
      enum: ["devfest", "workshops", "hackathons", "community"],
      default: "community",
    },
    imageUrl: { type: String, required: true, trim: true },
    aspect: {
      type: String,
      enum: ["aspect-[3/4]", "aspect-[4/3]", "aspect-[16/9]", "aspect-square"],
      default: "aspect-[4/3]",
    },
    accentColor: {
      type: String,
      enum: ["blue", "red", "yellow", "green"],
      default: "blue",
    },
    eventName: { type: String, default: "", trim: true },
    addedBy: { type: String, default: "", trim: true, lowercase: true },
  },
  { timestamps: true },
);
galleryPhotoSchema.index({ createdAt: -1 });

export const GalleryPhotoModel: Model<GalleryPhotoDocument> =
  (mongoose.models.GalleryPhoto as Model<GalleryPhotoDocument>) ||
  mongoose.model<GalleryPhotoDocument>("GalleryPhoto", galleryPhotoSchema);

// ── Team Member Schema ──────────────────────────────────────────────────────

export type TeamRoleType =
  | "Faculty Coordinator"
  | "Organizer"
  | "Tech"
  | "Graphics"
  | "PR & Outreach"
  | "Event Management";

export interface TeamMemberDocument extends Document {
  name: string;
  role: TeamRoleType;
  imageUrl: string;
  instagramUrl: string;
  linkedinUrl: string;
  githubUrl: string;
  intro: string;
  accentColor: "blue" | "red" | "yellow" | "green";
  addedBy: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const teamMemberSchema = new Schema<TeamMemberDocument>(
  {
    name: { type: String, required: true, trim: true },
    role: {
      type: String,
      enum: [
        "Faculty Coordinator",
        "Organizer",
        "Tech",
        "Graphics",
        "PR & Outreach",
        "Event Management",
      ],
      required: true,
    },
    imageUrl: { type: String, required: true, trim: true },
    instagramUrl: { type: String, default: "", trim: true },
    linkedinUrl: { type: String, default: "", trim: true },
    githubUrl: { type: String, default: "", trim: true },
    intro: { type: String, default: "", trim: true },
    accentColor: {
      type: String,
      enum: ["blue", "red", "yellow", "green"],
      default: "blue",
    },
    addedBy: { type: String, default: "", trim: true, lowercase: true },
  },
  { timestamps: true },
);
teamMemberSchema.index({ createdAt: -1 });

export const TeamMemberModel: Model<TeamMemberDocument> =
  (mongoose.models.TeamMember as Model<TeamMemberDocument>) ||
  mongoose.model<TeamMemberDocument>("TeamMember", teamMemberSchema);

// ── Site Config Schema (Homepage Metrics & Domain Copy/Tags) ────────────────

export interface SiteConfigStat {
  key: string;
  label: string;
  value: number;
  suffix: string;
  prefix: string;
  verificationNote: string;
}

export interface SiteConfigDomain {
  id: string;
  description: string;
  technologies: string[];
}

export interface SiteConfigDocument extends Document {
  key: string;
  stats: SiteConfigStat[];
  domains: SiteConfigDomain[];
  updatedBy: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const statItemSchema = new Schema<SiteConfigStat>(
  {
    key: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    value: { type: Number, required: true, min: 0 },
    suffix: { type: String, default: "", trim: true },
    prefix: { type: String, default: "", trim: true },
    verificationNote: { type: String, default: "", trim: true },
  },
  { _id: false },
);

const domainConfigSchema = new Schema<SiteConfigDomain>(
  {
    id: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    technologies: { type: [String], default: [] },
  },
  { _id: false },
);

const siteConfigSchema = new Schema<SiteConfigDocument>(
  {
    key: { type: String, required: true, unique: true, default: "chapter", trim: true },
    stats: { type: [statItemSchema], default: [] },
    domains: { type: [domainConfigSchema], default: [] },
    updatedBy: { type: String, default: "", trim: true, lowercase: true },
  },
  { timestamps: true },
);

export const SiteConfigModel: Model<SiteConfigDocument> =
  (mongoose.models.SiteConfig as Model<SiteConfigDocument>) ||
  mongoose.model<SiteConfigDocument>("SiteConfig", siteConfigSchema);

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

const globalWithMongoose = global as typeof globalThis & {
  __gdgMongooseCache?: MongooseCache;
};

const cached: MongooseCache = globalWithMongoose.__gdgMongooseCache || {
  conn: null,
  promise: null,
};
globalWithMongoose.__gdgMongooseCache = cached;

export async function connectToMongoDB(): Promise<typeof mongoose> {
  if (mongoose.connection.readyState === 1 && cached.conn) {
    return cached.conn;
  }

  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error("MONGODB_URI environment variable is not configured.");
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(mongoUri, {
        dbName: process.env.MONGODB_DB_NAME || "gdg_fiem",
        maxPoolSize: 5,
        connectTimeoutMS: 8000,
        socketTimeoutMS: 15000,
        serverSelectionTimeoutMS: 8000,
      })
      .then((conn) => conn)
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
