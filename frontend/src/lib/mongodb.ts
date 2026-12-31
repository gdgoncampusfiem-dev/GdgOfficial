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
