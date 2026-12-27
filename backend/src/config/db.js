import { MongoClient, Decimal128, ObjectId } from "mongodb";
import { env } from "./env.js";

let client = null;
let database = null;

export async function connectDB() {
  if (database) return database;
  client = new MongoClient(env.MONGODB_URI, {
    maxPoolSize: 20,
    serverSelectionTimeoutMS: 5000
  });
  await client.connect();
  database = client.db(env.MONGODB_DB_NAME);
  await database.command({ ping: 1 });
  console.log(`[mongodb] Connected to database "${env.MONGODB_DB_NAME}"`);
  return database;
}

export function getDb() {
  if (!database) {
    throw new Error("Database not initialized. Call connectDB() first.");
  }
  return database;
}

export function getClient() {
  if (!client) {
    throw new Error("MongoClient not initialized. Call connectDB() first.");
  }
  return client;
}

export function isDbConnected() {
  return Boolean(database);
}

export async function closeDB() {
  if (client) {
    await client.close();
    client = null;
    database = null;
  }
}

export function toDecimal(value, decimals = 2) {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num)) {
    throw new Error(`Invalid decimal value: ${value}`);
  }
  return Decimal128.fromString(num.toFixed(decimals));
}

export function fromDecimal(value) {
  if (value == null) return null;
  if (typeof value === "object" && typeof value.toString === "function") {
    return value.toString();
  }
  return String(value);
}

export function toObjectId(id) {
  if (id instanceof ObjectId) return id;
  if (typeof id === "string" && ObjectId.isValid(id) && String(new ObjectId(id)) === id) {
    return new ObjectId(id);
  }
  return null;
}

export { ObjectId, Decimal128 };
