import { MongoClient, Db } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("Please define MONGODB_URI in environment variables.");

const globalForMongo = globalThis as typeof globalThis & { mongoClient?: MongoClient };
const client = globalForMongo.mongoClient ?? new MongoClient(uri);
if (process.env.NODE_ENV !== "production") globalForMongo.mongoClient = client;

let dbPromise: Promise<Db> | undefined;
export async function getDb(): Promise<Db> {
  if (!dbPromise) dbPromise = client.connect().then(c => c.db());
  return dbPromise;
}