import { MongoClient } from "mongodb";

const options = {};
let clientPromise: Promise<MongoClient> | undefined;

export function getClientPromise() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("Please add MONGODB_URI to .env.local");
  }

  if (process.env.NODE_ENV === "development") {
    if (!clientPromise) {
      const client = new MongoClient(uri, options);
      clientPromise = client.connect();
    }

    return clientPromise;
  }

  const client = new MongoClient(uri, options);
  return client.connect();
}