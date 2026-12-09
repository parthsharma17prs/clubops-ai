import mongoose from 'mongoose';
import { env } from '../config/env.js';

let connectPromise: Promise<typeof mongoose> | null = null;

export async function connectMongoDB(): Promise<typeof mongoose> {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }
  if (connectPromise) {
    return connectPromise;
  }

  connectPromise = mongoose
    .connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    })
    .then((conn) => {
      console.log(`[MongoDB] Connected to ${env.MONGODB_URI}`);
      return conn;
    })
    .catch((err) => {
      connectPromise = null;
      console.error('[MongoDB] Connection error:', err.message);
      throw err;
    });

  return connectPromise;
}

export function isMongoConnected(): boolean {
  return mongoose.connection.readyState === 1;
}

export async function pingMongoDB(): Promise<boolean> {
  await connectMongoDB();
  if (!mongoose.connection.db) return false;
  await mongoose.connection.db.admin().ping();
  return true;
}
