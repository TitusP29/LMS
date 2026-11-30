import process from 'node:process';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

const globalForMongoose = globalThis as typeof globalThis & {
  __intergridMongooseCache?: MongooseCache;
};

const cache: MongooseCache = globalForMongoose.__intergridMongooseCache ?? {
  conn: null,
  promise: null,
};

globalForMongoose.__intergridMongooseCache = cache;

/**
 * Establishes and caches a MongoDB Atlas / MongoDB connection via Mongoose.
 * Expects `MONGODB_URI` in environment variables or passed explicitly.
 */
export async function connectMongoDB(uri?: string): Promise<typeof mongoose> {
  const connectionUri = uri || process.env.MONGODB_URI;
  if (!connectionUri) {
    throw new Error(
      'Missing MONGODB_URI environment variable. Set MONGODB_URI to your MongoDB connection string.'
    );
  }

  if (cache.conn && mongoose.connection.readyState === 1) {
    return cache.conn;
  }

  if (!cache.promise) {
    mongoose.set('strictQuery', true);
    cache.promise = mongoose.connect(connectionUri, {
      maxPoolSize: 20,
      minPoolSize: 2,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
  }

  try {
    cache.conn = await cache.promise;
    return cache.conn;
  } catch (error) {
    cache.promise = null;
    throw error;
  }
}

/**
 * Closes the active Mongoose connection cleanly during graceful shutdown.
 */
export async function disconnectMongoDB(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  cache.conn = null;
  cache.promise = null;
}

/**
 * Verifies MongoDB responsiveness with a database ping command.
 */
export async function checkMongoHealth(): Promise<{
  connected: boolean;
  readyState: number;
  databaseName: string | null;
}> {
  const readyState = mongoose.connection.readyState;
  if (readyState !== 1 || !mongoose.connection.db) {
    return {
      connected: false,
      readyState,
      databaseName: null,
    };
  }

  await mongoose.connection.db.admin().ping();
  return {
    connected: true,
    readyState,
    databaseName: mongoose.connection.db.databaseName,
  };
}
