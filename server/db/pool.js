import { MongoClient } from 'mongodb';
const {
  DB_HOST = 'localhost',
  DB_PORT = 27017,
  DB_USER,
  DB_PASSWORD,
  DB_NAME = 'sportzal',
} = process.env;
if (!DB_NAME) {
  console.warn(
    '⚠️  Database name is missing. Make sure to configure DB_NAME in env variables before starting the API.'
  );
}
const buildConnectionString = () => {
  if (DB_USER && DB_PASSWORD) {
    return `mongodb:
  }
  return `mongodb:
};
const connectionString = buildConnectionString();
let client = null;
let db = null;
export const connectDB = async () => {
  if (client && db) {
    return { client, db };
  }
  try {
    client = new MongoClient(connectionString, {
      serverSelectionTimeoutMS: 5000,
    });
    await client.connect();
    db = client.db(DB_NAME);
    console.log(`✅ Connected to MongoDB: ${DB_NAME}`);
    return { client, db };
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    throw error;
  }
};
export const getDB = async () => {
  if (!db) {
    await connectDB();
  }
  return db;
};
export const closeDB = async () => {
  if (client) {
    await client.close();
    client = null;
    db = null;
    console.log('MongoDB connection closed');
  }
};
process.on('SIGINT', async () => {
  await closeDB();
  process.exit(0);
});
process.on('SIGTERM', async () => {
  await closeDB();
  process.exit(0);
});